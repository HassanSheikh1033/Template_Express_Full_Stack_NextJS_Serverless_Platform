import { initIO } from '@/lib/websocket';
import { Server } from 'socket.io';

export async function GET(req: Request) {
  if (!req.headers.get("upgrade")?.includes("websocket")) {
    return new Response("Expected WebSocket", { status: 426 });
  }

  const io = initIO(req.socket.server);
  
  return new Response(null, {
    status: 101,
    webSocket: io
  });
}

export const config = {
  api: {
    bodyParser: false,
  },
};