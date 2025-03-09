import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { Toaster } from "@/components/ui/toaster";
import { UserAuthProvider } from "@/context/UserAuthContext";


const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Template Express",
  description: "A designing tool for creating templates",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className={inter.className}>
        <UserAuthProvider>
          {children}
          <Toaster />
        </UserAuthProvider>
      </body>
    </html>
  );
}
