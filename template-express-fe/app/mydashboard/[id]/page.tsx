'use client';

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, Plus, FileText, X, Loader2 } from 'lucide-react';
import { useParams, useRouter } from 'next/navigation';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { createCanvas, getCanvasByUserId } from '@/lib/actions/canvas';
import { toast } from '@/hooks/use-toast';
import { useUserAuth } from '@/context/UserAuthContext';

interface Post {
    _id: string;
    postId: string;
    name: string;
    category: string;
}

const gradients = [
    'from-pink-500 to-purple-500',
    'from-yellow-400 to-orange-500',
    'from-green-400 to-cyan-500',
    'from-blue-500 to-indigo-500',
    'from-red-500 to-pink-500',
    'from-indigo-400 to-purple-500',
];

export default function Dashboard() {
    const params = useParams();
    const userId = params?.id as string;
    const router = useRouter();
    const { user} = useUserAuth(); 

    const [searchTerm, setSearchTerm] = useState('');
    const [isOpen, setIsOpen] = useState(false);
    const [posts, setPosts] = useState<Post[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [formData, setFormData] = useState({
        name: '',
        category: '',
    });
    const [refreshTrigger, setRefreshTrigger] = useState<boolean>(false);


    useEffect(() => {
        if (!user) {
            router.push('/landing-page');
        } else {
            setIsLoading(false);
        }
    }, [user, router]);
  
    if (isLoading) {
        return (
            <div className="min-h-screen bg-gray-900 flex items-center justify-center">
                <Loader2 className="w-8 h-8 text-pink-500 animate-spin" />
                <span className="ml-2 text-white">Loading...</span>
            </div>
        );
    }
  
    if (!user) {
        return null;
    }
  


    useEffect(() => {
        if (!userId) return;

        const fetchPosts = async () => {
            try {
                setIsLoading(true);
                setError(null);
                const response = await getCanvasByUserId(userId);
                // console.log(response);
                if (response.success && response.data) {
                    const transformedPosts = response.data.map((canvas) => ({
                        _id: canvas.canvasId,
                        postId: canvas.canvasId, 
                        name: canvas.name,
                        category: canvas.category,
                    }));
                    setPosts(transformedPosts);
                    // console.log(transformedPosts);
                } else {
                    setError(response.message || 'Failed to fetch posts.');
                }
            } catch (err) {
                setError('An error occurred while fetching posts.');
            } finally {
                setIsLoading(false);
            }
        };

        fetchPosts();
    }, [userId,refreshTrigger]);

    const filteredPosts = posts.filter((post) =>
        post.name.toLowerCase().includes(searchTerm.toLowerCase())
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
          alert('Please fill in all fields')
          return
        }
    
        const canvasId = Date.now().toString()
        sessionStorage.setItem('newCanvasData', JSON.stringify({
          canvasId: canvasId,
          name: formData.name,
          category: formData.category
        }));
    
        const response = await createCanvas({
          userId: userId || "",
          canvasId: canvasId,
          name: formData.name,
          category: formData.category,
          layers: []
        });
    
        if (response.success) {
          toast({
            title: "Success",
            description: "Canvas saved successfully",
          });
          setRefreshTrigger(true);
        } else {
          toast({
            title: "Error",
            description: "Failed to save canvas",
            variant: "destructive",
          });
        }
    
      }

    return (
        <div className="min-h-screen bg-gray-900 text-white">
            <header className="bg-gray-800 shadow-lg">
                <div className="max-w-7xl mx-auto py-6 px-4 sm:px-6 lg:px-8 flex justify-between items-center">
                    <div className="flex items-center gap-2">
                        <motion.div
                            initial={{ rotate: 0 }}
                            animate={{ rotate: 360 }}
                            transition={{ duration: 2, repeat: Infinity, ease: 'linear' }}
                        >
                            <FileText className="w-10 h-10 text-pink-500" />
                        </motion.div>
                        <h1 className="text-3xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-pink-500 to-purple-500">
                            My Canvases
                        </h1>
                    </div>
                    <Button
                        onClick={() => setIsOpen(true)}
                        className="bg-gradient-to-r from-pink-500 to-purple-500 hover:from-pink-600 hover:to-purple-600 text-white"
                    >
                        <Plus className="w-4 h-4 mr-2" />
                        Create New
                    </Button>
                </div>
            </header>

            {isOpen && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
                    <div className="bg-gray-800 p-6 rounded-lg shadow-xl w-96 relative">
                        <button
                            onClick={() => setIsOpen(false)}
                            className="absolute top-4 right-4 text-gray-400 hover:text-white"
                        >
                            <X className="w-5 h-5" />
                        </button>
                        <h2 className="text-xl font-semibold mb-4">Create New Post</h2>
                        <div className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium mb-1">Name</label>
                                <Input
                                    name="name"
                                    placeholder="Enter post name"
                                    value={formData.name}
                                    onChange={handleInputChange}
                                    className="bg-gray-700 border-gray-600 text-white w-full"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium mb-1">Category</label>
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
                                    Create Post
                                </Button>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            <main className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
                <div className="px-4 py-6 sm:px-0">
                    <div className="mb-6">
                        <div className="relative max-w-md mx-auto">
                            <Input
                                type="text"
                                placeholder="Search posts..."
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
                            <span className="ml-2 text-white">Loading posts...</span>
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
                    ) : filteredPosts.length === 0 ? (
                        <div className="text-center py-20">
                            <p className="text-gray-400 mb-4">No posts found</p>
                            <Button
                                onClick={() => setIsOpen(true)}
                                className="bg-gradient-to-r from-pink-500 to-purple-500 hover:from-pink-600 hover:to-purple-600 text-white"
                            >
                                Create Your First Post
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
                                {filteredPosts.map((post) => (
                                    <motion.div
                                        key={post._id}
                                        layout
                                        initial={{ opacity: 0, scale: 0.8 }}
                                        animate={{ opacity: 1, scale: 1 }}
                                        exit={{ opacity: 0, scale: 0.8 }}
                                        transition={{ duration: 0.3 }}
                                        className={`bg-gradient-to-r ${getRandomGradient()} p-6 rounded-xl shadow-lg hover:shadow-xl transition-shadow duration-300`}
                                    >
                                        <div className="flex flex-col h-full">
                                            <div className="flex items-center justify-between mb-4">
                                                <div className="p-2 bg-white bg-opacity-20 rounded-lg">
                                                    <FileText className="w-6 h-6 text-white" />
                                                </div>
                                            </div>
                                            <h3 className="text-xl font-semibold text-white mb-2">{post.name}</h3>
                                            <p className="text-white text-opacity-80 mb-4">{post.category}</p>
                                            <div className="mt-auto">
                                                <Button
                                                    onClick={() => router.push(`/canvas-test/${post.postId}`)}
                                                    className="w-full bg-white bg-opacity-20 hover:bg-opacity-30 text-white transition-colors"
                                                >
                                                    Edit Post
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
        </div>
    );
}

