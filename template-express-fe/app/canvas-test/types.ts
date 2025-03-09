import { ReactNode } from "react";

export type ToolName = "Rectangle" | "Circle" | "Pencil" | "Fill" | "Text" | "Image" | "Move" | "Emoji";

export interface Tool {
  icon: ReactNode;
  name: ToolName;
}

export interface Layer {
  id: string;
  object: any;
  type: string;
}

export interface CanvasObject {
  id: string;
  type: string;
  properties: {
    left: number;
    top: number;
    width?: number;
    height?: number;
    radius?: number;
    fill?: string;
    stroke?: string;
    strokeWidth?: number;
    text?: string;
    path?: { x: number; y: number }[];
    dataUrl?: string
  };
}
