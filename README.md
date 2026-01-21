# Collaborative Whiteboard

A real-time collaborative whiteboard application built with React, Konva, and Yjs for seamless multi-user drawing and collaboration.

## Features

- **Real-time Collaboration**: Multiple users can draw simultaneously with Yjs WebSocket synchronization
- **Drawing Tools**: Pencil, pen with shape recognition, eraser, shapes, text, formulas (LaTeX)
- **Diagram Library**: Pre-built diagrams for Physics, Chemistry, Math, Biology, and Engineering
- **Chat System**: Built-in chat panel for team communication
- **Session Management**: Join rooms with session details display
- **Modern UI**: Clean, responsive interface with glassmorphism effects

## Tech Stack

- **Frontend**: React 19, TypeScript, Vite
- **Canvas**: Konva.js for high-performance drawing
- **Collaboration**: Yjs + y-websocket for CRDT-based real-time sync
- **Styling**: Inline styles with modern gradients and effects
- **Math Rendering**: KaTeX for formula display

## Project Structure

```
Whiteboard/
├── client/                 # Frontend React app
│   ├── src/
│   │   ├── components/    # React components
│   │   ├── lib/          # Utilities and converters
│   │   └── assets/       # Static assets
│   ├── public/
│   │   └── diagrams/     # Pre-built diagram library
│   └── package.json
├── y-server.cjs          # Yjs WebSocket server
├── package.json          # Root dependencies
└── vercel.json          # Vercel deployment config
```

## Getting Started

### Prerequisites

- Node.js 18+ 
- npm or yarn

### Installation

```bash
# Clone the repository
git clone <your-repo-url>
cd Whiteboard

# Install root dependencies
npm install

# Install client dependencies
cd client
npm install
```

### Running Locally

```bash
# Terminal 1: Start WebSocket server
node y-server.cjs

# Terminal 2: Start frontend dev server
cd client
npm run dev
```

The app will be available at `http://localhost:5173`

## Deployment

See [VERCEL_DEPLOYMENT.md](./VERCEL_DEPLOYMENT.md) for detailed deployment instructions.

**Quick summary:**
1. Deploy WebSocket server to Render/Railway/Fly.io
2. Deploy frontend to Vercel
3. Set `VITE_WS_URL` environment variable in Vercel

## Environment Variables

Create `client/.env` file:

```bash
VITE_WS_URL=ws://localhost:1234  # Local development
# or
VITE_WS_URL=wss://your-ws-server.com  # Production
```

## Usage

1. **Join a Session**: Enter meeting code and your name
2. **Select Tools**: Use toolbar to choose drawing tools
3. **Draw**: Click and drag on canvas
4. **Collaborate**: Share meeting code with others to collaborate in real-time
5. **Insert Diagrams**: Click diagram tool to browse and insert pre-built diagrams
6. **Add Formulas**: Use formula tool to add LaTeX equations

## Adding Custom Diagrams

1. Create an Excalidraw diagram (.excalidraw file)
2. Add to `client/public/diagrams/<Category>/`
3. Update the category's `metadata.json`
4. See diagram library documentation for details

## Contributing

1. Fork the repository
2. Create a feature branch
3. Commit your changes
4. Push to the branch
5. Open a Pull Request

## License

MIT

## Acknowledgments

- [Konva.js](https://konvajs.org/) for canvas rendering
- [Yjs](https://yjs.dev/) for real-time collaboration
- [Excalidraw](https://excalidraw.com/) for diagram format inspiration
