"use client";

import { toast } from "@/hooks/use-toast";
// import fabric from "fabric";
import React, { useCallback, useEffect, useRef, useState } from "react";
import { v4 as uuidv4 } from "uuid";
import { useCanvas } from "../hooks/useCanvas";
import { ToolName } from "../types";
import { useUserAuth } from "@/context/UserAuthContext";
import {
  Canvas as CanvasType,
  getCanvasById,
  updateCanvas,
} from "@/lib/actions/canvas";
import { uploadImage } from "@/lib/actions/upload";
import {
  Canvas,
  Circle,
  Image as FabricImage,
  Object as fabricObject,
  IText,
  Path,
  Rect,
} from "fabric";
import { useRouter } from "next/navigation";
import { Canvas as CanvasComponent } from "../components/Canvas";
import { LayersPanel } from "../components/LayersPanel";
import { Navbar } from "../components/Navbar";
import { Toolbar } from "../components/Toolbar";
import { useSocket } from "@/hooks/useSocket";
import { SocketCommands, SocketEvents } from "@/lib/websocket";

interface Props {
  canvasId: string;
  initialData?: {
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
      };
    }>;
  };
}

interface BroadcastData {
  [key: string]: any;
}

export default function CanvasEditorClient({ canvasId, initialData }: Props) {
  const {
    canvasRef,
    canvasContainerRef,
    fabricCanvas,
    layers,
    addLayer,
    setLayers,
    setFabricCanvas,
  } = useCanvas(canvasId, initialData);

  const [activeColor, setActiveColor] = useState("#000000");
  const [strokeColor, setStrokeColor] = useState("#000000");
  const [strokeWidth, setStrokeWidth] = useState(2);
  const [textInput, setTextInput] = useState("");
  const [activeTool, setActiveTool] = useState<ToolName>("Move");
  const [isSaving, setIsSaving] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);
  const [emojiPickerPosition, setEmojiPickerPosition] = useState({
    x: 0,
    y: 0,
  });
  const [fontFamily, setFontFamily] = useState("Arial");
  const [fontSize, setFontSize] = useState(20);
  const [isBold, setIsBold] = useState(false);
  const [isItalic, setIsItalic] = useState(false);
  const [isUnderline, setIsUnderline] = useState(false);
  const { user, userLoading } = useUserAuth();
  const router = useRouter();
  const [selectedLayerId, setSelectedLayerId] = useState<string | null>(null);

  // Add socket event listeners
  const socket = useSocket(canvasId);

  //! Socket event handler
  const socketHandler = (data: any) => {
    const { command, shapeData } = data;

    console.log("command", command, "shapeData", shapeData);

    if (!command || !shapeData) {
      console.error("Invalid socket data received:", data);
      return;
    }

    // switch (command) {
    //   case SocketCommands.CREATE_SHAPE:
    //     createShapeFromData(shapeData);
    //     break;
    //   default:
    //     console.error("Invalid Command:", command);
    // }
  };

  // Add this new helper function to create shapes from socket data
  const createShapeFromData = useCallback(
    (shapeData: any) => {
      if (!fabricCanvas || !shapeData || !shapeData.type) {
        console.error("Invalid shape data or canvas not ready:", shapeData);
        return;
      }

      let shape: fabricObject | null = null;
      const { type, properties } = shapeData;

      try {
        if (type === "Rectangle") {
          shape = new Rect({
            ...properties,
            selectable: true,
          });
        } else if (type === "Circle") {
          shape = new Circle({
            ...properties,
            selectable: true,
          });
        }

        if (shape) {
          fabricCanvas.add(shape);
          fabricCanvas.renderAll();

          const newLayer = {
            id: shapeData.id,
            type: type,
            object: shape,
            properties: shapeData.properties,
          };

          setLayers((prevLayers) => [...prevLayers, newLayer]);
        }
      } catch (error) {
        console.error("Error creating shape from socket data:", error);
      }
    },
    [fabricCanvas, setLayers]
  );

  useEffect(() => {
    if (socket) {
      socket.on(SocketEvents.MESSAGE, socketHandler);

      return () => {
        socket.off(SocketEvents.MESSAGE, socketHandler);
      };
    }
  }, [socket]);

  useEffect(() => {
    if (!user && !userLoading) {
      router.push("/landing-page");
    }
  }, [user, userLoading, router]);

  useEffect(() => {
    async function fetchCanvas() {
      try {
        const response = await getCanvasById(canvasId);
        if (
          response.success &&
          response.data &&
          response.data.layers &&
          fabricCanvas
        ) {
          // Clear the canvas first
          fabricCanvas.clear();

          // Create all objects first without adding them to canvas
          const transformedLayers = await Promise.all(
            response.data.layers.map(async (layer) => {
              let fabricObject;
              const shapeProps = {
                ...layer.properties,
                fill: layer.properties.fillColor,
                stroke: layer.properties.strokeColor,
                strokeWidth: layer.properties.strokeWidth,
              };

              switch (layer.type) {
                case "rect":
                  fabricObject = new Rect(shapeProps);
                  break;
                case "circle":
                  fabricObject = new Circle({
                    ...shapeProps,
                    radius: layer.properties.width / 2,
                    originX: "center",
                    originY: "center",
                  });
                  break;

                case "path":
                  if (layer.properties.path) {
                    fabricObject = new Path(layer.properties.path, {
                      left: layer.properties.left,
                      top: layer.properties.top,
                      stroke: layer.properties.strokeColor,
                      fill: layer.properties.fillColor,
                      strokeWidth: layer.properties.strokeWidth,
                      scaleX: layer.properties.scaleX,
                      scaleY: layer.properties.scaleY,
                      angle: layer.properties.angle,
                      selectable: true,
                    });
                  }
                  break;
                case "i-text":
                  fabricObject = new IText(
                    layer.properties.text || "", // Remove "Sample Text" default
                    {
                      left: layer.properties.left,
                      top: layer.properties.top,
                      width: layer.properties.width,
                      height: layer.properties.height,
                      scaleX: layer.properties.scaleX,
                      scaleY: layer.properties.scaleY,
                      angle: layer.properties.angle,
                      fill: layer.properties.fillColor,
                      strokeWidth: 0,
                      fontSize: layer.properties.fontSize || 20,
                      fontFamily: layer.properties.fontFamily || "Arial",
                      // Add these properties
                      fontWeight: layer.properties.fontWeight || "normal",
                      fontStyle: layer.properties.fontStyle || "normal",
                      underline: layer.properties.underline || false,
                      selectable: true,
                      editable: true,
                    }
                  );
                  // Add editing handlers to loaded text objects
                  addTextEditingHandlers(fabricObject as IText);
                  break;
                case "image":
                  if (layer.properties.imagePath) {
                    await new Promise((resolve) => {
                      const img = new Image();
                      img.crossOrigin = "anonymous";
                      img.src = layer.properties.imagePath;

                      img.onload = () => {
                        fabricObject = new FabricImage(img, {
                          left: layer.properties.left,
                          top: layer.properties.top,
                          width: layer.properties.width,
                          height: layer.properties.height,
                          scaleX: layer.properties.scaleX,
                          scaleY: layer.properties.scaleY,
                          angle: layer.properties.angle,
                          selectable: true,
                        });
                        resolve(fabricObject);
                      };
                      img.onerror = () => {
                        console.error(
                          `Failed to load image: ${layer.properties.imagePath}`
                        );
                        resolve(null);
                      };
                    });
                  }
                  break;
                default:
                  fabricObject = null;
              }

              return {
                id: layer.id,
                type: layer.type,
                object: fabricObject,
                properties: {
                  ...layer.properties,
                  ...(layer.type === "i-text" && {
                    // ...existing text properties...
                    fontWeight: layer.properties.fontWeight || "normal",
                    fontStyle: layer.properties.fontStyle || "normal",
                    underline: layer.properties.underline || false,
                    isBold: layer.properties.fontWeight === "bold",
                    isItalic: layer.properties.fontStyle === "italic",
                    isUnderline: layer.properties.underline || false,
                  }),
                },
              };
            })
          );

          // Filter valid layers and add objects to canvas in correct order
          const validLayers = transformedLayers.filter(
            (layer) => layer.object !== null
          );
          validLayers.forEach((layer) => {
            if (layer.object) {
              fabricCanvas.add(layer.object);
            }
          });

          setLayers(validLayers);
          fabricCanvas.renderAll();
        }
      } catch (error) {
        console.error("Error fetching canvas:", error);
      }
    }

    if (fabricCanvas) {
      fetchCanvas();
    }
  }, [canvasId, fabricCanvas, setLayers]);

  // Add canvas click handler for emoji placement
  useEffect(() => {
    if (!fabricCanvas || activeTool !== "Emoji") return;

    const handleCanvasClick = (options: { e: MouseEvent }) => {
      const pointer = fabricCanvas.getPointer(options.e);
      setEmojiPickerPosition({ x: pointer.x, y: pointer.y });
      setShowEmojiPicker(true);
    };

    fabricCanvas.on("mouse:down", handleCanvasClick);

    return () => {
      fabricCanvas.off("mouse:down", handleCanvasClick);
    };
  }, [fabricCanvas, activeTool]);

  useEffect(() => {
    if (fabricCanvas) {
      fabricCanvas.isDrawingMode = activeTool === "Pencil";

      if (fabricCanvas.isDrawingMode) {
        let pathData: string[] = []; // Define pathData here
        let path: fabric.Path | null = null;

        const handleMouseDown = (e: any) => {
          const pointer = fabricCanvas.getPointer(e.e);
          pathData = [`M ${pointer.x} ${pointer.y}`];

          path = new Path(pathData.join(" "), {
            fill: "",
            stroke: activeColor,
            strokeWidth: strokeWidth,
            selectable: true,
            left: pointer.x,
            top: pointer.y,
            originX: "left",
            originY: "top",
          });

          fabricCanvas.add(path);
        };

        const handleMouseMove = (e: any) => {
          if (path) {
            const pointer = fabricCanvas.getPointer(e.e);
            pathData.push(`L ${pointer.x} ${pointer.y}`);
            path.set({ path: pathData.join(" ") });
            fabricCanvas.renderAll();
          }
        };

        const handleMouseUp = () => {
          if (path) {
            const pathBounds = path.getBoundingRect();
            // Store path data as a simple SVG path string
            const pathString = pathData.join(" ");

            const newPath = new Path(pathString, {
              fill: "",
              stroke: activeColor,
              strokeWidth: strokeWidth,
              selectable: true,
              left: pathBounds.left,
              top: pathBounds.top,
              originX: "left",
              originY: "top",
            });

            fabricCanvas.remove(path);
            fabricCanvas.add(newPath);

            setLayers((prevLayers) => [
              ...prevLayers,
              {
                id: uuidv4(),
                type: "path",
                object: newPath,
                properties: {
                  path: pathString, // Store as simple string
                  left: pathBounds.left,
                  top: pathBounds.top,
                  width: pathBounds.width,
                  height: pathBounds.height,
                  scaleX: newPath.scaleX,
                  scaleY: newPath.scaleY,
                  angle: newPath.angle,
                  strokeColor: activeColor,
                  fillColor: "",
                  strokeWidth: strokeWidth,
                },
              },
            ]);

            fabricCanvas.renderAll();
            path = null;
            pathData = [];
          }
        };

        // Add event listeners
        fabricCanvas.on("mouse:down", handleMouseDown);
        fabricCanvas.on("mouse:move", handleMouseMove);
        fabricCanvas.on("mouse:up", handleMouseUp);

        // Cleanup function
        return () => {
          fabricCanvas.off("mouse:down", handleMouseDown);
          fabricCanvas.off("mouse:move", handleMouseMove);
          fabricCanvas.off("mouse:up", handleMouseUp);
        };
      }
    }
  }, [fabricCanvas, activeTool, activeColor, strokeWidth, setLayers]);

  useEffect(() => {
    if (!fabricCanvas || activeTool !== "Fill") return;

    const handleCanvasClick = (options: { target: fabricObject | null }) => {
      if (options.target && activeColor) {
        // Apply fill color to the clicked object
        options.target.set("fill", activeColor);
        fabricCanvas.renderAll();

        // Update the layers state to reflect the change
        setLayers((prevLayers) =>
          prevLayers.map((layer) =>
            layer.object === options.target
              ? {
                  ...layer,
                  properties: {
                    fillColor: activeColor,
                  },
                }
              : layer
          )
        );
      }
    };

    fabricCanvas.on("mouse:down", handleCanvasClick);

    return () => {
      fabricCanvas.off("mouse:down", handleCanvasClick);
    };
  }, [fabricCanvas, activeTool, activeColor, setLayers]);

  //? Setting up the selected layer
  useEffect(() => {
    if (!fabricCanvas) return;

    const handleObjectSelection = (e: any) => {
      const selectedObject = e.selected?.[0];
      if (selectedObject) {
        // Find the layer that corresponds to the selected object
        const selectedLayer = layers.find(
          (layer) => layer.object === selectedObject
        );
        if (selectedLayer) {
          setSelectedLayerId(selectedLayer.id);
        }
      } else {
        setSelectedLayerId(null);
      }
    };

    fabricCanvas.on("selection:created", handleObjectSelection);
    fabricCanvas.on("selection:updated", handleObjectSelection);
    fabricCanvas.on("selection:cleared", () => setSelectedLayerId(null));

    return () => {
      fabricCanvas.off("selection:created", handleObjectSelection);
      fabricCanvas.off("selection:updated", handleObjectSelection);
      fabricCanvas.off("selection:cleared", () => setSelectedLayerId(null));
    };
  }, [fabricCanvas, layers]);

  // Define a ref to track text editing state
  const isEditingText = useRef(false);

  // Add this helper function at the component level
  const addTextEditingHandlers = (textObject: IText) => {
    textObject.on("editing:entered", () => {
      isEditingText.current = true;
    });

    textObject.on("editing:exited", () => {
      isEditingText.current = false;
      // Update the layer properties with the new text
      setLayers((prevLayers) =>
        prevLayers.map((layer) =>
          layer.object === textObject
            ? {
                ...layer,
                properties: {
                  ...layer.properties,
                  text: textObject.text,
                },
              }
            : layer
        )
      );
    });
  };

  // Modify handleAddText to include editing event handlers
  const handleAddText = useCallback(() => {
    if (!fabricCanvas || !textInput) return;

    const text = new IText(textInput, {
      left: 100,
      top: 100,
      fill: activeColor,
      fontSize: fontSize,
      fontFamily: fontFamily,
      fontWeight: isBold ? "bold" : "normal",
      fontStyle: isItalic ? "italic" : "normal",
      underline: isUnderline,
      selectable: true,
    });

    // Add text editing event handlers
    addTextEditingHandlers(text);

    fabricCanvas.add(text);
    fabricCanvas.setActiveObject(text);
    fabricCanvas.renderAll();

    const newLayer = {
      id: uuidv4(),
      type: "i-text",
      object: text,
      properties: {
        left: text.left || 0,
        top: text.top || 0,
        width: text.width || 0,
        height: text.height || 0,
        scaleX: text.scaleX || 1,
        scaleY: text.scaleY || 1,
        angle: text.angle || 0,
        fillColor: activeColor,
        strokeColor: strokeColor,
        strokeWidth: strokeWidth,
        text: textInput,
        fontSize: text.fontSize || fontSize,
        fontFamily: text.fontFamily || fontFamily,
        fontWeight: text.fontWeight || (isBold ? "bold" : "normal"),
        fontStyle: text.fontStyle || (isItalic ? "italic" : "normal"),
        underline: isUnderline,
        isBold: isBold,
        isItalic: isItalic,
        isUnderline: isUnderline,
      },
    };

    setLayers((prevLayers) => [...prevLayers, newLayer]);
    setTextInput("");
  }, [
    fabricCanvas,
    textInput,
    activeColor,
    strokeColor,
    strokeWidth,
    fontSize,
    fontFamily,
    isBold,
    isItalic,
    isUnderline,
  ]);

  // Add the emoji click handler
  const handleEmojiClick = useCallback(
    (emojiData: any) => {
      if (!fabricCanvas) return;

      const text = new IText(emojiData.emoji, {
        left: 100,
        top: 100,
        fontSize: 40,
        selectable: true,
      });

      // Add text editing handlers
      addTextEditingHandlers(text);

      const newLayerId = uuidv4();
      fabricCanvas.add(text);
      fabricCanvas.renderAll();

      const newLayer = {
        id: newLayerId,
        type: "i-text",
        object: text,
        properties: {
          left: text.left || 0,
          top: text.top || 0,
          width: text.width || 0,
          height: text.height || 0,
          scaleX: text.scaleX || 1,
          scaleY: text.scaleY || 1,
          angle: text.angle || 0,
          strokeColor: text.stroke || "#000000",
          fillColor: text.fill || "#000000",
          strokeWidth: text.strokeWidth || 1,
          text: emojiData.emoji,
          fontSize: 40,
          fontFamily: "Arial",
        },
      };

      console.log("newLayer", newLayer);

      setLayers((prevLayers) => [...prevLayers, newLayer]);
      setShowEmojiPicker(false);
      setActiveTool("Move");
    },
    [fabricCanvas]
  );

  const handleUpdateLayer = useCallback(
    (id: string, updates: Partial<any>) => {
      setLayers((prevLayers) =>
        prevLayers.map((layer) =>
          layer.id === id ? { ...layer, ...updates } : layer
        )
      );
    },
    [setLayers]
  );

  const handleDeleteLayer = useCallback(
    (id: string) => {
      if (fabricCanvas) {
        const layerToDelete = layers.find((layer) => layer.id === id);
        if (layerToDelete) {
          // First clear any active selection
          fabricCanvas.discardActiveObject();
          // Remove the object from canvas
          fabricCanvas.remove(layerToDelete.object);
          // Force a canvas update
          fabricCanvas.requestRenderAll();

          // Then update the layers state
          setLayers((prevLayers) =>
            prevLayers.filter((layer) => layer.id !== id)
          );

          setSelectedLayerId(null);
        }

        // socketRef.current?.emit(SocketEvents.OBJECT_DELETE, {
        //   type: SocketEvents.OBJECT_DELETE,
        //   payload: { objectId: id },
        //   sender: socketRef.current.id,
        //   canvasId
        // });
      }
    },
    [fabricCanvas, layers]
  );

  //? Keyboard shortcuts
  useEffect(() => {
    if (!fabricCanvas) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      // Don't handle delete/backspace if we're editing text
      if (isEditingText.current) return;

      if (e.key === "Delete") {
        const activeObject = fabricCanvas.getActiveObject();
        if (activeObject) {
          // Find and delete the layer
          const layerToDelete = layers.find(
            (layer) => layer.object === activeObject
          );
          if (layerToDelete) {
            handleDeleteLayer(layerToDelete.id);
          }

          // Remove from canvas
          fabricCanvas.remove(activeObject);
          fabricCanvas.renderAll();
          setSelectedLayerId(null);
        }
      }
    };

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [fabricCanvas, layers, handleDeleteLayer]);

  const handleSave = async () => {
    if (!fabricCanvas || !canvasId) return;

    try {
      setIsSaving(true);
      const canvasData = {
        canvasId,
        layers: layers.map((layer) => {
          const baseProperties = {
            left: layer.object.left,
            top: layer.object.top,
            width: layer.object.width,
            height: layer.object.height,
            scaleX: layer.object.scaleX,
            scaleY: layer.object.scaleY,
            angle: layer.object.angle,
            strokeColor: layer.object.stroke || "#000000",
            fillColor: layer.object.fill || "#ffffff",
            strokeWidth: layer.object.strokeWidth || 1,
          };

          if (layer.object.type === "i-text") {
            return {
              id: layer.id,
              type: "i-text",
              properties: {
                ...baseProperties,
                text: (layer.object as IText).text, // Get actual text content
                fontSize: (layer.object as IText).fontSize || 20,
                fontFamily: (layer.object as IText).fontFamily || "Arial",
                fontWeight: (layer.object as IText).fontWeight || "normal",
                fontStyle: (layer.object as IText).fontStyle || "normal",
                underline: (layer.object as IText).underline || false,
              },
            };
          }

          if (layer.object.type === "image") {
            return {
              id: layer.id,
              type: "image",
              properties: {
                ...baseProperties,
                imagePath: layer.properties?.imagePath || "",
              },
            };
          }

          if (layer.object.type === "path") {
            return {
              id: layer.id,
              type: "path",
              properties: {
                ...baseProperties,
                path: layer.properties.path,
              },
            };
          }

          return {
            id: layer.id,
            type: layer.object.type,
            properties: {
              ...baseProperties,
              ...(layer.object.type === "i-text" && {
                text: layer.properties.text,
                fontSize: layer.properties.fontSize || 20,
                fontFamily: layer.properties.fontFamily || "Arial",
                fontWeight: layer.properties.fontWeight || "normal",
                fontStyle: layer.properties.fontStyle || "normal",
                underline: layer.properties.underline || false,
                isBold: layer.properties.isBold || false,
                isItalic: layer.properties.isItalic || false,
                isUnderline: layer.properties.isUnderline || false,
              }),
            },
          };
        }),
      };

      const updates: Partial<
        Omit<CanvasType, "_id" | "createdAt" | "updatedAt">
      > = {
        layers: canvasData.layers,
      };

      const response = await updateCanvas(canvasId, updates);

      if (response.success) {
        toast({
          title: "Success",
          description: "Canvas saved successfully",
        });
      } else {
        throw new Error("Failed to save canvas");
      }
    } catch (error) {
      console.error("Error saving canvas:", error);
      toast({
        title: "Error",
        description:
          error instanceof Error ? error.message : "Failed to save canvas",
        variant: "destructive",
      });
    } finally {
      setIsSaving(false);
    }
  };

  const handleClear = useCallback(() => {
    if (fabricCanvas) {
      fabricCanvas.clear();
      fabricCanvas.backgroundColor = "#ffffff";
      fabricCanvas.renderAll();

      // Additional debug logging
      console.log("Canvas cleared:", {
        backgroundColor: fabricCanvas.backgroundColor,
        width: canvasContainerRef.current?.clientWidth || 800,
        height: canvasContainerRef.current?.clientHeight || 600,
      });

      setLayers([]);
    }
  }, [fabricCanvas, setLayers]);

  const handleAddShape = useCallback(
    (type: ToolName) => {
      if (!fabricCanvas) {
        console.error("Canvas not initialized");
        return;
      }

      try {
        const newLayerId = uuidv4();
        const shapeProps = {
          left: 100,
          top: 100,
          fill: activeColor,
          stroke: strokeColor,
          strokeWidth: strokeWidth,
          selectable: true,
        };

        let shape: fabricObject | null = null;

        if (type === "Rectangle") {
          shape = new Rect({
            ...shapeProps,
            width: 100,
            height: 100,
          });
        } else if (type === "Circle") {
          shape = new Circle({
            ...shapeProps,
            radius: 50,
          });
        }

        if (shape) {
          fabricCanvas.add(shape);
          fabricCanvas.renderAll();

          const shapeData = {
            id: newLayerId,
            type: type,
            properties: {
              left: shape.left || 100,
              top: shape.top || 100,
              width: type === "Rectangle" ? (shape as fabric.Rect).width : 100,
              height:
                type === "Rectangle" ? (shape as fabric.Rect).height : 100,
              scaleX: shape.scaleX || 1,
              scaleY: shape.scaleY || 1,
              angle: shape.angle || 0,
              fill: shape.fill || activeColor,
              stroke: shape.stroke || strokeColor,
              strokeWidth: shape.strokeWidth || strokeWidth,
              ...(type === "Circle" && { radius: 50 }),
            },
          };

          const newLayer = {
            id: newLayerId,
            type: type,
            object: shape,
            properties: shapeData.properties,
          };

          setLayers((prevLayers) => [...prevLayers, newLayer]);

          console.log(shapeData)

          // Emit socket event for shape creation with proper structure
          if (socket) {
            socket.emit(SocketEvents.MESSAGE, {
              command: SocketCommands.CREATE_SHAPE,
              canvasId,
              shapeData,
            });
          }
        }
      } catch (error) {
        console.error("Error adding shape:", error);
      }
    },
    [
      fabricCanvas,
      socket,
      activeColor,
      strokeColor,
      strokeWidth,
      setLayers,
      canvasId,
    ]
  );

  const addShape = useCallback(
    (type: ToolName) => {
      console.log("addShape method called:", type);
      handleAddShape(type);
    },
    [handleAddShape]
  );

  const handleImageUpload = useCallback(
    async (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (!file || !fabricCanvas) return;

      try {
        const imageUrl = await uploadImage(file);
        const img = new Image();
        img.crossOrigin = "anonymous";
        img.src = imageUrl;

        img.onload = () => {
          const newLayerId = uuidv4();
          const fabricImg = new FabricImage(img, {
            left: 100,
            top: 100,
            scaleX: 0.5,
            scaleY: 0.5,
            selectable: true,
          });

          fabricCanvas.add(fabricImg);
          fabricCanvas.renderAll();

          const newLayer = {
            id: newLayerId,
            type: "image",
            object: fabricImg,
            properties: {
              left: fabricImg.left,
              top: fabricImg.top,
              width: fabricImg.width,
              height: fabricImg.height,
              scaleX: fabricImg.scaleX,
              scaleY: fabricImg.scaleY,
              angle: fabricImg.angle,
              strokeColor: "#000000",
              fillColor: "#ffffff",
              strokeWidth: 1,
              imagePath: imageUrl,
            },
          };

          setLayers((prevLayers) => [...prevLayers, newLayer]);
        };

        img.onerror = () => {
          throw new Error("Failed to load image");
        };
      } catch (error) {
        console.error("Error uploading image:", error);
        toast({
          title: "Error",
          description: "Failed to upload image",
          variant: "destructive",
        });
      }
    },
    [fabricCanvas, setLayers]
  );

  const handleImageUrlUpload = useCallback(
    async (imageUrl: string) => {
      if (!fabricCanvas) return;

      try {
        const img = new Image();
        img.crossOrigin = "anonymous";
        img.src = imageUrl;

        img.onload = () => {
          const newLayerId = uuidv4();
          const fabricImg = new FabricImage(img, {
            left: 100,
            top: 100,
            scaleX: 0.5,
            scaleY: 0.5,
            selectable: true,
          });

          fabricCanvas.add(fabricImg);
          fabricCanvas.renderAll();

          const newLayer = {
            id: newLayerId,
            type: "image",
            object: fabricImg,
            properties: {
              left: fabricImg.left,
              top: fabricImg.top,
              width: fabricImg.width,
              height: fabricImg.height,
              scaleX: fabricImg.scaleX,
              scaleY: fabricImg.scaleY,
              angle: fabricImg.angle,
              strokeColor: "#000000",
              fillColor: "#ffffff",
              strokeWidth: 1,
              imagePath: imageUrl,
            },
          };

          setLayers((prevLayers) => [...prevLayers, newLayer]);
        };

        img.onerror = () => {
          toast({
            title: "Error",
            description: "Failed to load image from URL",
            variant: "destructive",
          });
        };
      } catch (error) {
        console.error("Error adding image from URL:", error);
        toast({
          title: "Error",
          description: "Failed to add image",
          variant: "destructive",
        });
      }
    },
    [fabricCanvas, setLayers]
  );

  const handleDragStart = useCallback((e: React.DragEvent, index: number) => {
    e.dataTransfer?.setData("text/plain", index.toString());
  }, []);

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
  }, []);

  const handleDrop = useCallback(
    (e: React.DragEvent, targetIndex: number) => {
      e.preventDefault();
      const sourceIndex = parseInt(
        e.dataTransfer?.getData("text/plain") || "-1"
      );

      if (sourceIndex !== -1 && sourceIndex !== targetIndex) {
        setLayers((prevLayers) => {
          const newLayers = [...prevLayers];
          const [removed] = newLayers.splice(sourceIndex, 1);
          newLayers.splice(targetIndex, 0, removed);

          // Reorder canvas objects to match layer order
          if (fabricCanvas) {
            fabricCanvas.clear();
            // Re-add objects in the new order
            newLayers.forEach((layer) => {
              if (layer.object) {
                fabricCanvas.add(layer.object);
              }
            });
            fabricCanvas.renderAll();
          }

          return newLayers;
        });
      }
    },
    [fabricCanvas]
  );

  const handleDownload = useCallback(() => {
    if (!fabricCanvas) return;

    const dataUrl = fabricCanvas.toDataURL({
      format: "png",
      quality: 1,
    });

    const link = document.createElement("a");
    link.download = `canvas-${Date.now()}.png`;
    link.href = dataUrl;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }, [fabricCanvas]);

  const handleSelectLayer = useCallback(
    (id: string) => {
      const layer = layers.find((layer) => layer.id === id);
      if (layer && fabricCanvas) {
        fabricCanvas.setActiveObject(layer.object);
        fabricCanvas.renderAll();
        setSelectedLayerId(id);
      }
    },
    [layers, fabricCanvas]
  );

  return (
    <div className="flex flex-col h-screen bg-gray-900">
      <Navbar
        handleSave={handleSave}
        handleClear={handleClear}
        handleDownload={handleDownload}
        isSaving={isSaving}
      />

      <div className="flex flex-1 overflow-hidden">
        <Toolbar
          activeTool={activeTool}
          setActiveTool={setActiveTool}
          activeColor={activeColor}
          setActiveColor={setActiveColor}
          strokeColor={strokeColor}
          setStrokeColor={setStrokeColor}
          strokeWidth={strokeWidth}
          setStrokeWidth={setStrokeWidth}
          textInput={textInput}
          setTextInput={setTextInput}
          addText={handleAddText}
          addShape={addShape}
          onImageUpload={handleImageUpload}
          showEmojiPicker={showEmojiPicker}
          setShowEmojiPicker={setShowEmojiPicker}
          handleEmojiClick={handleEmojiClick}
          fontFamily={fontFamily}
          setFontFamily={setFontFamily}
          fontSize={fontSize}
          setFontSize={setFontSize}
          isBold={isBold}
          setIsBold={setIsBold}
          isItalic={isItalic}
          setIsItalic={setIsItalic}
          isUnderline={isUnderline}
          setIsUnderline={setIsUnderline}
          handleImageUrlUpload={handleImageUrlUpload}
        />

        <div className="flex-1 relative" ref={canvasContainerRef}>
          <input
            type="file"
            ref={fileInputRef}
            style={{ display: "none" }}
            accept="image/*"
            onChange={handleImageUpload}
          />
          <CanvasComponent
            ref={canvasRef}
            canvasRef={canvasRef}
            canvasContainerRef={canvasContainerRef}
          />
        </div>

        <LayersPanel
          layers={layers}
          handleDeleteLayer={handleDeleteLayer}
          handleDragStart={handleDragStart}
          handleDragOver={handleDragOver}
          handleDragLeave={handleDragLeave}
          handleDrop={handleDrop}
          selectedLayerId={selectedLayerId}
          handleSelectLayer={handleSelectLayer}
        />
      </div>
    </div>
  );
}
