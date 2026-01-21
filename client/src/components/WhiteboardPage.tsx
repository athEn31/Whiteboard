import { useState, useRef } from "react";
import Canvas, { type CanvasRef } from "./Canvas";
import Toolbar, { type Tool } from "./Toolbar";

type Message = {
  id: string;
  sender: string;
  text: string;
  time: string;
  color: string;
};

// Removed unused Participant type

type SessionInfo = {
  subject?: string;
  teacherName?: string;
  topic?: string;
  date?: string; // e.g., 2025-11-29
  time?: string; // e.g., 10:30 AM
};

export default function WhiteboardPage({
  roomId,
  userName,
  sessionInfo,
}: {
  roomId: string;
  userName: string;
  sessionInfo?: SessionInfo;
}) {
  const [tool, setTool] = useState<Tool>("selector");
  const [strokeColor, setStrokeColor] = useState("#000000");
  const [strokeWidth, setStrokeWidth] = useState(2);
  const [selectedShape, setSelectedShape] = useState<string>("circle");
  const [fontSize, setFontSize] = useState(16);
  const [fontFamily, setFontFamily] = useState("Arial");
  const [fontStyle, setFontStyle] = useState("");
  const [textDecoration, setTextDecoration] = useState("");
  const [chatOpen, setChatOpen] = useState(false);
  const [infoOpen, setInfoOpen] = useState(false);
  const canvasRef = useRef<CanvasRef>(null);

  const handleClear = () => {
    if (window.confirm('Are you sure you want to clear the entire canvas? This cannot be undone.')) {
      canvasRef.current?.clearCanvas();
    }
  };
  const [message, setMessage] = useState("");
  const [messages, setMessages] = useState<Message[]>([
    { id: "1", sender: "Alice", text: "Great explanation! Can you draw that again?", time: "10:23 AM", color: "#3b82f6" },
    { id: "2", sender: "Bob", text: "I have a question about the last step", time: "10:24 AM", color: "#10b981" },
    { id: "3", sender: "Carol", text: "This is really helpful, thank you!", time: "10:25 AM", color: "#a855f7" },
    { id: "4", sender: "David", text: "Could you zoom in a bit?", time: "10:26 AM", color: "#f97316" },
    { id: "5", sender: "Alice", text: "Perfect! That makes sense now", time: "10:27 AM", color: "#3b82f6" },
  ]);

  // Removed unused participants and timer state

  const handleSendMessage = () => {
    if (message.trim()) {
      const newMessage: Message = {
        id: Date.now().toString(),
        sender: userName,
        text: message.trim(),
        time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
        color: "#3b82f6",
      };
      setMessages([...messages, newMessage]);
      setMessage("");
    }
  };

  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        width: "100vw",
        height: "100vh",
        background: "#f9fafb",
        fontFamily: "system-ui, -apple-system, sans-serif",
      }}
    >
      {/* Header - Minimal */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          padding: "6px 12px",
          background: "white",
          borderBottom: "1px solid #e5e7eb",
          height: "40px",
        }}
      >
        {/* Left: Home Icon + Session ID */}
        <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
        <button
          style={{
            width: "40px",
            height: "40px",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            background: "#1f2937",
            border: "none",
            borderRadius: "8px",
            cursor: "pointer",
            transition: "all 0.2s",
            color: "white",
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.background = "#f3f4f6";
            e.currentTarget.style.color = "#1f2937";
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.background = "#1f2937";
            e.currentTarget.style.color = "white";
          }}
        >
          <svg style={{ flexShrink: 0 }} width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
            <polyline points="9 22 9 12 15 12 15 22" />
          </svg>
        </button>
        <div style={{ display: "flex", alignItems: "center", gap: "6px", color: "#374151" }}>
          <span style={{ fontSize: "12px", color: "#6b7280" }}>Session ID:</span>
          <span style={{ fontSize: "13px", fontWeight: 600 }}>{roomId}</span>
        </div>
        </div>

        {/* Right: User Icons + Info */}
        <div style={{ display: "flex", alignItems: "center", gap: "8px", position: "relative" }}>
          {/* Video Call Icon */}
          <button
            style={{
              width: "40px",
              height: "40px",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              background: "transparent",
              border: "none",
              borderRadius: "8px",
              cursor: "pointer",
              transition: "all 0.2s",
              color: "#6b7280",
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.background = "#f3f4f6";
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.background = "transparent";
            }}
          >
            <svg style={{ flexShrink: 0 }} width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <polygon points="23 7 16 12 23 17 23 7" />
              <rect x="1" y="5" width="15" height="14" rx="2" ry="2" />
            </svg>
          </button>

          {/* Phone Call Icon */}
          <button
            style={{
              width: "40px",
              height: "40px",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              background: "transparent",
              border: "none",
              borderRadius: "8px",
              cursor: "pointer",
              transition: "all 0.2s",
              color: "#6b7280",
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.background = "#f3f4f6";
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.background = "transparent";
            }}
          >
            <svg style={{ flexShrink: 0 }} width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" />
            </svg>
          </button>

          {/* User Icon 1 */}
          <button
            style={{
              width: "40px",
              height: "40px",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              background: "transparent",
              border: "none",
              borderRadius: "8px",
              cursor: "pointer",
              transition: "all 0.2s",
              color: "#ec4899",
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.background = "#fce7f3";
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.background = "transparent";
            }}
          >
            <svg style={{ flexShrink: 0 }} width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
              <circle cx="12" cy="7" r="4" />
            </svg>
          </button>

          {/* User Icon 2 */}
          <button
            style={{
              width: "40px",
              height: "40px",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              background: "transparent",
              border: "none",
              borderRadius: "8px",
              cursor: "pointer",
              transition: "all 0.2s",
              color: "#3b82f6",
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.background = "#dbeafe";
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.background = "transparent";
            }}
          >
            <svg style={{ flexShrink: 0 }} width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
              <circle cx="12" cy="7" r="4" />
            </svg>
          </button>
          {/* Info Icon */}
          <button
            style={{
              width: "40px",
              height: "40px",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              background: "transparent",
              border: "none",
              borderRadius: "8px",
              cursor: "pointer",
              transition: "all 0.2s",
              color: "#6b7280",
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.background = "#f3f4f6";
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.background = "transparent";
            }}
            onClick={() => setInfoOpen((v) => !v)}
            title="Session info"
            aria-expanded={infoOpen}
          >
            <svg style={{ flexShrink: 0 }} width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="12" cy="12" r="10" />
              <line x1="12" y1="16" x2="12" y2="12" />
              <line x1="12" y1="8" x2="12" y2="8" />
            </svg>
          </button>
          {infoOpen && (
            <div
              style={{
                position: "absolute",
                top: "48px",
                right: 0,
                width: "280px",
                background: "white",
                border: "1px solid #e5e7eb",
                borderRadius: "12px",
                boxShadow: "0 8px 24px rgba(0,0,0,0.12)",
                padding: "12px",
                display: "grid",
                gridTemplateColumns: "100px 1fr",
                gap: "8px 12px",
                zIndex: 1000,
              }}
              role="dialog"
              aria-label="Session details"
            >
              <div style={{ color: "#6b7280", fontSize: "12px" }}>Subject</div>
              <div style={{ color: "#111827", fontSize: "13px", fontWeight: 600 }}>{sessionInfo?.subject ?? "—"}</div>

              <div style={{ color: "#6b7280", fontSize: "12px" }}>Teacher</div>
              <div style={{ color: "#111827", fontSize: "13px" }}>{sessionInfo?.teacherName ?? "—"}</div>

              <div style={{ color: "#6b7280", fontSize: "12px" }}>Topic</div>
              <div style={{ color: "#111827", fontSize: "13px" }}>{sessionInfo?.topic ?? "—"}</div>

              <div style={{ color: "#6b7280", fontSize: "12px" }}>Date</div>
              <div style={{ color: "#111827", fontSize: "13px" }}>{sessionInfo?.date ?? "—"}</div>

              <div style={{ color: "#6b7280", fontSize: "12px" }}>Time</div>
              <div style={{ color: "#111827", fontSize: "13px" }}>{sessionInfo?.time ?? "—"}</div>

              <div style={{ color: "#6b7280", fontSize: "12px" }}>Session ID</div>
              <div style={{ color: "#111827", fontSize: "13px" }}>{roomId}</div>

              <div style={{ color: "#6b7280", fontSize: "12px" }}>Student</div>
              <div style={{ color: "#111827", fontSize: "13px" }}>{userName}</div>
            </div>
          )}
        </div>
      </div>

      {/* Main Content Area */}
      <div style={{ display: "flex", flex: 1, overflow: "hidden" }}>
        {/* Canvas Area */}
        <div style={{ flex: 1, display: "flex", flexDirection: "column", background: "white", position: "relative" }}>
          <Canvas
            ref={canvasRef}
            roomId={roomId}
            tool={tool}
            setTool={setTool}
            selectedShape={selectedShape}
            strokeColor={strokeColor}
            strokeWidth={strokeWidth}
            fontSize={fontSize}
            fontFamily={fontFamily}
            fontStyle={fontStyle}
            textDecoration={textDecoration}
            isChatOpen={chatOpen}
          />
          <Toolbar
            tool={tool}
            setTool={setTool}
            strokeColor={strokeColor}
            setStrokeColor={setStrokeColor}
            strokeWidth={strokeWidth}
            setStrokeWidth={setStrokeWidth}
            selectedShape={selectedShape}
            setSelectedShape={setSelectedShape}
            onClear={handleClear}
            fontSize={fontSize}
            setFontSize={setFontSize}
            fontFamily={fontFamily}
            setFontFamily={setFontFamily}
            fontStyle={fontStyle}
            setFontStyle={setFontStyle}
            textDecoration={textDecoration}
            setTextDecoration={setTextDecoration}
          />
          {/* MediaToolbar removed per request */}
        </div>

        {/* Chat Sidebar - Modern Minimal Design */}
        {chatOpen && (
          <div
            style={{
              width: "280px",
              display: "flex",
              flexDirection: "column",
              background: "#fafafa",
              borderLeft: "1px solid #e5e7eb",
              position: "relative",
            }}
          >
            {/* Collapse Button - Attached to left edge of chat panel */}
            <button
              onClick={() => setChatOpen(false)}
              title="Collapse chat"
              style={{
                position: "absolute",
                left: "-16px",
                top: "12px",
                width: "32px",
                height: "32px",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                background: "white",
                border: "1px solid #e5e7eb",
                borderRadius: "8px",
                cursor: "pointer",
                transition: "all 0.2s",
                color: "#6b7280",
                boxShadow: "0 2px 8px rgba(0,0,0,0.08)",
                zIndex: 10,
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.background = "#f3f4f6";
                e.currentTarget.style.color = "#1f2937";
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.background = "white";
                e.currentTarget.style.color = "#6b7280";
              }}
            >
              <svg style={{ flexShrink: 0 }} width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <polyline points="15 18 9 12 15 6" />
              </svg>
            </button>

            {/* Messages - Compact Bubbles */}
            <div
              style={{
                flex: 1,
                overflowY: "auto",
                padding: "12px",
                display: "flex",
                flexDirection: "column",
                gap: "8px",
              }}
            >
              {messages.map((msg) => (
                <div 
                  key={msg.id} 
                  style={{ 
                    display: "flex", 
                    flexDirection: "column", 
                    gap: "2px",
                  }}
                >
                  <div style={{ display: "flex", alignItems: "center", gap: "6px", paddingLeft: "4px" }}>
                    <div
                      style={{
                        width: "6px",
                        height: "6px",
                        borderRadius: "50%",
                        background: msg.color,
                        flexShrink: 0,
                      }}
                    />
                    <span style={{ fontSize: "11px", fontWeight: 600, color: "#374151" }}>{msg.sender}</span>
                    <span style={{ fontSize: "10px", color: "#9ca3af", marginLeft: "auto" }}>{msg.time}</span>
                  </div>
                  <div 
                    style={{ 
                      fontSize: "13px", 
                      color: "#1f2937", 
                      lineHeight: 1.4,
                      background: "white",
                      padding: "8px 12px",
                      borderRadius: "8px",
                      boxShadow: "0 1px 2px rgba(0, 0, 0, 0.05)",
                    }}
                  >
                    {msg.text}
                  </div>
                </div>
              ))}
            </div>

            {/* Message Input - Compact */}
            <div
              style={{
                padding: "12px",
                background: "white",
                borderTop: "1px solid #e5e7eb",
              }}
            >
              <div style={{ display: "flex", gap: "6px", alignItems: "flex-end" }}>
                <textarea
                  placeholder="Type a message..."
                  value={message}
                  onChange={(e) => {
                    setMessage(e.target.value);
                    // Auto-grow height
                    const el = e.currentTarget;
                    el.style.height = "auto";
                    el.style.height = `${Math.min(el.scrollHeight, 120)}px`; // cap at 120px
                  }}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" && !e.shiftKey) {
                      e.preventDefault();
                      handleSendMessage();
                    }
                  }}
                  rows={1}
                  style={{
                    flex: 1,
                    resize: "none",
                    padding: "8px 12px",
                    border: "1px solid #e5e7eb",
                    borderRadius: "12px",
                    fontSize: "13px",
                    outline: "none",
                    transition: "all 0.2s",
                    background: "#fafafa",
                    maxHeight: "120px",
                    lineHeight: "1.4",
                  }}
                  onFocus={(e) => {
                    e.currentTarget.style.borderColor = "#3b82f6";
                    e.currentTarget.style.background = "white";
                  }}
                  onBlur={(e) => {
                    e.currentTarget.style.borderColor = "#e5e7eb";
                    e.currentTarget.style.background = "#fafafa";
                  }}
                />
                <button
                  type="button"
                  aria-label="Send message"
                  title="Send"
                  onClick={handleSendMessage}
                  disabled={!message.trim()}
                  style={{
                    width: "40px",
                    height: "40px",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    background: message.trim() ? "#1f2937" : "#f3f4f6",
                    border: "none",
                    borderRadius: "8px",
                    cursor: message.trim() ? "pointer" : "not-allowed",
                    transition: "all 0.2s",
                    flexShrink: 0,
                    color: message.trim() ? "white" : "#9ca3af",
                  }}
                  onMouseEnter={(e) => {
                    if (message.trim()) {
                      e.currentTarget.style.background = "#374151";
                    }
                  }}
                  onMouseLeave={(e) => {
                    if (message.trim()) {
                      e.currentTarget.style.background = "#1f2937";
                    } else {
                      e.currentTarget.style.background = "#f3f4f6";
                    }
                  }}
                >
                  <svg style={{ flexShrink: 0 }} width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <line x1="22" y1="2" x2="11" y2="13" />
                    <polygon points="22 2 15 22 11 13 2 9 22 2" />
                  </svg>
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Chat Toggle Button (when closed) */}
        {!chatOpen && (
          <button
            onClick={() => setChatOpen(true)}
            style={{
              position: "fixed",
              right: "24px",
              bottom: "24px",
              width: "40px",
              height: "40px",
              borderRadius: "8px",
              background: "transparent",
              border: "none",
              cursor: "pointer",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              transition: "all 0.2s",
              color: "#6b7280",
              boxShadow: "0 4px 12px rgba(0, 0, 0, 0.08)",
              backdropFilter: "blur(4px)",
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.background = "#f3f4f6";
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.background = "transparent";
            }}
          >
            <svg style={{ flexShrink: 0 }} width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
            </svg>
          </button>
        )}
      </div>
    </div>
  );
}
