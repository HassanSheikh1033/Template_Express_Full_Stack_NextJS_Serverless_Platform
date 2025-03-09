import { useEffect, useRef } from "react";
import io, { Socket } from "socket.io-client";

export const useSocket = (canvasId: string) => {
  const socketRef = useRef<Socket | null>(null);

  useEffect(() => {
    socketRef.current = io(
      process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000"
    );

    socketRef.current.on("connect", () => {
      console.log("Socket Connected Successfully");
    });

    socketRef.current.on("connection-success", (data) => {
      console.log("Server acknowledged connection:", data.message);
    });

    socketRef.current.on("connect_error", (error) => {
      console.error("Socket connection error:", error);
    });

    if (canvasId) {
      socketRef.current.emit("join-canvas", canvasId);
    }

    return () => {
      if (socketRef.current) {
        socketRef.current.disconnect();
      }
    };
  }, [canvasId]);

  return socketRef.current;
};
