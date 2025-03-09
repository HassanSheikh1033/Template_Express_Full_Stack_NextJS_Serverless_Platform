import { useState, useRef, useEffect } from "react";
import { fabric } from "fabric";
import { Layer, ToolName } from "../types";
import { v4 as uuidv4 } from "uuid";
import { toast } from "../toast"; // Assuming toast is imported from a separate module
import { Canvas } from "fabric";
import { Rect } from "fabric";
import { Circle } from "fabric";
import { Image as FabricImage } from "fabric";
import { IText } from "fabric";

export const useTools = (
  fabricCanvas?: Canvas,
  layers: Layer[] = [],
  setLayers?: React.Dispatch<React.SetStateAction<Layer[]>>
) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [activeTool, setActiveTool] = useState<ToolName>("Pencil");
  const [activeColor, setActiveColor] = useState("#000000");
  const [strokeWidth, setStrokeWidth] = useState(2);
  const [textInput, setTextInput] = useState("Sample Text");

  // Fallback state for layers if not provided
  const [localLayers, setLocalLayers] = useState<Layer[]>(layers);
  const currentLayers = layers.length > 0 ? layers : localLayers;
  const currentSetLayers = setLayers || setLocalLayers;

  // Handle Fill tool click
  const handleFillClick = (event: fabric.IEvent) => {
    if (!fabricCanvas) return;

    const target = fabricCanvas.findTarget(event.e, false);

    if (target) {
      target.set("fill", activeColor);
      fabricCanvas.renderAll();
    }
  };

  // Handle tool changes
  useEffect(() => {
    if (fabricCanvas) {
      // Remove previous mouse:down handlers
      fabricCanvas.off("mouse:down");

      // Reset drawing mode
      fabricCanvas.isDrawingMode = false;

      if (activeTool === "Pencil") {
        fabricCanvas.isDrawingMode = true;

        // Configure the free drawing brush
        const brush = fabricCanvas.freeDrawingBrush;
        if (brush) {
          brush.width = strokeWidth;
          brush.color = activeColor;
        }
      } else if (activeTool === "Fill") {
        fabricCanvas.on("mouse:down", handleFillClick);
      }

      fabricCanvas.renderAll();
    }
  }, [
    fabricCanvas,
    activeTool,
    activeColor,
    strokeWidth,
    currentLayers,
    currentSetLayers,
  ]);

  const addShape = (shapeType: ToolName) => {
    if (!fabricCanvas || (shapeType !== "Rectangle" && shapeType !== "Circle"))
      return;

    let shape;
    const shapeProps = {
      left: 100,
      top: 100,
      fill: activeColor,
      stroke: activeColor,
      strokeWidth: strokeWidth,
    };

    if (shapeType === "Rectangle") {
      shape = new Rect({
        ...shapeProps,
        width: 100,
        height: 100,
      });
    } else {
      shape = new Circle({
        ...shapeProps,
        radius: 50,
      });
    }

    fabricCanvas.add(shape);
    fabricCanvas.setActiveObject(shape);
    fabricCanvas.renderAll();

    const newLayer: Layer = {
      id: uuidv4(),
      object: shape,
    };
    currentSetLayers((prevLayers) => [...prevLayers, newLayer]);
  };

  const addText = () => {
    if (!fabricCanvas) return;

    const text = new IText(textInput, {
      left: 100,
      top: 100,
      fontSize: 20,
      fill: activeColor,
      fontFamily: "Arial",
      selectable: true,
      hasControls: true,
      hasBorders: true,
    });

    fabricCanvas.add(text);
    fabricCanvas.setActiveObject(text);
    // text.enterEditing();
    // text.selectAll();
    fabricCanvas.renderAll();

    const newLayer: Layer = {
      id: uuidv4(),
      object: text,
    };
    currentSetLayers((prevLayers) => [...prevLayers, newLayer]);
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];

    if (!file) {
      toast({
        description: "No file selected",
        variant: "destructive",
        duration: 3000,
      });
      return;
    }

    if (!fabricCanvas) {
      toast({
        description: "Canvas not ready, please try again",
        variant: "destructive",
        duration: 3000,
      });
      return;
    }

    try {
      const reader = new FileReader();
      reader.onload = (event) => {
        const dataUrl = event.target?.result as string;
        FabricImage.fromURL(dataUrl, (img: FabricImage) => {
          // Ensure the canvas is in a valid state before adding the image
          if (!fabricCanvas || !fabricCanvas.getObjects) {
            toast({
              description: "Canvas is not available",
              variant: "destructive",
              duration: 3000,
            });
            return;
          }

          const scale = Math.min(
            (fabricCanvas.width! * 0.8) / img.width!,
            (fabricCanvas.height! * 0.8) / img.height!
          );

          img.scale(scale);
          img.set({
            left: 100,
            top: 100,
          });

          fabricCanvas.add(img);
          fabricCanvas.setActiveObject(img);
          fabricCanvas.renderAll();

          const newLayer: Layer = {
            id: uuidv4(),
            object: img,
          };

          currentSetLayers((prevLayers) => [...prevLayers, newLayer]);

          toast({
            description: "Image uploaded successfully",
            duration: 3000,
          });
        });
      };
      reader.readAsDataURL(file);
    } catch (error) {
      console.error("Error uploading image:", error);
      toast({
        description: "Failed to upload image",
        variant: "destructive",
        duration: 3000,
      });
    }
  };

  return {
    fileInputRef,
    activeTool,
    setActiveTool,
    activeColor,
    setActiveColor,
    strokeWidth,
    setStrokeWidth,
    textInput,
    setTextInput,
    addShape,
    addText,
    handleImageUpload,
  };
};
