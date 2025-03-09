import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Slider } from "@/components/ui/slider";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { Tool, ToolName } from "../types";
import {
  Square,
  CircleIcon,
  Pencil,
  Droplet,
  Type,
  ImageIcon,
  Move,
} from "lucide-react";
import EmojiPicker from "emoji-picker-react";

const tools: Tool[] = [
  { icon: <Move className="w-5 h-5" />, name: "Move" },
  { icon: <Square className="w-5 h-5" />, name: "Rectangle" },
  { icon: <CircleIcon className="w-5 h-5" />, name: "Circle" },
  { icon: <Pencil className="w-5 h-5" />, name: "Pencil" },
  { icon: <Droplet className="w-5 h-5" />, name: "Fill" },
  { icon: <Type className="w-5 h-5" />, name: "Text" },
  { icon: "😊", name: "Emoji" },
];

const colors = [
  "transparent",
  "#ff0000",
  "#00ff00",
  "#0000ff",
  "#ffff00",
  "#ff00ff",
  "#00ffff",
  "#000000",
  "#ffffff",
  "#ff9900",
  "#9900ff",
  "#00ff99",
  "#ff0099",
];

interface ToolbarProps {
  activeTool: ToolName;
  setActiveTool: (tool: ToolName) => void;
  activeColor: string;
  setActiveColor: (color: string) => void;
  strokeWidth: number;
  setStrokeWidth: (width: number) => void;
  textInput: string;
  setTextInput: (text: string) => void;
  addText: () => void;
  addShape: (type: "Rectangle" | "Circle") => void;
  onImageUpload?: (e: React.ChangeEvent<HTMLInputElement>) => void;
  fileInputRef?: React.RefObject<HTMLInputElement>;
  strokeColor: string;
  setStrokeColor: (color: string) => void;
  showEmojiPicker: boolean;
  setShowEmojiPicker: (show: boolean) => void;
  handleEmojiClick: (emojiData: any) => void;
  fontSize: number;
  setFontSize: (size: number) => void;
  fontFamily: string;
  setFontFamily: (font: string) => void;
  isBold: boolean;
  setIsBold: (bold: boolean) => void;
  isItalic: boolean;
  setIsItalic: (italic: boolean) => void;
  isUnderline: boolean;
  setIsUnderline: (underline: boolean) => void;
  handleImageUrlUpload: (imageUrl: string) => void; // Add this new prop
}


const fonts = [
  "Arial",
  "Times New Roman",
  "Courier New",
  "Georgia",
  "Verdana",
  "Helvetica",
  "Comic Sans MS",
  "Impact",
  "Trebuchet MS",
  "Palatino",
];


export const Toolbar: React.FC<ToolbarProps> = ({
  activeTool,
  setActiveTool,
  activeColor,
  setActiveColor,
  strokeWidth,
  setStrokeWidth,
  textInput,
  setTextInput,
  addText,
  addShape,
  onImageUpload,
  fileInputRef,
  strokeColor,
  setStrokeColor,
  showEmojiPicker,
  setShowEmojiPicker,
  handleEmojiClick,
  fontFamily,
  setFontFamily,
  fontSize,
  setFontSize,
  isBold,
  setIsBold,
  isItalic,
  setIsItalic,
  isUnderline,
  setIsUnderline,
  handleImageUrlUpload,
}) => {
  const [imageUrl, setImageUrl] = useState('');

  const handleImageUploadClick = () => {
    if (fileInputRef?.current) {
      fileInputRef.current.click();
    } else if (onImageUpload) {
      const input = document.createElement("input");
      input.type = "file";
      input.accept = "image/*";
      input.onchange = onImageUpload as any;
      input.click();
    }
  };


  // In your Toolbar component
  const handleFontFamilyChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    console.log("Font family changed to:", e.target.value);
    setFontFamily(e.target.value);
  };


  const handleFontSizeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newSize = Number(e.target.value);
    console.log("Font size changed to:", newSize);
    setFontSize(newSize);
  };


  return (
    <div className="w-64 bg-gray-800 flex flex-col  h-full"> 
      <div className="flex-1 overflow-y-auto px-4"> 
        <div className="p-4">
          <h3 className="text-white font-semibold mb-3">Tools</h3>
          <ToggleGroup
            type="single"
            value={activeTool}
            onValueChange={(value: ToolName) => {
              if (value) {
                setActiveTool(value);
                if (value === "Rectangle" || value === "Circle") {
                  addShape(value);
                }
              }
            }}
            className="flex flex-col items-start gap-2"
          >
            {tools.map((tool) => (
              <ToggleGroupItem
                key={tool.name}
                value={tool.name}
                className="flex items-center gap-2 text-white data-[state=on]:bg-pink-500 data-[state=on]:text-white"
              >
                {tool.icon}
                {tool.name}
              </ToggleGroupItem>
            ))}
          </ToggleGroup>
        </div>

        {activeTool === "Emoji" && (
          <div className="space-y-4">
            <h3 className="text-white font-semibold">Emoji Picker</h3>
            <div className="relative">
              <div className="absolute z-50" style={{
                maxHeight: '300px',
                width: '100%',
                backgroundColor: 'white',
                borderRadius: '8px',
                overflow: 'hidden'
              }}>
                <EmojiPicker
                  onEmojiClick={handleEmojiClick}
                  width="100%"
                  height={300}
                  lazyLoadEmojis={true}
                  skinTonesDisabled
                  searchDisabled
                  previewConfig={{
                    showPreview: false
                  }}
                />
              </div>
            </div>
          </div>
        )}

        {activeTool === "Text" && (
        <div className="space-y-4">
          <h3 className="text-white font-semibold">Text Options</h3>

          {/* Font Family Select */}
          <div className="space-y-2">
            <label className="text-white text-sm">Font Family</label>
            <select
              value={fontFamily}
              onChange={handleFontFamilyChange}
              className="w-full bg-gray-700 text-white border border-gray-600 rounded-md p-2"
            >
              {fonts.map((font) => (
                <option key={font} value={font} style={{ fontFamily: font }}>
                  {font}
                </option>
              ))}
            </select>
          </div>

          {/* Font Size Input */}
          <div className="space-y-2">
            <label className="text-white text-sm">Font Size</label>
            <input
              type="number"
              value={fontSize}
              onChange={handleFontSizeChange}
              min={1}
              max={200}
              className="w-full bg-gray-700 text-white border border-gray-600 rounded-md p-2"
            />
          </div>

          {/* Text Input */}
          <Input
            type="text"
            value={textInput}
            onChange={(e) => setTextInput(e.target.value)}
            placeholder="Enter text..."
            className="bg-gray-700 text-white border-gray-600"
          />

          {/* Font Style Toggles */}
          <div className="flex gap-2">
            <button
              onClick={() => {
                console.log("Toggle bold:", !isBold);
                setIsBold(!isBold);
              }}
              className={`p-2 rounded ${isBold ? 'bg-pink-500' : 'bg-gray-700'}`}
            >
              B
            </button>
            <button
              onClick={() => {
                console.log("Toggle italic:", !isItalic);
                setIsItalic(!isItalic);
              }}
              className={`p-2 rounded ${isItalic ? 'bg-pink-500' : 'bg-gray-700'}`}
              style={{ fontStyle: 'italic' }}
            >
              I
            </button>
            <button
              onClick={() => {
                console.log("Toggle underline:", !isUnderline);
                setIsUnderline(!isUnderline);
              }}
              className={`p-2 rounded ${isUnderline ? 'bg-pink-500' : 'bg-gray-700'}`}
              style={{ textDecoration: 'underline' }}
            >
              U
            </button>
          </div>

          <Button
            onClick={addText}
            className="w-full bg-pink-500 hover:bg-pink-600"
          >
            Add Text
          </Button>
        </div>
      )}

        <div >
          <h3 className="text-white font-semibold mt-2 mb-2">Color</h3>
          <Popover>
            <PopoverTrigger asChild>
              <Button
                className="w-full h-10 border-2"
                style={{ backgroundColor: activeColor }}
              >
                <span className="sr-only">Pick a color</span>
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-64">
              <div className="grid grid-cols-4 gap-2">
                {colors.map((color) => (
                  <button
                    key={color}
                    className={`w-10 h-10 rounded-full border border-gray-300 focus:outline-none focus:ring-2 focus:ring-pink-500 ${color === "transparent" ? "bg-gray-100" : ""
                      }`}
                    style={{
                      backgroundColor: color,
                      backgroundImage:
                        color === "transparent"
                          ? "linear-gradient(45deg, #ccc 25%, transparent 25%, transparent 75%, #ccc 75%, #ccc), linear-gradient(45deg, #ccc 25%, transparent 25%, transparent 75%, #ccc 75%, #ccc)"
                          : "none",
                      backgroundSize:
                        color === "transparent" ? "10px 10px" : "auto",
                      backgroundPosition:
                        color === "transparent" ? "0 0, 5px 5px" : "auto",
                    }}
                    onClick={() => setActiveColor(color)}
                  />
                ))}
              </div>
              <Input
                type="color"
                value={activeColor}
                onChange={(e) => setActiveColor(e.target.value)}
                className="mt-4 w-full"
              />
            </PopoverContent>
          </Popover>
        </div>

        <div >
          <h3 className="text-white font-semibold mt-4 mb-2">Stroke Color</h3>
          <Popover>
            <PopoverTrigger asChild>
              <Button
                className="w-full h-10 border-2"
                style={{ backgroundColor: strokeColor }}
              >
                <span className="sr-only">Pick a stroke color</span>
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-64">
              <div className="grid grid-cols-4 gap-2">
                {colors.map((color) => (
                  <button
                    key={color}
                    className={`w-10 h-10 rounded-full border border-gray-300 focus:outline-none focus:ring-2 focus:ring-pink-500 ${color === "transparent" ? "bg-gray-100" : ""
                      }`}
                    style={{
                      backgroundColor: color,
                      backgroundImage:
                        color === "transparent"
                          ? "linear-gradient(45deg, #ccc 25%, transparent 25%, transparent 75%, #ccc 75%, #ccc), linear-gradient(45deg, #ccc 25%, transparent 25%, transparent 75%, #ccc 75%, #ccc)"
                          : "none",
                      backgroundSize:
                        color === "transparent" ? "10px 10px" : "auto",
                      backgroundPosition:
                        color === "transparent" ? "0 0, 5px 5px" : "auto",
                    }}
                    onClick={() => setStrokeColor(color)}
                  />
                ))}
              </div>
              <Input
                type="color"
                value={strokeColor}
                onChange={(e) => setStrokeColor(e.target.value)}
                className="mt-4 w-full"
              />
            </PopoverContent>
          </Popover>
        </div>

        <div>
          <h3 className="text-white font-semibold mt-4 mb-2">Stroke Width</h3>
          <Slider
            min={1}
            max={20}
            step={1}
            value={[strokeWidth]}
            onValueChange={(value) => setStrokeWidth(value[0])}
          />
        </div>

        <div className="mb-6 mt-4 space-y-4">
          <h3 className="text-white font-semibold mb-3">Image</h3>
          <Button
            onClick={handleImageUploadClick}
            className="w-full bg-pink-500 hover:bg-pink-600 flex items-center gap-2"
          >
            <ImageIcon className="w-5 h-5" />
            Upload Image
          </Button>

          <div className="space-y-2">
            <Input
              type="text"
              value={imageUrl}
              onChange={(e) => setImageUrl(e.target.value)}
              placeholder="Paste image URL..."
              className="bg-gray-700 text-white border-gray-600"
            />
            <Button
              onClick={() => {
                if (imageUrl) {
                  handleImageUrlUpload(imageUrl);
                  setImageUrl('');
                }
              }}
              className="w-full bg-pink-500 hover:bg-pink-600"
              disabled={!imageUrl}
            >
              Add Image from URL
            </Button>
          </div>
        </div>

        {fileInputRef && (
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={(e) => onImageUpload && onImageUpload(e)}
          />
        )}

      </div>
    </div>
  );
};

