import { Server } from "socket.io";

//! Socket Events===================================================
export enum SocketEvents {
  MESSAGE = "message",
}

export enum SocketCommands {
  CREATE_SHAPE = "create-shape",
  DELETE_SHAPE = "delete-shape",
}

//! Socket Setup===================================================
const setupSocket = (server: any) => {
  const io = new Server(server, {
    cors: {
      origin: process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000",
      methods: ["GET", "POST"],
    },
  });

  io.on("connection", (socket) => {
    console.log("A user connected:", socket.id);
    socket.emit("connection-success", { message: "Connected successfully!" });

    socket.on("join-canvas", (canvasId) => {
      socket.join(canvasId);
      console.log(`User ${socket.id} joined canvas: ${canvasId}`);
    });

    //? Socket Handling for Real-time collaboration
    socket.on(SocketEvents.MESSAGE, ({ command, canvasId, shapeData }) => {
      console.log("shapeData, canvasId", shapeData, canvasId);
      switch (command) {
        case SocketCommands.CREATE_SHAPE:
          socket.to(canvasId).emit(SocketEvents.MESSAGE, {
            command: SocketCommands.CREATE_SHAPE,
            shapeData,
          });
          break;
        default:
          console.log("Invalid Command:", command);
      }
    });

    socket.on("disconnect", () => {
      console.log("User disconnected:", socket.id);
    });
  });

  return io;
};

export default setupSocket;
