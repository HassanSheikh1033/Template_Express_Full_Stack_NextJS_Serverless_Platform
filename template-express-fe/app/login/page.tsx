"use client";

import React from "react";
import { motion } from "framer-motion";
import { Formik, Form, Field, FieldProps } from "formik";
import * as Yup from "yup";
import { Palette, Mail, Lock, ArrowRight } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { login } from "../../lib/actions/auth";
import { useRouter } from "next/navigation";
import { toast } from "@/hooks/use-toast";
import { ToastAction } from "@/components/ui/toast";
import { useUserAuth } from "@/context/UserAuthContext";
import loginImage from "@/assets/login.jpg";
import Image from "next/image";

const LoginSchema = Yup.object().shape({
  email: Yup.string().email("Invalid email").required("Email is required"),
  password: Yup.string().required("Password is required"),
});

export default function Login() {
  const router = useRouter();
  const { AuthLogin } = useUserAuth();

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

      {/* Right side - Login Form */}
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
            Welcome back
          </h2>
          <Formik
            initialValues={{ email: "", password: "" }}
            validationSchema={LoginSchema}
            onSubmit={async (values, { setSubmitting }) => {
              try {
                const response = await login(values.email, values.password);
                if (response.success) {
                  // Mapping user data from response
                  const user = {
                    id: response.user?.id || "default-id",
                    name: response.user?.fullname || "Unknown",
                    fullname: response.user?.fullname || "Unknown",
                    email: response.user?.email || "noemail@example.com",
                    avatar: response.user?.avatar || "",
                    role: response.user?.role || "user",
                  };

                  // Save user to context
                  AuthLogin(user);
                  console.log(response);

                  toast({
                    title: "Login Successful",
                    description: "Redirecting to home...",
                    action: (
                      <ToastAction
                        altText="Dismiss"
                        onClick={() => {
                          if (user.role === "admin") {
                            router.push("/admin");
                          } else {
                            router.push("/dashboard");
                          }
                        }}
                      >
                        Go Now
                      </ToastAction>
                    ),
                  });

                  setTimeout(() => {
                    if (user.role === "admin") {
                      router.push("/admin");
                    } else {
                      router.push("/dashboard");
                    }
                  }, 1000);
                } else {
                  toast({
                    title: "Login Failed",
                    description: response.message,
                    variant: "destructive",
                  });
                }
              } catch (error) {
                console.error("Login Error:", error);
                toast({
                  title: "Unexpected Error",
                  description: "Please try again later.",
                  variant: "destructive",
                });
              } finally {
                setSubmitting(false);
              }
            }}
          >
            {({ errors, touched, isSubmitting }) => (
              <Form className="space-y-6">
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
                    <div className="text-red-500 text-sm mt-1">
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
                          placeholder="Enter your password"
                          className="bg-gray-800 text-white border-gray-700 pl-10"
                        />
                      )}
                    </Field>
                    <Lock className="w-5 h-5 text-gray-400 absolute left-3 top-1/2 transform -translate-y-1/2" />
                  </div>
                  {errors.password && touched.password && (
                    <div className="text-red-500 text-sm mt-1">
                      {errors.password}
                    </div>
                  )}
                </div>

                <Button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full bg-gradient-to-r from-pink-500 to-purple-500 text-white py-2 rounded-lg hover:from-pink-600 hover:to-purple-600 transition-all duration-200"
                >
                  {isSubmitting ? "Logging in..." : "Login"}
                  <ArrowRight className="w-5 h-5 ml-2" />
                </Button>

                <p className="text-center text-gray-400 mt-4">
                  Don't have an account?{" "}
                  <Link
                    href="/signup"
                    className="text-pink-500 hover:text-pink-400"
                  >
                    Sign up
                  </Link>
                </p>
              </Form>
            )}
          </Formik>
        </motion.div>
      </div>
    </div>
  );
}
