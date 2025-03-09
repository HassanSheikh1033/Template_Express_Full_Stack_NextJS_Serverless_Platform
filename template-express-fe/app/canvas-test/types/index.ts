import { fabric } from 'fabric';
import { ReactNode } from "react";

export interface Layer {
  id: string;
  type: string;
  object: fabric.Object;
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
}

export interface Tool {
  icon: ReactNode;
  name: ToolName;
}

export type ToolName = "Rectangle" | "Circle" | "Pencil" | "Fill" | "Text" | "Image";

export interface CanvasRef {
  fabricCanvas: fabric.Canvas;
}
