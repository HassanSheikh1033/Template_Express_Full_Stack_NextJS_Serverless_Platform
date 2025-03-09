"use client";

import { AnimatePresence, motion } from "framer-motion";
import {
  Loader2,
  Palette,
  Plus,
  Search,
  TrashIcon,
  X,
  ImageIcon,
} from "lucide-react";
import { useRouter } from "next/navigation";
import React, { useEffect, useState } from "react";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import { useUserAuth } from "@/context/UserAuthContext";
import { toast } from "@/hooks/use-toast";
import {
  createPublicCanvas,
  deleteCanvasById,
  getPublicCanvas,
  updateCanvasThumbnail,
} from "@/lib/actions/canvas";
import { LogOut, User } from "lucide-react";

interface Canvas {
  _id: string;
  canvasId: string;
  name: string;
  category: string;
  layers: any[];
  thumbnail?: string;
}

const gradients = [
  "from-pink-500 to-purple-500",
  "from-yellow-400 to-orange-500",
  "from-green-400 to-cyan-500",
  "from-blue-500 to-indigo-500",
  "from-red-500 to-pink-500",
  "from-indigo-400 to-purple-500",
];

export default function Dashboard() {
  const { user, logout, userLoading } = useUserAuth();
  const router = useRouter();
  const [searchTerm, setSearchTerm] = useState("");
  const [isOpen, setIsOpen] = useState(false);
  const [canvases, setCanvases] = useState<Canvas[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [refreshTrigger, setRefreshTrigger] = useState<boolean>(false);
  const [formData, setFormData] = useState({
    name: "",
    category: "",
  });
  const [deleteCanvasId, setDeleteCanvasId] = useState<string | null>(null);
  const [uploadingThumbnail, setUploadingThumbnail] = useState<string | null>(
    null
  );

  useEffect(() => {
    if (!user && !userLoading) {
      router.push("/landing-page");
    }
  }, [user, userLoading, router]);

  const fetchCanvases = async () => {
    try {
      setIsLoading(true);
      setError(null);
      const response = await getPublicCanvas();

      if (response.success && response.data) {
        setCanvases(response.data);
      }
    } catch (err) {
      console.error("Error fetching canvases:", err);
      setError("An error occurred while fetching canvases");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (user) {
      fetchCanvases();
    }
  }, [refreshTrigger, user]);

  const filteredCanvases = canvases.filter((canvas) =>
    canvas.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const getRandomGradient = () => {
    return gradients[Math.floor(Math.random() * gradients.length)];
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleCreateCanvas = async () => {
    if (!formData.name || !formData.category) {
      alert("Please fill in all fields");
      return;
    }

    const canvasId = Date.now().toString();
    sessionStorage.setItem(
      "newCanvasData",
      JSON.stringify({
        canvasId: canvasId,
        name: formData.name,
        category: formData.category,
      })
    );

    const response = await createPublicCanvas({
      canvasId: canvasId,
      name: formData.name,
      category: formData.category,
      layers: [],
    });

    if (response.success) {
      toast({
        title: "Success",
        description: "Canvas saved successfully",
      });
      setRefreshTrigger((prev) => !prev);
    } else {
      toast({
        title: "Error",
        description: "Failed to save canvas",
        variant: "destructive",
      });
    }
  };

  const handleDeleteCanvas = async (canvasId: string) => {
    const response = await deleteCanvasById(canvasId);
    if (response.success) {
      setCanvases((prevCanvases) =>
        prevCanvases.filter((canvas) => canvas.canvasId !== canvasId)
      );
      toast({
        title: "Success",
        description: "Canvas deleted successfully",
      });
    } else {
      toast({
        title: "Error",
        description: "Failed to delete canvas",
        variant: "destructive",
      });
    }
    setDeleteCanvasId(null);
  };

  const handleThumbnailUpload = async (
    e: React.ChangeEvent<HTMLInputElement>,
    canvasId: string
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      setUploadingThumbnail(canvasId);

      const formData = new FormData();
      formData.append("file", file);

      const uploadResponse = await fetch("/api/upload", {
        method: "POST",
        body: formData,
      });

      const uploadResult = await uploadResponse.json();

      if (!uploadResult.success) {
        throw new Error(uploadResult.message || "Failed to upload image");
      }

      const response = await updateCanvasThumbnail(
        canvasId,
        uploadResult.imageUrl
      );

      if (response.success) {
        toast({
          title: "Success",
          description: "Thumbnail updated successfully",
        });
        fetchCanvases();
      } else {
        throw new Error(response.message);
      }
    } catch (error) {
      toast({
        title: "Error",
        description:
          error instanceof Error ? error.message : "Failed to update thumbnail",
        variant: "destructive",
      });
    } finally {
      setUploadingThumbnail(null);
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-900 flex items-center justify-center">
        <Loader2 className="w-8 h-8 text-pink-500 animate-spin" />
        <span className="ml-2 text-white">Loading...</span>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-900 text-white">
      <motion.div
        initial={{ marginLeft: 0 }}
        animate={{ marginLeft: 0 }}
        transition={{ duration: 0.3, ease: "easeInOut" }}
      >
        <header className="bg-gradient-to-r from-gray-900 to-gray-800 border-b border-gray-700/50 shadow-lg">
          <div className="max-w-7xl mx-auto py-6 px-4 sm:px-6 lg:px-8 flex justify-between items-center">
            <div className="flex items-center gap-4">
              <motion.div
                initial={{ rotate: 0 }}
                animate={{ rotate: 360 }}
                transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
              >
                <Palette className="w-10 h-10 text-pink-500" />
              </motion.div>
              <h1 className="text-3xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-pink-500 to-purple-500">
                TemplateExpress
              </h1>
            </div>
            <div className="flex items-center gap-4">
              <Button
                onClick={() => setIsOpen(true)}
                className="bg-gradient-to-r from-pink-500 to-purple-500 hover:from-pink-600 hover:to-purple-600 text-white"
              >
                <Plus className="w-4 h-4 mr-2" />
                Create New
              </Button>

              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button
                    variant="ghost"
                    className="relative h-10 w-10 rounded-full hover:bg-gray-700/50"
                  >
                    <Avatar className="h-10 w-10">
                      <AvatarImage src={user?.avatar || ""} alt="Profile" />
                      <AvatarFallback className="bg-gradient-to-r from-pink-500 to-purple-500">
                        {user?.email?.charAt(0).toUpperCase() || "U"}
                      </AvatarFallback>
                    </Avatar>
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent className="w-56" align="end" forceMount>
                  <DropdownMenuItem
                    onClick={() => router.push(`/profile/${user?.id}`)}
                    className="cursor-pointer"
                  >
                    <User className="mr-2 h-4 w-4" />
                    <span>Profile</span>
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    onClick={async () => {
                      try {
                        await logout();
                        router.push("/landing-page");
                      } catch (error) {
                        toast({
                          title: "Error",
                          description: "Failed to log out",
                          variant: "destructive",
                        });
                      }
                    }}
                    className="cursor-pointer text-red-600 focus:text-red-600"
                  >
                    <LogOut className="mr-2 h-4 w-4" />
                    <span>Log out</span>
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </div>
        </header>

        {/* Simple Modal */}
        {isOpen && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-gray-800 p-6 rounded-lg shadow-xl w-96 relative">
              <button
                onClick={() => setIsOpen(false)}
                className="absolute top-4 right-4 text-gray-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
              <h2 className="text-xl font-semibold mb-4">Create New Canvas</h2>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium mb-1">Name</label>
                  <Input
                    name="name"
                    placeholder="Enter canvas name"
                    value={formData.name}
                    onChange={handleInputChange}
                    className="bg-gray-700 border-gray-600 text-white w-full"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">
                    Category
                  </label>
                  <Input
                    name="category"
                    placeholder="Enter category"
                    value={formData.category}
                    onChange={handleInputChange}
                    className="bg-gray-700 border-gray-600 text-white w-full"
                  />
                </div>
                <div className="flex justify-end mt-6">
                  <Button
                    onClick={() => {
                      handleCreateCanvas();
                      setIsOpen(false);
                    }}
                    className="bg-gradient-to-r from-pink-500 to-purple-500 hover:from-pink-600 hover:to-purple-600 text-white"
                  >
                    Create Canvas
                  </Button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Delete Confirmation Modal */}
        <AnimatePresence>
          {deleteCanvasId && (
            <motion.div
              className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            >
              <motion.div
                className="bg-gray-800 p-6 rounded-lg shadow-xl w-96 relative"
                initial={{ scale: 0.8 }}
                animate={{ scale: 1 }}
                exit={{ scale: 0.8 }}
              >
                <button
                  onClick={() => setDeleteCanvasId(null)}
                  className="absolute top-4 right-4 text-gray-400 hover:text-white"
                >
                  <X className="w-5 h-5" />
                </button>
                <h2 className="text-xl font-semibold mb-4">Confirm Deletion</h2>
                <p className="text-gray-300 mb-6">
                  Are you sure you want to delete this canvas? This action
                  cannot be undone.
                </p>
                <div className="flex justify-end space-x-4">
                  <Button
                    onClick={() => setDeleteCanvasId(null)}
                    className="bg-gray-600 hover:bg-gray-700 text-white"
                  >
                    Cancel
                  </Button>
                  <Button
                    onClick={() => handleDeleteCanvas(deleteCanvasId)}
                    className="bg-red-600 hover:bg-red-700 text-white"
                  >
                    Delete
                  </Button>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

        <main className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
          <div className="px-4 py-6 sm:px-0">
            <div className="mb-6">
              <div className="relative max-w-md mx-auto">
                <Input
                  type="text"
                  placeholder="Search canvases..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="bg-gray-800 text-white border-gray-700 pl-10 pr-4 py-2 rounded-full focus:ring-2 focus:ring-pink-500 focus:border-transparent"
                />
                <Search className="w-5 h-5 text-gray-400 absolute left-3 top-1/2 transform -translate-y-1/2" />
              </div>
            </div>

            {isLoading ? (
              <div className="flex items-center justify-center py-20">
                <Loader2 className="w-8 h-8 text-pink-500 animate-spin" />
                <span className="ml-2 text-white">Loading canvases...</span>
              </div>
            ) : error ? (
              <div className="text-center py-20">
                <p className="text-red-400 mb-4">{error}</p>
                <Button
                  onClick={() => window.location.reload()}
                  variant="outline"
                  className="text-white border-pink-500 hover:bg-pink-500"
                >
                  Try Again
                </Button>
              </div>
            ) : filteredCanvases.length === 0 ? (
              <div className="text-center py-20">
                <p className="text-gray-400 mb-4">No canvases found</p>
                <Button
                  onClick={() => setIsOpen(true)}
                  className="bg-gradient-to-r from-pink-500 to-purple-500 hover:from-pink-600 hover:to-purple-600 text-white"
                >
                  Create Your First Canvas
                </Button>
              </div>
            ) : (
              <motion.div
                className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5 }}
              >
                <AnimatePresence>
                  {filteredCanvases.map((canvas, index) => (
                    <motion.div
                      key={canvas._id}
                      layout
                      initial={{ opacity: 0, scale: 0.8 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.8 }}
                      transition={{ duration: 0.3 }}
                      className={`relative overflow-hidden rounded-xl shadow-lg hover:shadow-xl transition-shadow duration-300 ${
                        !canvas.thumbnail
                          ? `bg-gradient-to-r ${getRandomGradient()}`
                          : ""
                      }`}
                    >
                      {/* Add thumbnail background if it exists */}
                      {canvas.thumbnail && (
                        <div className="absolute inset-0">
                          <img
                            src={canvas.thumbnail}
                            alt=""
                            className="w-full h-full object-cover"
                          />
                          {/* Glassmorphic overlay */}
                          <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" />
                        </div>
                      )}

                      {/* Card content with relative positioning */}
                      <div className="relative p-6 flex flex-col h-full z-10">
                        <div className="flex items-center justify-between mb-4">
                          <div className="flex items-center justify-between flex-1 space-x-2">
                            {canvas.thumbnail ? (
                              <div className="p-2 bg-white/10 backdrop-blur-md rounded-lg">
                                <img
                                  src={canvas.thumbnail}
                                  alt={canvas.name}
                                  className="w-8 h-8 rounded-lg object-cover"
                                />
                              </div>
                            ) : (
                              <div className="p-2 bg-white bg-opacity-20 rounded-lg">
                                <Palette className="w-6 h-6 text-white" />
                              </div>
                            )}
                            <div className="flex space-x-2">
                              {/* Thumbnail upload button */}
                              <input
                                type="file"
                                className="hidden"
                                accept="image/*"
                                onChange={(e) =>
                                  handleThumbnailUpload(e, canvas.canvasId)
                                }
                                id={`thumbnail-${canvas.canvasId}`}
                              />
                              <label
                                htmlFor={`thumbnail-${canvas.canvasId}`}
                                className="p-2 bg-white/10 backdrop-blur-md rounded-lg hover:bg-white/20 transition-colors cursor-pointer"
                              >
                                {uploadingThumbnail === canvas.canvasId ? (
                                  <Loader2 className="w-6 h-6 text-white animate-spin" />
                                ) : (
                                  <ImageIcon className="w-6 h-6 text-white" />
                                )}
                              </label>
                              <button
                                onClick={() =>
                                  setDeleteCanvasId(canvas.canvasId)
                                }
                                className="p-2 bg-white/10 backdrop-blur-md rounded-lg hover:bg-white/20 transition-colors"
                              >
                                <TrashIcon className="w-6 h-6 text-white" />
                              </button>
                            </div>
                          </div>
                        </div>
                        <h3 className="text-xl font-semibold text-white mb-2">
                          {canvas.name}
                        </h3>
                        <p className="text-white text-opacity-80 mb-4">
                          {canvas.category}
                        </p>
                        <div className="mt-auto">
                          <Button
                            onClick={() =>
                              router.push(`/canvas-test/${canvas.canvasId}`)
                            }
                            className="w-full bg-white/10 backdrop-blur-md hover:bg-white/20 text-white transition-colors"
                          >
                            Edit Canvas
                          </Button>
                        </div>
                      </div>
                    </motion.div>
                  ))}
                </AnimatePresence>
              </motion.div>
            )}
          </div>
        </main>
      </motion.div>
    </div>
  );
}
