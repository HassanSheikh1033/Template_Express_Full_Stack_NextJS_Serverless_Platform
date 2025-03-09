"use client";

import React from "react";
import { motion } from "framer-motion";
import Link from "next/link";
import { Palette } from "lucide-react";
import { useUserAuth } from "@/context/UserAuthContext"; 
import NavLink from "./NavLink";

const MotionLink = motion.create(Link);

const Header = () => {
  const { user, logout } = useUserAuth(); 

  return (
    <header className="fixed top-0 left-0 right-0 z-50 bg-gray-900 bg-opacity-90 backdrop-blur-sm">
      <nav className="container mx-auto px-6 py-3">
        <div className="flex justify-between items-center">
          <MotionLink
            href="/"
            className="flex items-center space-x-2"
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
          >
            <Palette className="w-8 h-8 text-pink-500" />
            <span className="text-2xl font-bold text-white">TemplateExpress</span>
          </MotionLink>
          <div className="hidden md:flex space-x-6">
            <NavLink href="#features">Features</NavLink>
            <NavLink href="#services">Services</NavLink>
            <NavLink href="#testimonials">Testimonials</NavLink>
          </div>
          <div className="flex items-center space-x-4">
            {!user ? (
              <>
                <Link href="/login" className="text-white hover:text-pink-500">
                  Log in
                </Link>
                <Link
                  href="/signup"
                  className="bg-gradient-to-r from-pink-500 to-purple-500 hover:from-pink-600 hover:to-purple-600 text-white px-4 py-2 rounded-md"
                >
                  Sign up
                </Link>
              </>
            ) : (
              <>
                <Link
                  href={`/profile/${user.id}`}
                  className="text-white hover:text-pink-500"
                >
                  User Profile
                </Link>
                <Link
                  href={`/mydashboard/${user.id}`}
                  className="text-white hover:text-pink-500"
                >
                  My Canvases
                </Link>
                <button
                  onClick={logout}
                  className="text-white hover:text-pink-500"
                >
                  Log out
                </button>
              </>
            )}
          </div>
        </div>
      </nav>
    </header>
  );
};

export default Header;

