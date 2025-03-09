import SocketProvider from "../SocketProvider";
import { getCanvasById, type Canvas } from "@/lib/actions/canvas";
import CanvasEditorClient from "./CanvasEditorClient";

export const dynamic = "force-dynamic";
export const revalidate = 0;

type Props = {
  params: { id: string };
  searchParams: { [key: string]: string | string[] | undefined };
};

export default async function CanvasEditorPage({
  params,
}: Props): Promise<React.ReactNode> {
  try {
    const response = await getCanvasById(params.id);

    if (!response.success || !response.data) {
      throw new Error(response.message || "Failed to load canvas data");
    }

    const canvas: Canvas = response.data;

    // Serialize the canvas data to prevent circular references
    const serializedData: {
      _id?: string;
      canvasId: string;
      name: string;
      category: string;
      layers: Array<{
        id: string;
        type: string;
        properties: {
          left: number;
          top: number;
          width: number;
          height: number;
          scaleX: number;
          scaleY: number;
          angle: number;
          strokeColor: string;
          fillColor: string;
          strokeWidth: number;
          text?: string;
          path?: any[];
        };
      }>;
    } = {
      _id: canvas._id?.toString(),
      canvasId: canvas.canvasId,
      name: canvas.name,
      category: canvas.category,
      layers: canvas.layers.map((layer) => ({
        id: layer.id,
        type: layer.type,
        properties: {
          left: layer.properties.left,
          top: layer.properties.top,
          width: layer.properties.width,
          height: layer.properties.height,
          scaleX: layer.properties.scaleX,
          scaleY: layer.properties.scaleY,
          angle: layer.properties.angle,
          strokeColor: layer.properties.strokeColor || "#000000",
          fillColor: layer.properties.fillColor || "#ffffff",
          strokeWidth: layer.properties.strokeWidth || 1,
          ...(layer.properties.text && { text: layer.properties.text }),
          ...(layer.properties.path && { path: layer.properties.path }),
        },
      })),
    };

    return (
      <SocketProvider
        canvasId={params.id}
        canvas={
          <CanvasEditorClient
            canvasId={canvas.canvasId}
            initialData={serializedData}
          />
        }
      />
    );
  } catch (error) {
    return (
      <div className="flex items-center justify-center h-screen bg-gray-900">
        <div className="text-white text-center">
          <h2 className="text-2xl font-bold mb-4">Error Loading Canvas</h2>
          <p>
            {error instanceof Error
              ? error.message
              : "Failed to load canvas data"}
          </p>
        </div>
      </div>
    );
  }
}
