import { useState } from "react";

type Shape3DType = "cube" | "sphere" | "cylinder" | "pyramid";

interface Shape3DProps {
  shapeType: Shape3DType;
  x: number;
  y: number;
  width: number;
  height: number;
  color: string;
  onClose: () => void;
}

export default function Shape3D({ shapeType, x, y, width, height, color, onClose }: Shape3DProps) {
  const [rotation, setRotation] = useState({ x: 20, y: 20 });
  const [isDragging, setIsDragging] = useState(false);
  const [startPos, setStartPos] = useState({ x: 0, y: 0 });

  const handleMouseDown = (e: React.MouseEvent) => {
    setIsDragging(true);
    setStartPos({ x: e.clientX, y: e.clientY });
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (isDragging) {
      const dx = e.clientX - startPos.x;
      const dy = e.clientY - startPos.y;
      setRotation({
        x: rotation.x + dy * 0.5,
        y: rotation.y + dx * 0.5,
      });
      setStartPos({ x: e.clientX, y: e.clientY });
    }
  };

  const handleMouseUp = () => {
    setIsDragging(false);
  };

  const renderShape = () => {
    const style: React.CSSProperties = {
      width: "150px",
      height: "150px",
      margin: "auto",
      transform: `rotateX(${rotation.x}deg) rotateY(${rotation.y}deg)`,
      transformStyle: "preserve-3d",
      transition: isDragging ? "none" : "transform 0.1s",
    };

    if (shapeType === "cube") {
      return (
        <div style={style}>
          <div
            style={{
              position: "absolute",
              width: "150px",
              height: "150px",
              background: color,
              opacity: 0.8,
              border: "2px solid " + color,
              transform: "translateZ(75px)",
            }}
          />
          <div
            style={{
              position: "absolute",
              width: "150px",
              height: "150px",
              background: color,
              opacity: 0.6,
              border: "2px solid " + color,
              transform: "rotateY(180deg) translateZ(75px)",
            }}
          />
          <div
            style={{
              position: "absolute",
              width: "150px",
              height: "150px",
              background: color,
              opacity: 0.7,
              border: "2px solid " + color,
              transform: "rotateY(90deg) translateZ(75px)",
            }}
          />
          <div
            style={{
              position: "absolute",
              width: "150px",
              height: "150px",
              background: color,
              opacity: 0.7,
              border: "2px solid " + color,
              transform: "rotateY(-90deg) translateZ(75px)",
            }}
          />
          <div
            style={{
              position: "absolute",
              width: "150px",
              height: "150px",
              background: color,
              opacity: 0.9,
              border: "2px solid " + color,
              transform: "rotateX(90deg) translateZ(75px)",
            }}
          />
          <div
            style={{
              position: "absolute",
              width: "150px",
              height: "150px",
              background: color,
              opacity: 0.5,
              border: "2px solid " + color,
              transform: "rotateX(-90deg) translateZ(75px)",
            }}
          />
        </div>
      );
    }

    if (shapeType === "sphere") {
      return (
        <div style={{...style, borderRadius: "50%", width: "150px", height: "150px", background: `radial-gradient(circle at 30% 30%, ${color}dd, ${color} 70%)`, boxShadow: "inset -25px -25px 40px rgba(0,0,0,.3)" }} />
      );
    }

    if (shapeType === "cylinder") {
      return (
        <div style={style}>
          <div
            style={{
              position: "absolute",
              width: "150px",
              height: "200px",
              background: `linear-gradient(to right, ${color}99, ${color}, ${color}99)`,
              borderLeft: "2px solid " + color,
              borderRight: "2px solid " + color,
              transform: "translateY(-25px)",
            }}
          />
          <div
            style={{
              position: "absolute",
              width: "150px",
              height: "40px",
              background: color,
              borderRadius: "50%",
              border: "2px solid " + color,
              transform: "translateY(-25px) rotateX(90deg) translateZ(-20px)",
            }}
          />
          <div
            style={{
              position: "absolute",
              width: "150px",
              height: "40px",
              background: color,
              borderRadius: "50%",
              border: "2px solid " + color,
              transform: "translateY(175px) rotateX(90deg) translateZ(-20px)",
            }}
          />
        </div>
      );
    }

    if (shapeType === "pyramid") {
      return (
        <div style={style}>
          <div
            style={{
              position: "absolute",
              width: 0,
              height: 0,
              borderLeft: "75px solid transparent",
              borderRight: "75px solid transparent",
              borderBottom: `150px solid ${color}`,
              opacity: 0.8,
              transform: "translateY(25px) rotateX(-30deg)",
            }}
          />
          <div
            style={{
              position: "absolute",
              width: 0,
              height: 0,
              borderLeft: "75px solid transparent",
              borderRight: "75px solid transparent",
              borderBottom: `150px solid ${color}`,
              opacity: 0.6,
              transform: "translateY(25px) rotateY(90deg) rotateX(-30deg)",
            }}
          />
        </div>
      );
    }

    return null;
  };

  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        width: Math.max(width, 200),
        height: Math.max(height, 200),
        background: "rgba(255, 255, 255, 0.95)",
        border: "2px solid #3b82f6",
        borderRadius: "12px",
        boxShadow: "0 8px 32px rgba(0, 0, 0, 0.2)",
        overflow: "hidden",
        zIndex: 1000,
      }}
    >
      {/* Header */}
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          padding: "8px 12px",
          background: "#3b82f6",
          color: "white",
          fontSize: "12px",
          fontWeight: 600,
        }}
      >
        <span>3D {shapeType.charAt(0).toUpperCase() + shapeType.slice(1)} - Drag to rotate</span>
        <button
          onClick={onClose}
          style={{
            background: "transparent",
            border: "none",
            color: "white",
            cursor: "pointer",
            fontSize: "18px",
            padding: "0 4px",
          }}
        >
          ×
        </button>
      </div>
      
      {/* 3D Shape */}
      <div
        style={{
          width: "100%",
          height: "calc(100% - 36px)",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          perspective: "800px",
          cursor: isDragging ? "grabbing" : "grab",
          userSelect: "none",
        }}
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onMouseLeave={handleMouseUp}
      >
        {renderShape()}
      </div>
    </div>
  );
}
