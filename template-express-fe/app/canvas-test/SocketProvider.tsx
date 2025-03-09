"use client";

import { useSocket } from "@/hooks/useSocket";
import { useEffect } from "react";

interface CanvasWithSocketProps {
  canvas: any;
  canvasId: string;
}

export default function SocketProvider({
  canvas,
  canvasId,
}: CanvasWithSocketProps) {
  const socket = useSocket(canvasId);

  useEffect(() => {
    if (socket) {
      console.log("Socket connected");
    }
  }, [socket]);

  return <div>{canvas}</div>;
}
