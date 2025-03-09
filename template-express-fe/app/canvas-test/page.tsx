"use client";

import React from 'react';
import { useCanvas } from './hooks/useCanvas';
import { useTools } from './hooks/useTools';
import { Navbar } from './components/Navbar';
import { Toolbar } from './components/Toolbar';
import { Canvas } from './components/Canvas';
import { LayersPanel } from './components/LayersPanel';
import { createCanvas, updateCanvas } from '../../lib/actions/canvas';
import { useRouter } from 'next/navigation';
import { useUserAuth } from '@/context/UserAuthContext';

export default function CanvasEditor() {
  const { user} = useUserAuth(); 
  // console.log(user?.id)

  const {
    canvasRef,
    canvasContainerRef,
    fabricCanvas,
    layers,
    setLayers
  } = useCanvas();

  const {
    fileInputRef,
    activeTool,
    setActiveTool,
    activeColor,
    setActiveColor,
    strokeWidth,
    setStrokeWidth,
    textInput,
    setTextInput,
    handleFillClick,
    addShape,
    addText,
    handleImageUpload
  } = useTools(fabricCanvas, layers, setLayers);

  
  const router = useRouter();

  const handleClear = () => {
    if (fabricCanvas) {
      fabricCanvas.clear();
      fabricCanvas.backgroundColor = "#ffffff";
      setLayers([]);
    }
  };

  const handleSave = async () => {
    if (fabricCanvas) {
      try {
        // Get stored canvas data
        const storedData = sessionStorage.getItem('newCanvasData');
        if (!storedData) {
          console.error('No canvas data found in sessionStorage');
          return;
        }
  
        const canvasInfo = JSON.parse(storedData);
        console.log('Retrieved canvas info:', canvasInfo);
  
        // Process layers
        const processedLayers = layers.map(layer => {
          const safeObject = JSON.parse(JSON.stringify(layer.object));
          const basicProperties: any = {
            left: Math.round((safeObject.left || 0) * 100) / 100,
            top: Math.round((safeObject.top || 0) * 100) / 100,
            width: Math.round((layer.object.getScaledWidth() || 0) * 100) / 100,
            height: Math.round((layer.object.getScaledHeight() || 0) * 100) / 100,
            scaleX: Math.round((safeObject.scaleX || 1) * 100) / 100,
            scaleY: Math.round((safeObject.scaleY || 1) * 100) / 100,
            angle: Math.round((safeObject.angle || 0) * 100) / 100,
            strokeColor: safeObject.stroke || '#000000',
            fillColor: safeObject.fill || '#ffffff',
            strokeWidth: safeObject.strokeWidth || 1
          };
  
          if (safeObject.type === 'i-text') {
            basicProperties.text = safeObject.text || '';
          }
  
          if (safeObject.type === 'path' && safeObject.path) {
            try {
              basicProperties.path = safeObject.path.map((point: any) => {
                const nums = point.filter((p: any) => typeof p === 'number').slice(0, 3);
                while (nums.length < 3) nums.push(0);
                return nums.map((n: number) => Math.round(n * 100) / 100);
              });
            } catch (error) {
              console.error('Error processing path:', error);
              basicProperties.path = [[0, 0, 0]];
            }
          }
  
          return {
            id: layer.id,
            type: mapLayerType(safeObject.type),
            properties: basicProperties
          };
        });
  
        // Save to database with updated object structure
        const response = await createCanvas({
          userId: user?.id || "",
          canvasId: canvasInfo.canvasId,
          name: canvasInfo.name,
          category: canvasInfo.category,
          layers: processedLayers
        });
  
        if (response.success) {
          // Save as image file
          const dataUrl = fabricCanvas.toDataURL();
          const link = document.createElement("a");
          link.download = `${canvasInfo.name}-${Date.now()}.png`;
          link.href = dataUrl;
          link.click();
  
          // Clear stored data and redirect
          sessionStorage.removeItem('newCanvasData');
          router.push('/dashboard');
        } else {
          throw new Error(response.message || 'Failed to save canvas');
        }
      } catch (error) {
        console.error('Error in handleSave:', error);
      }
    }
  };
  


  
  const handleDeleteLayer = (layerId: string) => {
    if (fabricCanvas) {
      const layerToDelete = layers.find((layer) => layer.id === layerId);
      if (layerToDelete) {
        fabricCanvas.remove(layerToDelete.object);
        setLayers((prevLayers) =>
          prevLayers.filter((layer) => layer.id !== layerId)
        );
        fabricCanvas.renderAll();
      }
    }
  };

  const handleDragStart = (e: React.DragEvent, index: number) => {
    e.dataTransfer.setData('text/plain', index.toString());
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.currentTarget.classList.add('bg-gray-600');
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.currentTarget.classList.remove('bg-gray-600');
  };

  const handleDrop = (e: React.DragEvent, dropIndex: number) => {
    e.preventDefault();
    e.currentTarget.classList.remove('bg-gray-600');
    const dragIndex = parseInt(e.dataTransfer.getData('text/plain'));
    
    if (dragIndex === dropIndex) return;

    if (fabricCanvas) {
      const objects = fabricCanvas.getObjects();
      const newLayers = [...layers];
      
      const [movedLayer] = newLayers.splice(dragIndex, 1);
      newLayers.splice(dropIndex, 0, movedLayer);

      objects.forEach(obj => fabricCanvas.remove(obj));
      newLayers.forEach(layer => fabricCanvas.add(layer.object));

      setLayers(newLayers);
      fabricCanvas.requestRenderAll();
    }
  };

  const mapLayerType = (fabricType: string): "Rectangle" | "Circle" | "IText" | "Path" | "Image" => {
    const typeMap: { [key: string]: "Rectangle" | "Circle" | "IText" | "Path" | "Image" } = {
      'rect': 'Rectangle',
      'circle': 'Circle',
      'i-text': 'IText',
      'path': 'Path',
      'image': 'Image'
    };
    return typeMap[fabricType] || 'Rectangle';
  };

  return (
    <div className="min-h-screen bg-gray-900 flex flex-col">
      <Navbar handleClear={handleClear} handleSave={handleSave} />
      
      <div className="flex-1 flex gap-4 p-4">
        <Toolbar
          activeTool={activeTool}
          setActiveTool={setActiveTool}
          activeColor={activeColor}
          setActiveColor={setActiveColor}
          strokeWidth={strokeWidth}
          setStrokeWidth={setStrokeWidth}
          textInput={textInput}
          setTextInput={setTextInput}
          addText={addText}
          addShape={addShape}
          fileInputRef={fileInputRef}
        />

        <Canvas
          canvasRef={canvasRef}
          canvasContainerRef={canvasContainerRef}
        />

        <LayersPanel
          layers={layers}
          handleDeleteLayer={handleDeleteLayer}
          handleDragStart={handleDragStart}
          handleDragOver={handleDragOver}
          handleDragLeave={handleDragLeave}
          handleDrop={handleDrop}
        />

        <input
          type="file"
          ref={fileInputRef}
          onChange={handleImageUpload}
          accept="image/*"
          className="hidden"
        />
      </div>

      <style jsx global>{`
        .custom-scrollbar::-webkit-scrollbar {
          width: 6px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: #1f2937;
          border-radius: 3px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: #4b5563;
          border-radius: 3px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover {
          background: #6b7280;
        }
      `}</style>
    </div>
  );
}

