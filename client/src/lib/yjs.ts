import * as Y from "yjs";
// IMPORTANT: y-websocket v1 uses this exact import path
import { WebsocketProvider } from "y-websocket";

export function createYDoc(roomId: string) {
  const doc = new Y.Doc();

  // Use environment variable for WebSocket URL, fallback to localhost for dev
  const wsUrl = import.meta.env.VITE_WS_URL || "ws://localhost:1234";

  const provider = new WebsocketProvider(
    wsUrl,                  // WebSocket server URL
    roomId,                 // room name goes here
    doc
  );

  return { doc, provider, awareness: provider.awareness };
}
