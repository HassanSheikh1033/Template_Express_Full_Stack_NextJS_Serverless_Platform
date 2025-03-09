import { useCallback, useEffect, useRef, useState } from "react";
import React from "react";
import { v4 as uuidv4 } from "uuid";
import { Layer, ToolName } from "../types";
import { Canvas, Object as fabricObject } from "fabric";
import { Rect } from "fabric";
import { Circle } from "fabric";

// Extend the Window interface to include fabric
declare global {
  interface Window {
    fabric: typeof fabric;
  }
}

interface CanvasData {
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
      path?: any;
      imagePath?: string;
    };
  }>;
}

type UseCanvasReturn = {
  canvasRef: React.RefObject<HTMLCanvasElement>;
  canvasContainerRef: React.RefObject<HTMLDivElement>;
  fabricCanvas: Canvas | null;
  layers: Layer[];
  addLayer: (newLayer: Layer) => void;
  setLayers: React.Dispatch<React.SetStateAction<Layer[]>>;
  disposeCanvas: () => void;
  setFabricCanvas: React.Dispatch<React.SetStateAction<Canvas | null>>;
};

export const useCanvas = (
  canvasId?: string,
  initialData?: CanvasData
): UseCanvasReturn => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const canvasContainerRef = useRef<HTMLDivElement>(null);
  const [fabricCanvas, setFabricCanvas] = useState<Canvas | null>(null);
  const [layers, setLayers] = useState<Layer[]>([]);

  const addLayer = useCallback((newLayer: Layer) => {
    setLayers((prevLayers) => [...prevLayers, newLayer]);
  }, []);

  const disposeCanvas = useCallback(() => {
    if (fabricCanvas) {
      fabricCanvas.dispose();
      setFabricCanvas(null);
    }
  }, [fabricCanvas]);

  useEffect(() => {
    // Ensure fabric is loaded
    // Ensure refs are current before initializing
    if (!canvasRef.current || !canvasContainerRef.current) {
      console.warn("Canvas or container refs not ready");
      return;
    }

    try {
      // Create new canvas instance
      const canvas = new Canvas(canvasRef.current, {
        width: canvasContainerRef.current.clientWidth || 800,
        height: canvasContainerRef.current.clientHeight || 600,
        selection: true,
      });

      // Explicitly set background
      canvas.backgroundColor = "#ffffff";
      canvas.renderAll();

      // Additional debug logging
      console.log("Canvas initialization details:", {
        canvasRef: canvasRef.current,
        width: canvasContainerRef.current?.clientWidth || 800,
        height: canvasContainerRef.current?.clientHeight || 600,
        backgroundColor: canvas.backgroundColor,
      });

      // Set canvas state
      setFabricCanvas(canvas);

      // Restore layers if any
      if (initialData?.layers && initialData.layers.length > 0) {
        console.log("Restoring layers:", initialData.layers.length);
        initialData.layers.forEach((layer) => {
          let fabricObject: fabricObject | null = null;

          switch (layer.type) {
            case "Rectangle":
              fabricObject = new Rect({
                left: layer.properties.left,
                top: layer.properties.top,
                width: layer.properties.width,
                height: layer.properties.height,
                fill: layer.properties.fillColor,
                stroke: layer.properties.strokeColor,
                strokeWidth: layer.properties.strokeWidth,
              });
              break;
            case "Circle":
              fabricObject = new Circle({
                left: layer.properties.left,
                top: layer.properties.top,
                radius: layer.properties.width / 2,
                fill: layer.properties.fillColor,
                stroke: layer.properties.strokeColor,
                strokeWidth: layer.properties.strokeWidth,
              });
              break;
            // Add more cases for other layer types
          }

          if (fabricObject) {
            canvas.add(fabricObject);
            addLayer({
              id: layer.id,
              object: fabricObject,
            });
          }
        });

        canvas.renderAll();
      }

      // Resize canvas on window resize
      const resizeCanvas = () => {
        if (canvasContainerRef.current && canvas) {
          const width = canvasContainerRef.current.clientWidth || 800;
          const height = canvasContainerRef.current.clientHeight || 600;

          canvas.setWidth(width);
          canvas.setHeight(height);
          canvas.renderAll();
        }
      };

      window.addEventListener("resize", resizeCanvas);

      // Cleanup function
      return () => {
        try {
          window.removeEventListener("resize", resizeCanvas);
          if (canvas) {
            canvas.dispose();
          }
        } catch (cleanupError) {
          console.error("Error during canvas cleanup:", cleanupError);
        }
      };
    } catch (error) {
      console.error("Error initializing canvas:", error);
    }
  }, [canvasRef, canvasContainerRef, initialData, addLayer, setFabricCanvas]);

  return {
    canvasRef,
    canvasContainerRef,
    fabricCanvas,
    layers,
    addLayer,
    setLayers,
    disposeCanvas,
    setFabricCanvas,
  };
};
