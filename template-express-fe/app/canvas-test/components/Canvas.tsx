import React, { forwardRef } from 'react';

interface CanvasProps {
  canvasRef: React.RefObject<HTMLCanvasElement>;
  canvasContainerRef: React.RefObject<HTMLDivElement>;
}

export const Canvas = forwardRef<HTMLCanvasElement, CanvasProps>(
  ({ canvasRef, canvasContainerRef }, ref) => {
    return (
      <div
        ref={canvasContainerRef}
        className="flex-1 relative bg-white"
        style={{ minHeight: '600px', minWidth: '800px' }}
      >
        <canvas ref={canvasRef} className="absolute inset-0 w-full h-full" />
      </div>
    );
  }
);

Canvas.displayName = "Canvas";
