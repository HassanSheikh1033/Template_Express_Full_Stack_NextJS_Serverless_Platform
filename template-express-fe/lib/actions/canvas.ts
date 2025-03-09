"use server";

import { connectToDatabase } from "../mongodb";
import CanvasModel, { ICanvas } from "../models/canvas.schema";
import { Document, Types } from "mongoose";
import User from "../models/user.schema";

// Helper function to convert MongoDB document to Canvas type
function convertToCanvas(doc: any): Canvas {
  return {
    _id: (doc._id as Types.ObjectId).toString(),
    canvasId: doc.canvasId,
    name: doc.name,
    category: doc.category,
    layers: doc.layers,
    createdAt: doc.createdAt
      ? new Date(doc.createdAt).toISOString()
      : undefined,
    updatedAt: doc.updatedAt
      ? new Date(doc.updatedAt).toISOString()
      : undefined,
    thumbnail: doc.thumbnail,
  };
}

export type CanvasLayer = {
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
    strokeColor?: string;
    fillColor?: string;
    strokeWidth?: number;
    text?: string;
    fontSize?: number;
    fontFamily?: string;
    fontWeight?: string;
    fontStyle?: string;
    underline?: boolean;
    isBold?: boolean;
    isItalic?: boolean;
    isUnderline?: boolean;
    path?: string;
    imagePath?: string;
  };
};

export type Canvas = {
  _id: string;
  canvasId: string;
  name: string;
  category: string;
  layers: CanvasLayer[];
  createdAt?: string;
  updatedAt?: string;
  thumbnail?: string;
};

type ApiResponse<T> = {
  success: boolean;
  message?: string;
  data?: T;
};

interface CanvasResponse extends ApiResponse<Canvas | Canvas[]> {}

export async function getAllCanvas(): Promise<ApiResponse<Canvas[]>> {
  try {
    console.log("Connecting to database...");
    await connectToDatabase();
    console.log("Connected to database, fetching canvases...");

    const canvases = await CanvasModel.find().lean();
    console.log("Fetched canvases:", canvases);

    if (!canvases || canvases.length === 0) {
      console.log("No canvases found");
      return { success: false, message: "No canvases found" };
    }

    const serializedCanvases = canvases.map(convertToCanvas);

    console.log("Successfully retrieved canvases:", serializedCanvases.length);
    return { success: true, data: serializedCanvases };
  } catch (error) {
    console.error("Error in getAllCanvas:", error);
    return {
      success: false,
      message:
        error instanceof Error ? error.message : "Failed to retrieve canvases",
    };
  }
}

/**
 * Retrieves a canvas document from the database by its ID.
 *
 * @param {string} id - Unique identifier for the canvas.
 *
 * @returns {Promise<CanvasResponse>} A promise that resolves to a CanvasResponse object.
 */
export async function getCanvasById(id: string): Promise<ApiResponse<Canvas>> {
  try {
    await connectToDatabase();
    const canvas = await CanvasModel.findOne({ canvasId: id }).lean();

    if (!canvas) {
      return { success: false, message: "Canvas not found" };
    }

    return { success: true, data: convertToCanvas(canvas) };
  } catch (error) {
    console.error("Error in getCanvasById:", error);
    return {
      success: false,
      message:
        error instanceof Error ? error.message : "Failed to retrieve canvas",
    };
  }
}

/**
 * Creates a new canvas document in the database.
 *
 * @param {string} canvasId - Unique identifier for the canvas.
 * @param {string} name - Name of the canvas.
 * @param {CanvasLayer[]} layers - Layers of the canvas.
 * @param {string} category - Category of the canvas.
 *
 * @returns {Promise<CanvasResponse>} A promise that resolves to a CanvasResponse object.
 */

export async function createCanvas(
  canvasData: Omit<Canvas, "_id" | "createdAt" | "updatedAt"> & {
    userId: string;
  }
): Promise<ApiResponse<Canvas>> {
  try {
    console.log("Creating new canvas with data:", canvasData);

    if (
      !canvasData.canvasId ||
      !canvasData.name ||
      !canvasData.category ||
      !canvasData.userId
    ) {
      throw new Error(
        "Missing required fields: canvasId, name, category, and userId are required"
      );
    }

    await connectToDatabase();

    // Ensure userId is an ObjectId
    const userObjectId = new Types.ObjectId(canvasData.userId);

    // Check if the user exists in the database
    const userExists = await User.findById(userObjectId);
    if (!userExists) {
      return { success: false, message: "User does not exist" };
    }
    convertToCanvas;

    // Clean layers
    const cleanedLayers = canvasData.layers.map((layer) => ({
      id: layer.id,
      type: layer.type,
      properties: {
        left: layer.properties.left || 0,
        top: layer.properties.top || 0,
        width: layer.properties.width || 0,
        height: layer.properties.height || 0,
        scaleX: layer.properties.scaleX || 1,
        scaleY: layer.properties.scaleY || 1,
        angle: layer.properties.angle || 0,
        strokeColor: layer.properties.strokeColor || "#000000",
        fillColor: layer.properties.fillColor || "#ffffff",
        strokeWidth: layer.properties.strokeWidth || 1,
        ...(layer.properties.text && { text: layer.properties.text }),
        ...(layer.properties.path && { path: layer.properties.path }),
        imagePath: layer.properties.imagePath,
      },
    }));

    const newCanvas = await CanvasModel.create({
      canvasId: canvasData.canvasId,
      name: canvasData.name,
      layers: cleanedLayers,
      category: canvasData.category,
      userId: userObjectId, // Ensure userId is stored as ObjectId
    });

    console.log("Canvas created successfully");

    return { success: true, data: convertToCanvas(newCanvas.toObject()) };
  } catch (error) {
    console.error("Error creating canvas:", error);
    return {
      success: false,
      message:
        error instanceof Error ? error.message : "Canvas creation failed",
    };
  }
}

/**
 * Updates an existing canvas document in the database.
 *
 * @param {string} id - Unique identifier for the canvas.
 * @param {Partial<Canvas>} updates - Updates to apply to the canvas.
 *
 * @returns {Promise<CanvasResponse>} A promise that resolves to a CanvasResponse object.
 */

export async function updateCanvas(
  id: string,
  updates: Partial<Omit<Canvas, "_id" | "createdAt" | "updatedAt">>
): Promise<ApiResponse<Canvas>> {
  try {
    await connectToDatabase();
    console.log("Received updates:", JSON.stringify(updates, null, 2));

    const canvas = await CanvasModel.findOne({ canvasId: id });
    if (!canvas) {
      return { success: false, message: "Canvas not found" };
    }

    if (updates.layers) {
      canvas.layers = updates.layers.map((layer) => {
        console.log("Processing layer:", layer);

        if (layer.type === "i-text") {
          console.log(
            "Text layer properties before processing:",
            layer.properties
          );
        }

        const processedLayer = {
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
            strokeColor: layer.properties.strokeColor,
            fillColor: layer.properties.fillColor,
            strokeWidth: layer.properties.strokeWidth,
            ...(layer.type === "i-text" && {
              text: layer.properties.text,
              fontSize: layer.properties.fontSize,
              fontFamily: layer.properties.fontFamily,
              fontWeight: layer.properties.fontWeight,
              fontStyle: layer.properties.fontStyle,
              underline: layer.properties.underline,
              isBold: layer.properties.isBold,
              isItalic: layer.properties.isItalic,
              isUnderline: layer.properties.isUnderline,
            }),
            path: layer.properties.path,
            imagePath: layer.properties.imagePath,
          },
        };

        if (layer.type === "i-text") {
          console.log(
            "Text layer properties after processing:",
            processedLayer.properties
          );
        }

        return processedLayer;
      });
    }

    console.log(
      "Final canvas layers before save:",
      JSON.stringify(canvas.layers, null, 2)
    );

    await canvas.save();

    const updatedCanvas = await CanvasModel.findOne({ canvasId: id }).lean();
    console.log(
      "Retrieved updated canvas:",
      JSON.stringify(updatedCanvas, null, 2)
    );

    // Get Socket.IO instance and broadcast update
    // try {
    //   const io = getIO();
    //   io.to(id).emit('canvas-update', {
    //     type: 'canvasUpdate',
    //     updates
    //   });
    // } catch (socketError) {
    //   console.warn('Socket.IO not available:', socketError);
    // }

    return { success: true, data: convertToCanvas(updatedCanvas) };
  } catch (error) {
    console.error("Error in updateCanvas:", error);
    return {
      success: false,
      message:
        error instanceof Error ? error.message : "Failed to update canvas",
    };
  }
}

/**
 * Deletes a canvas document from the database by its ID.
 *
 * @param {string} id - Unique identifier for the canvas.
 *
 * @returns {Promise<ApiResponse<null>>} A promise that resolves to an ApiResponse object.
 */
export async function deleteCanvasById(id: string): Promise<ApiResponse<null>> {
  try {
    await connectToDatabase();
    const result = await CanvasModel.deleteOne({ canvasId: id });

    if (result.deletedCount === 0) {
      return { success: false, message: "Canvas not found" };
    }

    return { success: true, message: "Canvas deleted successfully" };
  } catch (error) {
    console.error("Error in deleteCanvasById:", error);
    return {
      success: false,
      message:
        error instanceof Error ? error.message : "Failed to delete canvas",
    };
  }
}

/**
 * Retrieves a list of canvas documents from the database by category.
 *
 * @param {string} category - Category of the canvases.
 *
 * @returns {Promise<CanvasResponse>} A promise that resolves to a CanvasResponse object.
 */
export async function getCanvasesByCategory(
  category: string
): Promise<ApiResponse<Canvas[]>> {
  try {
    const canvases = await CanvasModel.find({ category }).lean();
    if (!canvases.length) {
      return { success: false, message: "No canvases found in this category" };
    }
    return { success: true, data: canvases.map(convertToCanvas) };
  } catch (error) {
    return {
      success: false,
      message:
        error instanceof Error ? error.message : "Failed to retrieve canvases",
    };
  }
}

/**
 * @param {string} userId
 *
 * @returns {Promise<ApiResponse<Canvas[]>>}
 */
export async function getCanvasByUserId(
  userId: string
): Promise<ApiResponse<Canvas[]>> {
  try {
    console.log(
      "Connecting to database to retrieve canvases for user:",
      userId
    );
    await connectToDatabase();

    const canvases = await CanvasModel.find({ userId }).lean();

    if (!canvases.length) {
      console.log("No canvases found for user:", userId);
      return {
        success: false,
        message: "No canvases found for the specified user",
      };
    }

    const serializedCanvases = canvases.map(convertToCanvas);

    console.log("Successfully retrieved canvases for user:", userId);

    return { success: true, data: serializedCanvases };
  } catch (error) {
    console.error("Error in getCanvasByUserId:", error);
    return {
      success: false,
      message:
        error instanceof Error
          ? error.message
          : "Failed to retrieve canvases for user",
    };
  }
}

//Todo: Creating Public Canvas
export async function createPublicCanvas(
  canvasData: Omit<Canvas, "_id" | "createdAt" | "updatedAt" | "userId">
): Promise<ApiResponse<Canvas>> {
  try {
    console.log("Creating new public canvas with data:", canvasData);

    if (!canvasData.canvasId || !canvasData.name || !canvasData.category) {
      throw new Error(
        "Missing required fields: canvasId, name, and category are required"
      );
    }

    await connectToDatabase();

    // Clean layers
    const cleanedLayers = canvasData.layers.map((layer) => ({
      id: layer.id,
      type: layer.type,
      properties: {
        left: layer.properties.left || 0,
        top: layer.properties.top || 0,
        width: layer.properties.width || 0,
        height: layer.properties.height || 0,
        scaleX: layer.properties.scaleX || 1,
        scaleY: layer.properties.scaleY || 1,
        angle: layer.properties.angle || 0,
        strokeColor: layer.properties.strokeColor || "#000000",
        fillColor: layer.properties.fillColor || "#ffffff",
        strokeWidth: layer.properties.strokeWidth || 1,
        ...(layer.properties.text && { text: layer.properties.text }),
        ...(layer.properties.path && { path: layer.properties.path }),
      },
    }));

    const newCanvas = await CanvasModel.create({
      canvasId: canvasData.canvasId,
      name: canvasData.name,
      layers: cleanedLayers,
      category: canvasData.category,
    });

    console.log("Public canvas created successfully");

    return { success: true, data: convertToCanvas(newCanvas.toObject()) };
  } catch (error) {
    console.error("Error creating public canvas:", error);
    return {
      success: false,
      message:
        error instanceof Error
          ? error.message
          : "Public canvas creation failed",
    };
  }
}

export async function getPublicCanvas(): Promise<ApiResponse<Canvas[]>> {
  try {
    console.log("Connecting to database...");
    await connectToDatabase();
    console.log("Connected to database, fetching canvases...");

    const canvases = await CanvasModel.find({
      userId: { $exists: false },
    }).lean();
    console.log("Fetched canvases:", canvases);

    if (!canvases || canvases.length === 0) {
      console.log("No canvases found");
      return { success: false, message: "No canvases found" };
    }

    const serializedCanvases = canvases.map(convertToCanvas);

    console.log("Successfully retrieved canvases:", serializedCanvases.length);
    return { success: true, data: serializedCanvases };
  } catch (error) {
    console.error("Error in getAllCanvas:", error);
    return {
      success: false,
      message:
        error instanceof Error ? error.message : "Failed to retrieve canvases",
    };
  }
}

export async function updateCanvasThumbnail(
  canvasId: string,
  thumbnailUrl: string
): Promise<ApiResponse<Canvas>> {
  try {
    await connectToDatabase();
    const canvas = await CanvasModel.findOne({ canvasId });

    if (!canvas) {
      return { success: false, message: "Canvas not found" };
    }

    canvas.thumbnail = thumbnailUrl;
    await canvas.save();

    return {
      success: true,
      data: convertToCanvas(canvas.toObject()),
      message: "Thumbnail updated successfully",
    };
  } catch (error) {
    console.error("Error updating thumbnail:", error);
    return {
      success: false,
      message:
        error instanceof Error ? error.message : "Failed to update thumbnail",
    };
  }
}
