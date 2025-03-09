import React from "react";
import { Button } from "@/components/ui/button";
import { Layers, Trash2, TrashIcon } from "lucide-react";
import { Layer } from "../types";

interface LayersPanelProps {
  layers: Layer[];
  handleDeleteLayer: (id: string) => void;
  handleDragStart: (e: React.DragEvent, index: number) => void;
  handleDragOver: (e: React.DragEvent) => void;
  handleDragLeave: (e: React.DragEvent) => void;
  handleDrop: (e: React.DragEvent, index: number) => void;
  selectedLayerId: string | null;
  handleSelectLayer: (id: string) => void;
}

export function LayersPanel({
  layers,
  handleDeleteLayer,
  handleDragStart,
  handleDragOver,
  handleDragLeave,
  handleDrop,
  selectedLayerId,
  handleSelectLayer,
}: LayersPanelProps) {
  console.log("layers", layers)
  return (
    <div className="w-64 bg-gray-800 p-4 overflow-y-auto">
      <h2 className="text-white text-lg font-semibold mb-4">Layers</h2>
      <div className="space-y-2">
        {layers.length > 0 && layers.map((layer, index) => (
          <div
            key={layer.id}
            draggable
            onDragStart={(e) => handleDragStart(e, index)}
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={(e) => handleDrop(e, index)}
            onClick={() => handleSelectLayer(layer.id)}
            className={`
              relative group
              p-3 rounded-lg
              transition-all duration-200
              cursor-move
              hover:bg-gray-700
              ${
                selectedLayerId === layer.id
                  ? "bg-gray-700 ring-2 ring-pink-500 ring-opacity-50"
                  : "bg-gray-900"
              }
            `}
          >
            <div className="flex items-center justify-between">
              <span className="text-white text-sm truncate">
                {layer.type === "i-text"
                  ? `Text: ${layer.object.text}`
                  : layer.type === "rect"
                  ? "Rectangle"
                  : layer.type === "circle"
                  ? "Circle"
                  : layer.type === "image"
                  ? "Image"
                  : layer.type === "path"
                  ? "Path"
                  : layer.type}
              </span>
              <button
                onClick={(e) => {
                  e.stopPropagation(); // Add this to prevent event bubbling
                  handleDeleteLayer(layer.id);
                }}
                className="opacity-0 group-hover:opacity-100 transition-opacity duration-200 p-1 hover:bg-red-500 rounded"
              >
                <TrashIcon className="h-4 w-4 text-white" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
