const http = require("http");
const WebSocket = require("ws");
const setupWSConnection = require("y-websocket/bin/utils").setupWSConnection;

const server = http.createServer();

const wss = new WebSocket.Server({ noServer: true }); // <-- noServer: true

server.on("upgrade", (req, socket, head) => {
  wss.handleUpgrade(req, socket, head, (ws) => {
    setupWSConnection(ws, req);
  });
});

server.listen(1234, () => {
  console.log("✔ Yjs WebSocket server running on port 1234");
});
