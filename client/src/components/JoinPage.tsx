import { useState } from "react";

export default function JoinPage({ onJoin }: { onJoin: (roomId: string, name: string, role: "teacher" | "student") => void }) {
  const [meetingCode, setMeetingCode] = useState("");
  const [name, setName] = useState("");
  const [role, setRole] = useState<"teacher" | "student">("student");

  const handleJoin = () => {
    if (meetingCode.trim() && name.trim()) {
      onJoin(meetingCode.trim(), name.trim(), role);
    }
  };

  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        minHeight: "100vh",
        background: "linear-gradient(135deg, #0b1323 0%, #0f172a 40%, #111827 100%)",
        fontFamily: "system-ui, -apple-system, sans-serif",
        padding: "20px",
        position: "relative",
        overflow: "hidden",
      }}
    >
      {/* Animated background elements */}
      <div style={{
        position: "absolute",
        inset: 0,
        overflow: "hidden",
        pointerEvents: "none",
      }}>
        <div style={{
          position: "absolute",
          top: "-120px",
          left: "-120px",
          width: "360px",
          height: "360px",
          background: "radial-gradient(circle, rgba(59, 130, 246, 0.18) 0%, transparent 70%)",
          borderRadius: "50%",
          filter: "blur(50px)",
        }} />
        <div style={{
          position: "absolute",
          bottom: "-140px",
          right: "-140px",
          width: "440px",
          height: "440px",
          background: "radial-gradient(circle, rgba(139, 92, 246, 0.18) 0%, transparent 70%)",
          borderRadius: "50%",
          filter: "blur(70px)",
        }} />
      </div>

      <div
        style={{
          position: "relative",
          background: "rgba(255, 255, 255, 0.96)",
          borderRadius: "24px",
          boxShadow: "0 14px 40px rgba(0, 0, 0, 0.25)",
          backdropFilter: "blur(16px)",
          maxWidth: "520px",
          width: "100%",
          overflow: "hidden",
        }}
      >
        {/* Header with gradient */}
        <div style={{
          background: "linear-gradient(135deg, #3b82f6 0%, #8b5cf6 100%)",
          padding: "32px 40px",
          textAlign: "center",
        }}>
          <div style={{
            width: "64px",
            height: "64px",
            margin: "0 auto 16px",
            background: "rgba(255, 255, 255, 0.2)",
            borderRadius: "16px",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            backdropFilter: "blur(10px)",
          }}>
            <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2">
              <rect x="3" y="3" width="18" height="18" rx="2" />
              <path d="M9 3v18M15 3v18M3 9h18M3 15h18" />
            </svg>
          </div>
          <h1 style={{
            fontSize: "28px",
            fontWeight: 700,
            color: "white",
            marginBottom: "8px",
            letterSpacing: "-0.5px",
          }}>
            Join Whiteboard
          </h1>
          <p style={{
            color: "rgba(255, 255, 255, 0.9)",
            fontSize: "14px",
            fontWeight: 400,
          }}>
            Start collaborating in real-time
          </p>
        </div>

        {/* Form Section */}
        <div style={{ padding: "40px" }}>
          {/* Meeting Code */}
          <div style={{ marginBottom: "24px" }}>
            <label
              style={{
                display: "block",
                marginBottom: "8px",
                color: "#1f2937",
                fontWeight: 600,
                fontSize: "13px",
              }}
            >
              Meeting Code
            </label>
            <div style={{ position: "relative" }}>
              <input
                type="text"
                placeholder="Enter meeting code"
                value={meetingCode}
                onChange={(e) => setMeetingCode(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && meetingCode.trim() && name.trim()) {
                    handleJoin();
                  }
                }}
                style={{
                  width: "100%",
                  padding: "14px 16px",
                  border: "2px solid #e5e7eb",
                  borderRadius: "12px",
                  fontSize: "15px",
                  outline: "none",
                  transition: "all 0.2s",
                  boxSizing: "border-box",
                  background: "#fafafa",
                }}
                onFocus={(e) => {
                  e.target.style.borderColor = "#3b82f6";
                  e.target.style.background = "white";
                }}
                onBlur={(e) => {
                  e.target.style.borderColor = "#e5e7eb";
                  e.target.style.background = "#fafafa";
                }}
              />
            </div>
          </div>

          {/* Your Name */}
          <div style={{ marginBottom: "24px" }}>
            <label
              style={{
                display: "block",
                marginBottom: "8px",
                color: "#1f2937",
                fontWeight: 600,
                fontSize: "13px",
              }}
            >
              Your Name
            </label>
            <input
              type="text"
              placeholder="Enter your name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && meetingCode.trim() && name.trim()) {
                  handleJoin();
                }
              }}
              style={{
                width: "100%",
                padding: "14px 16px",
                border: "2px solid #e5e7eb",
                borderRadius: "12px",
                fontSize: "15px",
                outline: "none",
                transition: "all 0.2s",
                boxSizing: "border-box",
                background: "#fafafa",
              }}
              onFocus={(e) => {
                e.target.style.borderColor = "#3b82f6";
                e.target.style.background = "white";
              }}
              onBlur={(e) => {
                e.target.style.borderColor = "#e5e7eb";
                e.target.style.background = "#fafafa";
              }}
            />
          </div>

          {/* Join As */}
          <div style={{ marginBottom: "32px" }}>
            <label
              style={{
                display: "block",
                marginBottom: "12px",
                color: "#1f2937",
                fontWeight: 600,
                fontSize: "13px",
              }}
            >
              Join As
            </label>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px" }}>
              <button
                onClick={() => setRole("teacher")}
                style={{
                  padding: "16px",
                  border: "2px solid transparent",
                  borderRadius: "12px",
                  background: role === "teacher" 
                    ? "linear-gradient(135deg, #3b82f6 0%, #2563eb 100%)" 
                    : "#fafafa",
                  cursor: "pointer",
                  fontSize: "14px",
                  fontWeight: 600,
                  color: role === "teacher" ? "white" : "#6b7280",
                  transition: "all 0.2s",
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  gap: "8px",
                }}
                onMouseEnter={(e) => {
                  if (role !== "teacher") {
                    e.currentTarget.style.background = "#f3f4f6";
                    e.currentTarget.style.borderColor = "#3b82f6";
                  }
                }}
                onMouseLeave={(e) => {
                  if (role !== "teacher") {
                    e.currentTarget.style.background = "#fafafa";
                    e.currentTarget.style.borderColor = "transparent";
                  }
                }}
              >
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
                  <circle cx="9" cy="7" r="4" />
                  <path d="M23 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75" />
                </svg>
                Teacher
              </button>
              <button
                onClick={() => setRole("student")}
                style={{
                  padding: "16px",
                  border: "2px solid transparent",
                  borderRadius: "12px",
                  background: role === "student" 
                    ? "linear-gradient(135deg, #3b82f6 0%, #2563eb 100%)" 
                    : "#fafafa",
                  cursor: "pointer",
                  fontSize: "14px",
                  fontWeight: 600,
                  color: role === "student" ? "white" : "#6b7280",
                  transition: "all 0.2s",
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  gap: "8px",
                }}
                onMouseEnter={(e) => {
                  if (role !== "student") {
                    e.currentTarget.style.background = "#f3f4f6";
                    e.currentTarget.style.borderColor = "#3b82f6";
                  }
                }}
                onMouseLeave={(e) => {
                  if (role !== "student") {
                    e.currentTarget.style.background = "#fafafa";
                    e.currentTarget.style.borderColor = "transparent";
                  }
                }}
              >
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                  <circle cx="12" cy="7" r="4" />
                </svg>
                Student
              </button>
            </div>
          </div>

          {/* Join Button */}
          <button
            onClick={handleJoin}
            disabled={!meetingCode.trim() || !name.trim()}
            style={{
              width: "100%",
              padding: "16px",
              background: meetingCode.trim() && name.trim() 
                ? "linear-gradient(135deg, #3b82f6 0%, #8b5cf6 100%)"
                : "#e5e7eb",
              color: "white",
              border: "none",
              borderRadius: "12px",
              fontSize: "15px",
              fontWeight: 600,
              cursor: meetingCode.trim() && name.trim() ? "pointer" : "not-allowed",
              transition: "all 0.2s",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: "8px",
              boxShadow: meetingCode.trim() && name.trim() 
                ? "0 4px 12px rgba(59, 130, 246, 0.3)"
                : "none",
            }}
            onMouseEnter={(e) => {
              if (meetingCode.trim() && name.trim()) {
                e.currentTarget.style.transform = "translateY(-2px)";
                e.currentTarget.style.boxShadow = "0 6px 20px rgba(59, 130, 246, 0.4)";
              }
            }}
            onMouseLeave={(e) => {
              if (meetingCode.trim() && name.trim()) {
                e.currentTarget.style.transform = "translateY(0)";
                e.currentTarget.style.boxShadow = "0 4px 12px rgba(59, 130, 246, 0.3)";
              }
            }}
          >
            <span>Join Class</span>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
              <path d="M5 12h14M12 5l7 7-7 7" />
            </svg>
          </button>

          {/* Feature Tags */}
          <div style={{
            marginTop: "24px",
            display: "flex",
            gap: "8px",
            flexWrap: "wrap",
            justifyContent: "center",
          }}>
            {["AI Powered", "Real-time Sync", "Secure"].map((tag) => (
              <span
                key={tag}
                style={{
                  padding: "6px 12px",
                  background: "linear-gradient(135deg, rgba(59, 130, 246, 0.1) 0%, rgba(139, 92, 246, 0.1) 100%)",
                  color: "#3b82f6",
                  borderRadius: "8px",
                  fontSize: "11px",
                  fontWeight: 600,
                  border: "1px solid rgba(59, 130, 246, 0.2)",
                }}
              >
                {tag}
              </span>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
