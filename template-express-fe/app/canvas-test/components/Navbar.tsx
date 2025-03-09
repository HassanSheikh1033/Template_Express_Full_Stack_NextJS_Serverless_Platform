import React from "react";
import { Button } from "@/components/ui/button";
import { Trash2, Save, Download } from "lucide-react";
import Link from "next/link";

interface NavbarProps {
  handleClear: () => void;
  handleSave: () => void;
  handleDownload: () => void;
  isSaving?: boolean;
}

export const Navbar: React.FC<NavbarProps> = ({
  handleClear,
  handleSave,
  handleDownload,
  isSaving,
}) => {
  return (
    <nav className="bg-gray-800 p-4">
      <div className="container mx-auto flex justify-between items-center">
        <Link href="/dashboard">
          <h1 className="text-white text-2xl font-bold hover:text-gray-300 cursor-pointer">
            Template Express
          </h1>
        </Link>
        <div className="space-x-2">
          <Button onClick={handleClear} variant="outline">
            <Trash2 className="w-4 h-4 mr-2" />
            Clear
          </Button>
          <Button
            onClick={handleSave}
            disabled={isSaving}
            className={`bg-pink-500 hover:bg-pink-600 ${
              isSaving ? "cursor-not-allowed" : ""
            }`}
          >
            {isSaving ? (
              <div className="flex items-center">
                <Save className="w-4 h-4 mr-2 animate-spin" />
                Saving...
              </div>
            ) : (
              <div className="flex items-center">
                <Save className="w-4 h-4 mr-2" />
                Save
              </div>
            )}
          </Button>
          <Button
            onClick={handleDownload}
            className="bg-pink-500 hover:bg-pink-600"
          >
            <Download className="w-4 h-4 mr-2" />
            Download
          </Button>
        </div>
      </div>
    </nav>
  );
};
