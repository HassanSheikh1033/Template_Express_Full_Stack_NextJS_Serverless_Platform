"use client";

import React from "react";
import { motion } from "framer-motion";
import { Formik, Form, Field, FieldProps } from "formik";
import * as Yup from "yup";
import { Palette, User, Mail, Lock, ArrowRight } from "lucide-react";
import Link from "next/link";
import { register } from "@/lib/actions/auth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "@/hooks/use-toast";
import { ToastAction } from "@/components/ui/toast";
import { useRouter } from "next/navigation";
import loginImage from "@/assets/login.jpg";
import Image from "next/image";

const SignupSchema = Yup.object().shape({
  username: Yup.string()
    .min(3, "Username must be at least 3 characters")
    .required("Username is required"),
  email: Yup.string().email("Invalid email").required("Email is required"),
  password: Yup.string()
    .min(8, "Password must be at least 8 characters")
    .required("Password is required"),
});

export default function Signup() {
  const router = useRouter();

  return (
    <div className="min-h-screen flex bg-gray-900">
      {/* Left side - Image */}
      <div className="hidden lg:flex lg:w-1/2 bg-gradient-to-br from-pink-500 to-purple-600 justify-center items-center">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
        >
          <Image
            src={loginImage}
            alt="Creative Design"
            className="max-w-md rounded-lg shadow-2xl"
          />
        </motion.div>
      </div>

      {/* Right side - Signup Form */}
      <div className="w-full lg:w-1/2 flex items-center justify-center px-8 py-12">
        <motion.div
          className="max-w-md w-full"
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.8 }}
        >
          <div className="flex items-center justify-center mb-8">
            <Palette className="w-10 h-10 text-pink-500 mr-2" />
            <h1 className="text-3xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-pink-500 to-purple-500">
              TemplateExpress
            </h1>
          </div>
          <h2 className="text-2xl font-semibold text-white mb-6 text-center">
            Create your account
          </h2>
          <Formik
            initialValues={{ username: "", email: "", password: "" }}
            validationSchema={SignupSchema}
            onSubmit={async (values, { setSubmitting, resetForm }) => {
              try {
                const response = await register(
                  values.email,
                  values.password,
                  values.username
                );

                if (response.success) {
                  console.log(response);
                  toast({
                    title: "Registration Successful",
                    description: "Redirecting to login...",
                    action: (
                      <ToastAction
                        altText="Go to login"
                        onClick={() => router.push("/login")}
                      >
                        Go now
                      </ToastAction>
                    ),
                  });
                  resetForm();
                  setTimeout(() => {
                    router.push("/login");
                  }, 2000); // Delay the redirect to show the toast
                } else {
                  toast({
                    title: "Error",
                    description: response.message,
                    variant: "destructive", // Optional: Show the error variant
                  });
                }
              } catch (error) {
                console.error("Registration Error:", error);
                toast({
                  title: "Unexpected Error",
                  description: "Please try again later.",
                  variant: "destructive", // Error toast variant
                });
              } finally {
                setSubmitting(false);
              }
            }}
          >
            {({ errors, touched, isSubmitting }) => (
              <Form className="space-y-6">
                <div>
                  <Label htmlFor="username" className="text-white">
                    Username
                  </Label>
                  <div className="mt-1 relative">
                    <Field name="username">
                      {({ field }: FieldProps) => (
                        <Input
                          {...field}
                          id="username"
                          type="text"
                          placeholder="Enter your username"
                          className="bg-gray-800 text-white border-gray-700 pl-10"
                        />
                      )}
                    </Field>
                    <User className="w-5 h-5 text-gray-400 absolute left-3 top-1/2 transform -translate-y-1/2" />
                  </div>
                  {errors.username && touched.username && (
                    <div className="text-red-500 mt-1 text-sm">
                      {errors.username}
                    </div>
                  )}
                </div>
                <div>
                  <Label htmlFor="email" className="text-white">
                    Email
                  </Label>
                  <div className="mt-1 relative">
                    <Field name="email">
                      {({ field }: FieldProps) => (
                        <Input
                          {...field}
                          id="email"
                          type="email"
                          placeholder="Enter your email"
                          className="bg-gray-800 text-white border-gray-700 pl-10"
                        />
                      )}
                    </Field>
                    <Mail className="w-5 h-5 text-gray-400 absolute left-3 top-1/2 transform -translate-y-1/2" />
                  </div>
                  {errors.email && touched.email && (
                    <div className="text-red-500 mt-1 text-sm">
                      {errors.email}
                    </div>
                  )}
                </div>
                <div>
                  <Label htmlFor="password" className="text-white">
                    Password
                  </Label>
                  <div className="mt-1 relative">
                    <Field name="password">
                      {({ field }: FieldProps) => (
                        <Input
                          {...field}
                          id="password"
                          type="password"
                          placeholder="Create a password"
                          className="bg-gray-800 text-white border-gray-700 pl-10"
                        />
                      )}
                    </Field>
                    <Lock className="w-5 h-5 text-gray-400 absolute left-3 top-1/2 transform -translate-y-1/2" />
                  </div>
                  {errors.password && touched.password && (
                    <div className="text-red-500 mt-1 text-sm">
                      {errors.password}
                    </div>
                  )}
                </div>
                <Button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full bg-gradient-to-r from-pink-500 to-purple-500 hover:from-pink-600 hover:to-purple-600 text-white"
                >
                  {isSubmitting ? "Signing up..." : "Sign up"}
                  <ArrowRight className="w-4 h-4 ml-2" />
                </Button>
              </Form>
            )}
          </Formik>
          <p className="mt-8 text-center text-sm text-gray-400">
            Already have an account?{" "}
            <Link
              href="/login"
              className="font-semibold text-pink-500 hover:text-pink-400"
            >
              Log in
            </Link>
          </p>
        </motion.div>
      </div>
    </div>
  );
}
