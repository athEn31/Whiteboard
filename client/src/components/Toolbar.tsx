import { useState, useRef, useEffect } from "react";

export type Tool = "selector" | "pencil" | "pen" | "shapes" | "eraser" | "sticky" | "text" | "formula" | "diagram" | "more";

// Draggable Media Controls Toolbar (Yellow highlighted - Floating)
export function MediaToolbar() {
  const [position, setPosition] = useState({ x: 20, y: 20 });
  const [isDragging, setIsDragging] = useState(false);
  const dragOffset = useRef({ x: 0, y: 0 });

  const handleMouseDown = (e: React.MouseEvent) => {
    if ((e.target as HTMLElement).tagName !== "BUTTON") {
      setIsDragging(true);
      const rect = e.currentTarget.getBoundingClientRect();
      dragOffset.current = {
        x: e.clientX - rect.left,
        y: e.clientY - rect.top,
      };
    }
  };

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      if (isDragging) {
        setPosition({
          x: e.clientX - dragOffset.current.x,
          y: e.clientY - dragOffset.current.y,
        });
      }
    };

    const handleMouseUp = () => {
      setIsDragging(false);
    };

    if (isDragging) {
      window.addEventListener("mousemove", handleMouseMove);
      window.addEventListener("mouseup", handleMouseUp);
    }

    return () => {
      window.removeEventListener("mousemove", handleMouseMove);
      window.removeEventListener("mouseup", handleMouseUp);
    };
  }, [isDragging]);

  return (
    <div
      onMouseDown={handleMouseDown}
      style={{
        position: "fixed",
        left: `${position.x}px`,
        top: `${position.y}px`,
        display: "flex",
        gap: "4px",
        padding: "6px",
        borderRadius: "16px",
        background: "rgba(249, 250, 251, 0.95)",
        backdropFilter: "blur(8px)",
        boxShadow: "0 4px 12px rgba(0, 0, 0, 0.15)",
        cursor: isDragging ? "grabbing" : "grab",
        zIndex: 1000,
        border: "1px solid rgba(229, 231, 235, 0.8)",
      }}
    >
      <button
        style={{
          width: "40px",
          height: "40px",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "#1f2937",
          border: "none",
          borderRadius: "50%",
          cursor: "pointer",
        }}
        title="Microphone"
      >
        <svg style={{ flexShrink: 0 }} width="24" height="24" viewBox="0 0 50 50" fill="none" stroke="white" strokeWidth="2">
          <path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z" />
          <path d="M19 10v2a7 7 0 0 1-14 0v-2M12 19v4M8 23h8" />
        </svg>
      </button>
      <button
        style={{
          width: "40px",
          height: "40px",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "#1f2937",
          border: "none",
          borderRadius: "50%",
          cursor: "pointer",
        }}
        title="Video"
      >
        <svg style={{ flexShrink: 0 }} width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2">
          <path d="M23 7l-7 5 7 5V7z" />
          <rect x="1" y="5" width="15" height="14" rx="2" ry="2" />
        </svg>
      </button>
      <button
        style={{
          width: "40px",
          height: "40px",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "white",
          border: "none",
          borderRadius: "8px",
          cursor: "pointer",
        }}
        title="Screen Share"
      >
        <svg style={{ flexShrink: 0 }} width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <rect x="2" y="3" width="20" height="14" rx="2" ry="2" />
          <line x1="8" y1="21" x2="16" y2="21" />
          <line x1="12" y1="17" x2="12" y2="21" />
        </svg>
      </button>
      <button
        style={{
          width: "40px",
          height: "40px",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "white",
          border: "none",
          borderRadius: "8px",
          cursor: "pointer",
        }}
        title="Settings"
      >
        <svg style={{ flexShrink: 0 }} width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <circle cx="12" cy="12" r="3" />
          <path d="M12 1v6m0 6v6m8.66-12l-5.2 3M8.54 14l-5.2 3m13.32 0l-5.2-3M8.54 10l-5.2-3" />
        </svg>
      </button>
    </div>
  );
}

// Fixed Bottom Drawing Tools Toolbar (Green highlighted)
export default function Toolbar({
  tool,
  setTool,
  strokeColor,
  setStrokeColor,
  strokeWidth,
  setStrokeWidth,
  selectedShape,
  setSelectedShape,
  onClear,
  fontSize = 16,
  setFontSize,
  fontFamily = "Arial",
  setFontFamily,
  fontStyle = "",
  setFontStyle,
  textDecoration = "",
  setTextDecoration,
}: {
  tool: Tool;
  setTool: (t: Tool) => void;
  strokeColor: string;
  setStrokeColor: (c: string) => void;
  strokeWidth: number;
  setStrokeWidth: (w: number) => void;
  selectedShape: string;
  setSelectedShape: (s: string) => void;
  onClear?: () => void;
  fontSize?: number;
  setFontSize?: (size: number) => void;
  fontFamily?: string;
  setFontFamily?: (family: string) => void;
  fontStyle?: string;
  setFontStyle?: (style: string) => void;
  textDecoration?: string;
  setTextDecoration?: (decoration: string) => void;
}) {
  const iconButtonStyle = (isActive: boolean) => ({
    width: "40px",
    height: "40px",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    background: isActive ? "#1f2937" : "transparent",
    border: "none",
    borderRadius: "8px",
    cursor: "pointer",
    transition: "all 0.2s",
    color: isActive ? "white" : "#6b7280",
    flexShrink: 0,
    minWidth: "40px",
  });

  const ToolButton = ({
    currentTool,
    icon,
    label
  }: {
    currentTool: Tool;
    icon: React.ReactElement;
    label: string;
  }) => (
    <button
      onClick={() => setTool(currentTool)}
      style={iconButtonStyle(tool === currentTool)}
      title={label}
      onMouseEnter={(e) => {
        if (tool !== currentTool) {
          e.currentTarget.style.background = "#f3f4f6";
        }
      }}
      onMouseLeave={(e) => {
        if (tool !== currentTool) {
          e.currentTarget.style.background = "transparent";
        }
      }}
    >
      {icon}
    </button>
  );

  const colors = ["#000000", "#ef4444", "#f97316", "#f59e0b", "#84cc16", "#10b981", "#06b6d4", "#3b82f6", "#8b5cf6", "#ec4899"];
  const widths = [1, 2, 4, 6, 8];

  const PencilOptionsTray = () => {
    if (tool !== "pencil") return null;

    return (
      <div
        style={{
          position: "fixed",
          bottom: "90px",
          left: "50%",
          transform: "translateX(-50%)",
          display: "flex",
          alignItems: "center",
          gap: "8px",
          padding: "6px 10px",
          borderRadius: "10px",
          background: "linear-gradient(135deg, rgba(255, 255, 255, 0.98) 0%, rgba(249, 250, 251, 0.98) 100%)",
          backdropFilter: "blur(12px)",
          boxShadow: "0 2px 12px rgba(0, 0, 0, 0.08), 0 1px 3px rgba(0, 0, 0, 0.06)",
          border: "1px solid rgba(229, 231, 235, 0.6)",
          zIndex: 99,
        }}
      >
        {/* Color Picker */}
        <div style={{ display: "flex", gap: "4px", alignItems: "center" }}>
          {colors.map((color) => (
            <button
              key={color}
              onClick={() => setStrokeColor(color)}
              style={{
                width: "24px",
                height: "24px",
                borderRadius: "50%",
                background: color,
                border: strokeColor === color ? "2.5px solid #3b82f6" : "1.5px solid rgba(229, 231, 235, 0.5)",
                cursor: "pointer",
                transition: "all 0.15s cubic-bezier(0.4, 0, 0.2, 1)",
                boxShadow: strokeColor === color ? "0 0 0 3px rgba(59, 130, 246, 0.15)" : "0 1px 2px rgba(0,0,0,0.05)",
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.transform = "scale(1.15)";
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.transform = "scale(1)";
              }}
            />
          ))}
        </div>

        {/* Divider */}
        <div style={{ width: "1px", height: "20px", background: "rgba(229, 231, 235, 0.5)" }} />

        {/* Stroke Width */}
        <div style={{ display: "flex", gap: "4px", alignItems: "center" }}>
          {widths.map((width) => (
            <button
              key={width}
              onClick={() => setStrokeWidth(width)}
              style={{
                width: "32px",
                height: "24px",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                borderRadius: "5px",
                background: strokeWidth === width ? "#1f2937" : "rgba(255, 255, 255, 0.8)",
                border: "1px solid rgba(229, 231, 235, 0.4)",
                cursor: "pointer",
                transition: "all 0.15s",
                fontSize: "10px",
                fontWeight: 600,
                color: strokeWidth === width ? "white" : "#9ca3af",
              }}
              onMouseEnter={(e) => {
                if (strokeWidth !== width) {
                  e.currentTarget.style.background = "rgba(243, 244, 246, 0.9)";
                  e.currentTarget.style.color = "#374151";
                }
              }}
              onMouseLeave={(e) => {
                if (strokeWidth !== width) {
                  e.currentTarget.style.background = "rgba(255, 255, 255, 0.8)";
                  e.currentTarget.style.color = "#9ca3af";
                }
              }}
            >
              {width}
            </button>
          ))}
        </div>
      </div>
    );
  };

  const PenOptionsTray = () => {
    if (tool !== "pen") return null;

    return (
      <div
        style={{
          position: "fixed",
          bottom: "90px",
          left: "50%",
          transform: "translateX(-50%)",
          display: "flex",
          alignItems: "center",
          gap: "8px",
          padding: "6px 10px",
          borderRadius: "10px",
          background: "linear-gradient(135deg, rgba(255, 255, 255, 0.98) 0%, rgba(249, 250, 251, 0.98) 100%)",
          backdropFilter: "blur(12px)",
          boxShadow: "0 2px 12px rgba(0, 0, 0, 0.08), 0 1px 3px rgba(0, 0, 0, 0.06)",
          border: "1px solid rgba(229, 231, 235, 0.6)",
          zIndex: 99,
        }}
      >
        {/* Color Picker */}
        <div style={{ display: "flex", gap: "4px", alignItems: "center" }}>
          {colors.map((color) => (
            <button
              key={color}
              onClick={() => setStrokeColor(color)}
              style={{
                width: "24px",
                height: "24px",
                borderRadius: "50%",
                background: color,
                border: strokeColor === color ? "2.5px solid #3b82f6" : "1.5px solid rgba(229, 231, 235, 0.5)",
                cursor: "pointer",
                transition: "all 0.15s cubic-bezier(0.4, 0, 0.2, 1)",
                boxShadow: strokeColor === color ? "0 0 0 3px rgba(59, 130, 246, 0.15)" : "0 1px 2px rgba(0,0,0,0.05)",
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.transform = "scale(1.15)";
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.transform = "scale(1)";
              }}
            />
          ))}
        </div>

        {/* Divider */}
        <div style={{ width: "1px", height: "20px", background: "rgba(229, 231, 235, 0.5)" }} />

        {/* Stroke Width */}
        <div style={{ display: "flex", gap: "4px", alignItems: "center" }}>
          {widths.map((width) => (
            <button
              key={width}
              onClick={() => setStrokeWidth(width)}
              style={{
                width: "32px",
                height: "24px",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                borderRadius: "5px",
                background: strokeWidth === width ? "#1f2937" : "rgba(255, 255, 255, 0.8)",
                border: "1px solid rgba(229, 231, 235, 0.4)",
                cursor: "pointer",
                transition: "all 0.15s",
                fontSize: "10px",
                fontWeight: 600,
                color: strokeWidth === width ? "white" : "#9ca3af",
              }}
              onMouseEnter={(e) => {
                if (strokeWidth !== width) {
                  e.currentTarget.style.background = "rgba(243, 244, 246, 0.9)";
                  e.currentTarget.style.color = "#374151";
                }
              }}
              onMouseLeave={(e) => {
                if (strokeWidth !== width) {
                  e.currentTarget.style.background = "rgba(255, 255, 255, 0.8)";
                  e.currentTarget.style.color = "#9ca3af";
                }
              }}
            >
              {width}
            </button>
          ))}
        </div>

        {/* Divider */}
        <div style={{ width: "1px", height: "20px", background: "rgba(229, 231, 235, 0.5)" }} />

        {/* Shape Recognition Hint */}
        <div style={{
          fontSize: "9px",
          color: "#9ca3af",
          padding: "2px 6px",
          background: "rgba(249, 250, 251, 0.6)",
          borderRadius: "4px",
          fontWeight: 500,
        }}>
          Hold to convert
        </div>
      </div>
    );
  };

  const TextOptionsTray = () => {
    if (tool !== "text") return null;

    const fontFamilies = ["Arial", "Times New Roman", "Courier New", "Georgia", "Verdana"];
    const fontSizes = [12, 16, 20, 24, 32, 48];

    const toggleBold = () => {
      const isBold = fontStyle.includes("bold");
      const newStyle = isBold ? fontStyle.replace("bold", "").trim() : `${fontStyle} bold`.trim();
      setFontStyle?.(newStyle);
    };

    const toggleItalic = () => {
      const isItalic = fontStyle.includes("italic");
      const newStyle = isItalic ? fontStyle.replace("italic", "").trim() : `${fontStyle} italic`.trim();
      setFontStyle?.(newStyle);
    };

    const toggleStrikethrough = () => {
      const hasStrike = textDecoration.includes("line-through");
      setTextDecoration?.(hasStrike ? textDecoration.replace("line-through", "").trim() : `${textDecoration} line-through`.trim());
    };

    const toggleUnderline = () => {
      const hasUnderline = textDecoration.includes("underline");
      setTextDecoration?.(hasUnderline ? textDecoration.replace("underline", "").trim() : `${textDecoration} underline`.trim());
    };

    return (
      <div
        style={{
          position: "fixed",
          bottom: "90px",
          left: "50%",
          transform: "translateX(-50%)",
          display: "flex",
          alignItems: "center",
          gap: "6px",
          padding: "6px 10px",
          borderRadius: "10px",
          background: "linear-gradient(135deg, rgba(255, 255, 255, 0.98) 0%, rgba(249, 250, 251, 0.98) 100%)",
          backdropFilter: "blur(12px)",
          boxShadow: "0 2px 12px rgba(0, 0, 0, 0.08), 0 1px 3px rgba(0, 0, 0, 0.06)",
          border: "1px solid rgba(229, 231, 235, 0.6)",
          zIndex: 1001,
        }}
      >
        {/* Font Family Dropdown */}
        <select
          value={fontFamily}
          onChange={(e) => setFontFamily?.(e.target.value)}
          onMouseDown={(e) => e.stopPropagation()}
          style={{
            padding: "3px 6px",
            borderRadius: "5px",
            border: "1px solid rgba(229, 231, 235, 0.5)",
            background: "rgba(255, 255, 255, 0.8)",
            fontSize: "11px",
            color: "#6b7280",
            cursor: "pointer",
            outline: "none",
            fontWeight: 500,
          }}
        >
          {fontFamilies.map((family) => (
            <option key={family} value={family}>
              {family}
            </option>
          ))}
        </select>

        {/* Font Size Dropdown */}
        <select
          value={fontSize}
          onChange={(e) => setFontSize?.(Number(e.target.value))}
          onMouseDown={(e) => e.stopPropagation()}
          style={{
            padding: "3px 6px",
            borderRadius: "5px",
            border: "1px solid rgba(229, 231, 235, 0.5)",
            background: "rgba(255, 255, 255, 0.8)",
            fontSize: "11px",
            color: "#6b7280",
            cursor: "pointer",
            outline: "none",
            width: "55px",
            fontWeight: 500,
          }}
        >
          {fontSizes.map((size) => (
            <option key={size} value={size}>
              {size}px
            </option>
          ))}
        </select>

        {/* Divider */}
        <div style={{ width: "1px", height: "20px", background: "rgba(229, 231, 235, 0.5)" }} />

        {/* Text Styling Buttons */}
        <button
          onClick={toggleBold}
          style={{
            width: "24px",
            height: "24px",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            borderRadius: "5px",
            background: fontStyle.includes("bold") ? "#1f2937" : "rgba(255, 255, 255, 0.8)",
            border: "1px solid rgba(229, 231, 235, 0.4)",
            cursor: "pointer",
            transition: "all 0.15s",
            fontSize: "11px",
            fontWeight: "bold",
            color: fontStyle.includes("bold") ? "white" : "#9ca3af",
          }}
          title="Bold"
        >
          B
        </button>
        <button
          onClick={toggleItalic}
          style={{
            width: "24px",
            height: "24px",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            borderRadius: "5px",
            background: fontStyle.includes("italic") ? "#1f2937" : "rgba(255, 255, 255, 0.8)",
            border: "1px solid rgba(229, 231, 235, 0.4)",
            cursor: "pointer",
            transition: "all 0.15s",
            fontSize: "11px",
            fontStyle: "italic",
            color: fontStyle.includes("italic") ? "white" : "#9ca3af",
          }}
          title="Italic"
        >
          I
        </button>
        <button
          onClick={toggleUnderline}
          style={{
            width: "24px",
            height: "24px",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            borderRadius: "5px",
            background: textDecoration.includes("underline") ? "#1f2937" : "rgba(255, 255, 255, 0.8)",
            border: "1px solid rgba(229, 231, 235, 0.4)",
            cursor: "pointer",
            transition: "all 0.15s",
            fontSize: "11px",
            textDecoration: "underline",
            color: textDecoration.includes("underline") ? "white" : "#9ca3af",
          }}
          title="Underline"
        >
          U
        </button>
        <button
          onClick={toggleStrikethrough}
          style={{
            width: "24px",
            height: "24px",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            borderRadius: "5px",
            background: textDecoration.includes("line-through") ? "#1f2937" : "rgba(255, 255, 255, 0.8)",
            border: "1px solid rgba(229, 231, 235, 0.4)",
            cursor: "pointer",
            transition: "all 0.15s",
            fontSize: "11px",
            textDecoration: "line-through",
            color: textDecoration.includes("line-through") ? "white" : "#9ca3af",
          }}
          title="Strikethrough"
        >
          S
        </button>

        {/* Divider */}
        <div style={{ width: "1px", height: "20px", background: "rgba(229, 231, 235, 0.5)" }} />

        {/* Color Picker */}
        {colors.slice(0, 8).map((color) => (
          <button
            key={color}
            onClick={() => setStrokeColor(color)}
            style={{
              width: "22px",
              height: "22px",
              borderRadius: "50%",
              background: color,
              border: strokeColor === color ? "2.5px solid #3b82f6" : "1.5px solid rgba(229, 231, 235, 0.5)",
              cursor: "pointer",
              transition: "all 0.15s cubic-bezier(0.4, 0, 0.2, 1)",
              boxShadow: strokeColor === color ? "0 0 0 3px rgba(59, 130, 246, 0.15)" : "0 1px 2px rgba(0,0,0,0.05)",
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.transform = "scale(1.15)";
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.transform = "scale(1)";
            }}
          />
        ))}
      </div>
    );
  };

  const ShapesOptionsTray = () => {
    if (tool !== "shapes") return null;

    const shapes2D = [
      { name: "circle", label: "Circle", icon: "○" },
      { name: "rectangle", label: "Rectangle", icon: "▭" },
      { name: "triangle", label: "Triangle", icon: "△" },
      { name: "pentagon", label: "Pentagon", icon: "⬟" },
      { name: "hexagon", label: "Hexagon", icon: "⬢" },
      { name: "star", label: "Star", icon: "★" },
      { name: "arrow", label: "Arrow", icon: "→" },
      { name: "heart", label: "Heart", icon: "♥" },
      { name: "diamond", label: "Diamond", icon: "◆" },
    ];

    const shapes3D = [
      { name: "cube", label: "Cube", icon: "◻" },
      { name: "cylinder", label: "Cylinder", icon: "⬭" },
      { name: "pyramid", label: "Pyramid", icon: "▲" },
      { name: "sphere", label: "Sphere", icon: "●" },
    ];

    return (
      <div
        style={{
          position: "fixed",
          bottom: "90px",
          left: "50%",
          transform: "translateX(-50%)",
          display: "flex",
          flexDirection: "column",
          gap: "10px",
          padding: "10px 12px",
          borderRadius: "10px",
          background: "linear-gradient(135deg, rgba(255, 255, 255, 0.98) 0%, rgba(249, 250, 251, 0.98) 100%)",
          backdropFilter: "blur(12px)",
          boxShadow: "0 2px 12px rgba(0, 0, 0, 0.08), 0 1px 3px rgba(0, 0, 0, 0.06)",
          border: "1px solid rgba(229, 231, 235, 0.6)",
          zIndex: 99,
          maxWidth: "460px",
        }}
      >
        {/* 2D Shapes */}
        <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
          <span style={{ fontSize: "9px", fontWeight: 600, color: "#9ca3af", textTransform: "uppercase", letterSpacing: "0.8px" }}>2D Shapes</span>
          <div style={{ display: "flex", gap: "5px", flexWrap: "wrap" }}>
            {shapes2D.map((shape) => (
              <button
                key={shape.name}
                onClick={() => setSelectedShape(shape.name)}
                style={{
                  width: "42px",
                  height: "42px",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  borderRadius: "7px",
                  background: selectedShape === shape.name ? "rgba(224, 242, 254, 0.9)" : "rgba(255, 255, 255, 0.7)",
                  border: selectedShape === shape.name ? "2px solid #3b82f6" : "1px solid rgba(229, 231, 235, 0.5)",
                  cursor: "pointer",
                  transition: "all 0.15s cubic-bezier(0.4, 0, 0.2, 1)",
                  fontSize: "22px",
                  boxShadow: selectedShape === shape.name ? "0 0 0 3px rgba(59, 130, 246, 0.1)" : "0 1px 2px rgba(0,0,0,0.03)",
                }}
                title={shape.label}
                onMouseEnter={(e) => {
                  if (selectedShape !== shape.name) {
                    e.currentTarget.style.background = "rgba(243, 244, 246, 0.9)";
                    e.currentTarget.style.borderColor = "#3b82f6";
                    e.currentTarget.style.transform = "scale(1.05)";
                  }
                }}
                onMouseLeave={(e) => {
                  if (selectedShape !== shape.name) {
                    e.currentTarget.style.background = "rgba(255, 255, 255, 0.7)";
                    e.currentTarget.style.borderColor = "rgba(229, 231, 235, 0.5)";
                    e.currentTarget.style.transform = "scale(1)";
                  }
                }}
              >
                {shape.icon}
              </button>
            ))}
          </div>
        </div>

        {/* 3D Shapes */}
        <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
          <span style={{ fontSize: "9px", fontWeight: 600, color: "#9ca3af", textTransform: "uppercase", letterSpacing: "0.8px" }}>3D Shapes</span>
          <div style={{ display: "flex", gap: "5px", flexWrap: "wrap" }}>
            {shapes3D.map((shape) => (
              <button
                key={shape.name}
                onClick={() => setSelectedShape(shape.name)}
                style={{
                  width: "42px",
                  height: "42px",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  borderRadius: "7px",
                  background: selectedShape === shape.name ? "rgba(224, 242, 254, 0.9)" : "rgba(255, 255, 255, 0.7)",
                  border: selectedShape === shape.name ? "2px solid #3b82f6" : "1px solid rgba(229, 231, 235, 0.5)",
                  cursor: "pointer",
                  transition: "all 0.15s cubic-bezier(0.4, 0, 0.2, 1)",
                  fontSize: "22px",
                  boxShadow: selectedShape === shape.name ? "0 0 0 3px rgba(59, 130, 246, 0.1)" : "0 1px 2px rgba(0,0,0,0.03)",
                }}
                title={shape.label}
                onMouseEnter={(e) => {
                  if (selectedShape !== shape.name) {
                    e.currentTarget.style.background = "rgba(243, 244, 246, 0.9)";
                    e.currentTarget.style.borderColor = "#3b82f6";
                    e.currentTarget.style.transform = "scale(1.05)";
                  }
                }}
                onMouseLeave={(e) => {
                  if (selectedShape !== shape.name) {
                    e.currentTarget.style.background = "rgba(255, 255, 255, 0.7)";
                    e.currentTarget.style.borderColor = "rgba(229, 231, 235, 0.5)";
                    e.currentTarget.style.transform = "scale(1)";
                  }
                }}
              >
                {shape.icon}
              </button>
            ))}
          </div>
        </div>

        {/* Color & Width - Horizontal */}
        <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
          {/* Color Picker */}
          <div style={{ display: "flex", gap: "4px", alignItems: "center" }}>
            {colors.map((color) => (
              <button
                key={color}
                onClick={() => setStrokeColor(color)}
                style={{
                  width: "24px",
                  height: "24px",
                  borderRadius: "50%",
                  background: color,
                  border: strokeColor === color ? "2.5px solid #3b82f6" : "1.5px solid rgba(229, 231, 235, 0.5)",
                  cursor: "pointer",
                  transition: "all 0.15s cubic-bezier(0.4, 0, 0.2, 1)",
                  boxShadow: strokeColor === color ? "0 0 0 3px rgba(59, 130, 246, 0.15)" : "0 1px 2px rgba(0,0,0,0.05)",
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.transform = "scale(1.15)";
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.transform = "scale(1)";
                }}
              />
            ))}
          </div>

          {/* Divider */}
          <div style={{ width: "1px", height: "20px", background: "rgba(229, 231, 235, 0.5)" }} />

          {/* Stroke Width */}
          <div style={{ display: "flex", gap: "4px", alignItems: "center" }}>
            {widths.map((width) => (
              <button
                key={width}
                onClick={() => setStrokeWidth(width)}
                style={{
                  width: "32px",
                  height: "24px",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  borderRadius: "5px",
                  background: strokeWidth === width ? "#1f2937" : "rgba(255, 255, 255, 0.8)",
                  border: "1px solid rgba(229, 231, 235, 0.4)",
                  cursor: "pointer",
                  transition: "all 0.15s",
                  fontSize: "10px",
                  fontWeight: 600,
                  color: strokeWidth === width ? "white" : "#9ca3af",
                }}
                onMouseEnter={(e) => {
                  if (strokeWidth !== width) {
                    e.currentTarget.style.background = "rgba(243, 244, 246, 0.9)";
                    e.currentTarget.style.color = "#374151";
                  }
                }}
                onMouseLeave={(e) => {
                  if (strokeWidth !== width) {
                    e.currentTarget.style.background = "rgba(255, 255, 255, 0.8)";
                    e.currentTarget.style.color = "#9ca3af";
                  }
                }}
              >
                {width}
              </button>
            ))}
          </div>
        </div>

        {/* Hint */}
        <div style={{
          fontSize: "10px",
          color: "#6b7280",
          textAlign: "center",
          padding: "4px 8px",
          background: "#f9fafb",
          borderRadius: "6px",
        }}>
          Click and drag to draw shapes
        </div>
      </div>
    );
  };

  return (
    <>
      <PencilOptionsTray />
      <PenOptionsTray />
      <ShapesOptionsTray />
      <TextOptionsTray />
      <div
        style={{
          position: "fixed",
          bottom: "20px",
          left: "50%",
          transform: "translateX(-50%)",
          display: "flex",
          alignItems: "center",
          gap: "4px",
          padding: "6px",
          borderRadius: "16px",
          background: "rgba(255, 255, 255, 0.95)",
          backdropFilter: "blur(8px)",
          boxShadow: "0 4px 16px rgba(0, 0, 0, 0.15)",
          border: "1px solid #e5e7eb",
          zIndex: 100,
        }}
      >
        <ToolButton
          currentTool="selector"
          label="Selector"
          icon={
            <svg style={{ flexShrink: 0 }} width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M3 3l7.07 16.97 2.51-7.39 7.39-2.51L3 3z" />
            </svg>
          }
        />
        <ToolButton
          currentTool="pencil"
          label="Pencil"
          icon={
            <svg style={{ flexShrink: 0 }} width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M12 19l7-7 3 3-7 7-3-3z" />
              <path d="M18 13l-1.5-7.5L2 2l3.5 14.5L13 18l5-5z" />
              <path d="M2 2l7.586 7.586" />
              <circle cx="11" cy="11" r="2" />
            </svg>
          }
        />
        <ToolButton
          currentTool="pen"
          label="Pen"
          icon={
            <svg style={{ flexShrink: 0 }} width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M17 3a2.828 2.828 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5L17 3z" />
            </svg>
          }
        />
        <ToolButton
          currentTool="shapes"
          label="Shapes"
          icon={
            <svg style={{ flexShrink: 0 }} width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <rect x="3" y="3" width="18" height="18" rx="2" ry="2" />
            </svg>
          }
        />
        <ToolButton
          currentTool="eraser"
          label="Eraser"
          icon={
            <svg style={{ flexShrink: 0 }} width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M20 20H7L3 16 12 7l9 9-1 4zM8.5 14.5l6-6" />
            </svg>
          }
        />
        <ToolButton
          currentTool="sticky"
          label="Sticky Note"
          icon={
            <svg style={{ flexShrink: 0 }} width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M21 11V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h6" />
              <path d="M21 11l-10 10" />
              <path d="M11 21v-6a4 4 0 0 1 4-4h6" />
            </svg>
          }
        />
        <ToolButton
          currentTool="text"
          label="Text"
          icon={
            <svg style={{ flexShrink: 0 }} width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <polyline points="4 7 4 4 20 4 20 7" />
              <line x1="9" y1="20" x2="15" y2="20" />
              <line x1="12" y1="4" x2="12" y2="20" />
            </svg>
          }
        />
        <ToolButton
          currentTool="formula"
          label="Formula"
          icon={
            <svg style={{ flexShrink: 0 }} width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <text x="2" y="18" style={{ fontSize: "16px", fontFamily: "serif", fontStyle: "italic" }}>
                fx
              </text>
            </svg>
          }
        />
        <ToolButton
          currentTool="diagram"
          label="Diagram"
          icon={
            <svg style={{ flexShrink: 0 }} width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <rect x="3" y="3" width="7" height="7" rx="1" />
              <rect x="14" y="3" width="7" height="7" rx="1" />
              <rect x="14" y="14" width="7" height="7" rx="1" />
              <rect x="3" y="14" width="7" height="7" rx="1" />
            </svg>
          }
        />
        <ToolButton
          currentTool="more"
          label="More"
          icon={
            <svg style={{ flexShrink: 0 }} width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="12" cy="12" r="1" />
              <circle cx="19" cy="12" r="1" />
              <circle cx="5" cy="12" r="1" />
            </svg>
          }
        />

        {/* Divider */}
        <div style={{ width: "1px", height: "20px", background: "#e5e7eb", margin: "0 4px" }} />

        {/* Undo/Redo */}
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
            color: "#6b7280",
            flexShrink: 0,
          }}
          title="Undo"
          onMouseEnter={(e) => {
            e.currentTarget.style.background = "#f3f4f6";
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.background = "transparent";
          }}
        >
          <svg style={{ flexShrink: 0 }} width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M3 7v6h6" />
            <path d="M21 17a9 9 0 0 0-9-9 9 9 0 0 0-6 2.3L3 13" />
          </svg>
        </button>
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
            color: "#6b7280",
            flexShrink: 0,
          }}
          title="Redo"
          onMouseEnter={(e) => {
            e.currentTarget.style.background = "#f3f4f6";
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.background = "transparent";
          }}
        >
          <svg style={{ flexShrink: 0 }} width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M21 7v6h-6" />
            <path d="M3 17a9 9 0 0 1 9-9 9 9 0 0 1 6 2.3l3 2.7" />
          </svg>
        </button>
        
        {/* Clear Button */}
        <button
          onClick={onClear}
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
            color: "#6b7280",
            flexShrink: 0,
          }}
          title="Clear Canvas"
          onMouseEnter={(e) => {
            e.currentTarget.style.background = "#fee2e2";
            e.currentTarget.style.color = "#dc2626";
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.background = "transparent";
            e.currentTarget.style.color = "#6b7280";
          }}
        >
          <svg style={{ flexShrink: 0 }} width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <polyline points="3 6 5 6 21 6" />
            <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
            <line x1="10" y1="11" x2="10" y2="17" />
            <line x1="14" y1="11" x2="14" y2="17" />
          </svg>
        </button>
      </div>
    </>
  );
}
