"use client";

import React, { useEffect } from "react";
import Header from "@/components/Header";
import Hero from "@/components/Hero";
import Features from "@/components/Features/Features";
import Services from "@/components/Services/Services";
import Testimonials from "@/components/Testimonials/Testimonials";
import Footer from "@/components/Footer";
import { useUserAuth } from "@/context/UserAuthContext";
import { useRouter } from "next/navigation";

export default function LandingPage() {
  const { user } = useUserAuth();
  const router = useRouter();

  useEffect(() => {
    if (user) {
      if (user.role === "admin") {
        router.push("/admin");
      } else {
        router.push("/dashboard");
      }
    }
  }, [user]);

  return (
    <div className="bg-gray-900 min-h-screen">
      <Header />
      <Hero />
      <Features />
      <Services />
      <Testimonials />
      <Footer />
    </div>
  );
}
