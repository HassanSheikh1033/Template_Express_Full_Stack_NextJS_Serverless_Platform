"use client";

import {
  Camera,
  Edit2,
  Loader2,
  Mail,
  MapPin,
  Phone,
  Save,
  User,
  X,
} from "lucide-react";
import Link from "next/link";
import React, { useEffect, useRef, useState } from "react";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { getUserById, updateUser } from "@/lib/actions/auth";
import { useParams, useRouter } from "next/navigation";
import { useUserAuth } from "@/context/UserAuthContext";
import { toast } from "@/hooks/use-toast";


export default function UserProfile() {
  const params = useParams();
  const userId = params.id as string;
  // console.log(userId)

  const { user, refreshProfile, setRefreshProfile } = useUserAuth();
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(true);
  const [isEditing, setIsEditing] = useState(false);
  const [userDetails, setUserDetails] = useState({
    userId: "",
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
    avatar: "/placeholder.svg",
  });
  const [tempDetails, setTempDetails] = useState({ ...userDetails });
  const fileInputRef = useRef<HTMLInputElement>(null);


  useEffect(() => {
    if (!user) {
      router.push('/landing-page');
    }
  }, [user]);
 
  
  useEffect(() => {
    const fetchUserDetails = async () => {
      try {
        const response = await getUserById(userId);
        if (response.success && response.user) {
          setUserDetails({
            userId: response.user.id,
            name: response.user.fullname,
            email: response.user.email,
            password: response.user.password || "",
            confirmPassword: response.user.password || "",
            avatar: response.user.avatar || "/placeholder.svg",
          });
        } else {
          console.error("Failed to fetch user details:", response.message);
        }
      } catch (error) {
        console.error("Error fetching user details:", error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchUserDetails();
  }, [userId]);

  useEffect(() => {
    setTempDetails({ ...userDetails });
  }, [userDetails]);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-900 flex items-center justify-center">
        <Loader2 className="w-8 h-8 text-pink-500 animate-spin" />
        <span className="ml-2 text-white">Loading...</span>
      </div>
    );
  }



  const handleEdit = () => {
    setIsEditing(true);
    setTempDetails({ ...userDetails });
  };

  const handleSave = async () => {
    if (tempDetails.password !== tempDetails.confirmPassword) {
      alert("Passwords do not match!");
      return;
    }

    const updatedData = {
      fullname: tempDetails.name,
      email: tempDetails.email,
      password: tempDetails.password || userDetails.password,
      avatar: tempDetails.avatar,
    };

    try {
      const response = await updateUser(userId, updatedData);

      if (response.success) {
        setUserDetails({ ...tempDetails });
        setIsEditing(false);
        localStorage.setItem('user', JSON.stringify(response.user));
        setRefreshProfile(!refreshProfile);
        toast({
          title: "Success",
          description: "Profile updated successfully",
        });
      } else {
        console.error("Profile update failed:", response.message);
        toast({
          title: "Error",
          description: "Profile update failed",
          variant: "destructive",
        });
      }
    } catch (error) {
      console.error("Error saving profile:", error);
      toast({
        title: "Error",
        description: "Profile update failed",
        variant: "destructive",
      });
    }
  };

  const handleCancel = () => {
    setIsEditing(false);
    setTempDetails({ ...userDetails });
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setTempDetails({ ...tempDetails, [e.target.name]: e.target.value });
  };

  const handleAvatarClick = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const formData = new FormData();
      formData.append("file", file);

      try {
        const response = await fetch("/api/upload", {
          method: "POST",
          body: formData,
        });

        const data = await response.json();
        if (data.success) {
          setTempDetails({ ...tempDetails, avatar: data.imageUrl });
        } else {
          console.error("Avatar upload failed:", data.error);
        }
      } catch (error) {
        console.error("Error uploading avatar:", error);
      }
    }
  };


  return (
    <div className="min-h-screen bg-gray-900 text-gray-100 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto">
        <header className="text-center mb-12">
          <h1 className="text-4xl font-bold text-pink-500">User Profile</h1>
          <Link
            href="/dashboard"
            className="text-gray-400 hover:text-pink-400 mt-2 inline-block"
          >
            Back to Dashboard
          </Link>
        </header>

        <Card className="bg-gray-800 border-gray-700 overflow-hidden">
          <div className="relative h-40 bg-gradient-to-r from-pink-500 to-purple-600">
            <div className="absolute -bottom-16 left-1/2 transform -translate-x-1/2">
              <div className="relative">
                <Avatar className="w-32 h-32 border-4 border-gray-800">
                  <AvatarImage 
                  src={tempDetails.avatar}
                  alt="User avatar" 
                  />
                  <AvatarFallback>{userDetails.name.split(" ")[0]}</AvatarFallback>
                </Avatar>
                <button
                  onClick={handleAvatarClick}
                  className={`absolute top-0 right-0 bg-pink-500 rounded-full p-2 shadow-lg hover:bg-pink-600 transition-colors ${!isEditing && 'cursor-not-allowed'}`}
                  disabled={!isEditing}
                >
                  <Camera className="w-4 h-4 text-white" />
                </button>
                <input
                  type="file"
                  ref={fileInputRef}
                  onChange={handleFileChange}
                  className="hidden"
                  accept="image/*"
                />
              </div>
            </div>
          </div>
          <CardHeader className="pt-20">
            <CardTitle className="text-2xl font-bold text-center text-gray-100">
              Personal Information
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <Label htmlFor="name" className="text-gray-300">
                  Name
                </Label>
                <div className="relative">
                  <User
                    className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400"
                    size={18}
                  />
                  <Input
                    id="name"
                    name="name"
                    value={isEditing ? tempDetails.name : userDetails.name}
                    onChange={handleChange}
                    disabled={!isEditing}
                    className="pl-10 bg-gray-700 border-gray-600 text-gray-100 focus:ring-pink-500 focus:border-pink-500"
                  />
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="email" className="text-gray-300">
                  Email
                </Label>
                <div className="relative">
                  <Mail
                    className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400"
                    size={18}
                  />
                  <Input
                    id="email"
                    name="email"
                    type="email"
                    value={isEditing ? tempDetails.email : userDetails.email}
                    onChange={handleChange}
                    disabled={!isEditing}
                    className="pl-10 bg-gray-700 border-gray-600 text-gray-100 focus:ring-pink-500 focus:border-pink-500"
                  />
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="password" className="text-gray-300">
                  Password
                </Label>
                <div className="relative">
                  <Phone
                    className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400"
                    size={18}
                  />
                  <Input
                    id="password"
                    name="password"
                    type="password"
                    value={isEditing ? tempDetails.password : "********"}
                    onChange={handleChange}
                    disabled={!isEditing}
                    className="pl-10 bg-gray-700 border-gray-600 text-gray-100 focus:ring-pink-500 focus:border-pink-500"
                  />
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="confirmPassword" className="text-gray-300">
                  Confirm Password
                </Label>
                <div className="relative">
                  <MapPin
                    className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400"
                    size={18}
                  />
                  <Input
                    id="confirmPassword"
                    name="confirmPassword"
                    type="password"
                    value={isEditing ? tempDetails.confirmPassword : "********"}
                    onChange={handleChange}
                    disabled={!isEditing}
                    className="pl-10 bg-gray-700 border-gray-600 text-gray-100 focus:ring-pink-500 focus:border-pink-500"
                  />
                </div>
              </div>
            </div>
          </CardContent>
          <CardFooter className="flex justify-end space-x-4">
            {!isEditing ? (
              <Button
                onClick={handleEdit}
                className="bg-pink-500 hover:bg-pink-600 text-white"
              >
                <Edit2 className="w-4 h-4 mr-2" />
                Edit Profile
              </Button>
            ) : (
              <>
                <Button
                  onClick={handleCancel}
                  variant="outline"
                  className="border-pink-500 text-pink-500 hover:bg-pink-500 hover:text-white"
                >
                  <X className="w-4 h-4 mr-2" />
                  Cancel
                </Button>
                <Button
                  onClick={handleSave}
                  className="bg-pink-500 hover:bg-pink-600 text-white"
                >
                  <Save className="w-4 h-4 mr-2" />
                  Save Changes
                </Button>
              </>
            )}
          </CardFooter>
        </Card>
      </div>
    </div>
  );
}
