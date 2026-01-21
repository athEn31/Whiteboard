# Whiteboard Vercel Deployment Guide

## Prerequisites
- Vercel account
- Separate WebSocket server for Yjs collaboration (Render, Railway, or similar)

## Deployment Steps

### 1. Deploy WebSocket Server First

The Yjs WebSocket server (`y-server.cjs`) needs to be hosted separately because Vercel doesn't support WebSocket connections for frontend projects.

**Recommended platforms:**
- **Render**: https://render.com
- **Railway**: https://railway.app
- **Fly.io**: https://fly.io

**To deploy on Render:**
1. Create a new Web Service
2. Connect your repository
3. Set root directory to `/` (or wherever `y-server.cjs` is)
4. Build command: `npm install`
5. Start command: `node y-server.cjs`
6. Note the WebSocket URL (e.g., `wss://your-app.onrender.com`)

**To deploy on Railway:**
1. Create a new project
2. Deploy from GitHub
3. Add a start command: `node y-server.cjs`
4. Note the WebSocket URL from the deployment

### 2. Configure Environment Variables

In Vercel project settings, add:
- `VITE_WS_URL` = Your WebSocket server URL (e.g., `wss://your-websocket-server.onrender.com`)

### 3. Deploy Frontend to Vercel

**Option A: CLI**
```bash
cd client
npm install -g vercel
vercel
```

**Option B: GitHub Integration**
1. Push code to GitHub
2. Import project in Vercel dashboard
3. Root directory: `client`
4. Build command: `npm run vercel-build` (already configured)
5. Output directory: `dist` (already configured in vercel.json)
6. Add environment variable `VITE_WS_URL`

### 4. Update WebSocket Server for CORS

Update `y-server.cjs` to allow your Vercel domain:

```javascript
const http = require("http");
const WebSocket = require("ws");
const setupWSConnection = require("y-websocket/bin/utils").setupWSConnection;

const server = http.createServer((req, res) => {
  // Add CORS headers
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  
  if (req.method === 'OPTIONS') {
    res.writeHead(200);
    res.end();
    return;
  }
  
  res.writeHead(200);
  res.end('Yjs WebSocket Server');
});

const wss = new WebSocket.Server({ noServer: true });

server.on("upgrade", (req, socket, head) => {
  wss.handleUpgrade(req, socket, head, (ws) => {
    setupWSConnection(ws, req);
  });
});

const PORT = process.env.PORT || 1234;
server.listen(PORT, () => {
  console.log(\`✔ Yjs WebSocket server running on port \${PORT}\`);
});
```

### 5. Test Your Deployment

1. Open your Vercel URL
2. Create/join a room
3. Open the same room in another browser/tab
4. Verify real-time collaboration works

## Troubleshooting

**WebSocket connection fails:**
- Ensure `VITE_WS_URL` uses `wss://` (not `ws://`) for production
- Check WebSocket server is running and accessible
- Verify firewall/security groups allow WebSocket connections

**Build fails:**
- Check TypeScript errors: `npm run build` locally
- Ensure all dependencies are in `package.json`
- Check Vercel build logs for specific errors

**Blank page:**
- Check browser console for errors
- Verify `vercel.json` routing is correct
- Ensure environment variables are set

## Architecture

```
┌─────────────────┐
│  Vercel (SPA)   │  ← Static frontend hosting
│  React + Vite   │
└────────┬────────┘
         │
         │ WebSocket (Yjs)
         │
┌────────▼────────┐
│  Render/Railway │  ← WebSocket server
│   y-server.cjs  │
└─────────────────┘
```

## Local Development

```bash
# Terminal 1: Start WebSocket server
node y-server.cjs

# Terminal 2: Start frontend
cd client
npm run dev
```

## Cost Considerations

- Vercel: Free tier (100GB bandwidth/month)
- Render/Railway: Free tier available (may sleep after inactivity)
- For production: Consider paid hosting for WebSocket server uptime
