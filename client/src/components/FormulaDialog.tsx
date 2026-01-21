import { useState, useEffect } from "react";
import { BlockMath } from "react-katex";
import "katex/dist/katex.min.css";

type FormulaDialogProps = {
  initialFormula?: string;
  initialColor?: string;
  onInsert: (formula: string, color: string) => void;
  onClose: () => void;
};

export default function FormulaDialog({ initialFormula = "", initialColor = "#000000", onInsert, onClose }: FormulaDialogProps) {
  const [latex, setLatex] = useState(initialFormula);
  const [color, setColor] = useState(initialColor);
  const [error, setError] = useState<string | null>(null);

  const quickInserts = [
    { label: "Fraction", latex: "\\frac{a}{b}" },
    { label: "Square Root", latex: "\\sqrt{x}" },
    { label: "Power", latex: "x^{2}" },
    { label: "Subscript", latex: "x_{n}" },
    { label: "Sum", latex: "\\sum_{i=1}^{n}" },
    { label: "Integral", latex: "\\int_{a}^{b}" },
  ];

  const handleInsert = () => {
    if (latex.trim()) {
      onInsert(latex, color);
      onClose();
    }
  };

  useEffect(() => {
    setError(null);
  }, [latex]);

  return (
    <>
      {/* Backdrop */}
      <div
        style={{
          position: "fixed",
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          background: "rgba(0, 0, 0, 0.5)",
          zIndex: 1000,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
        onClick={onClose}
      />

      {/* Dialog */}
      <div
        style={{
          position: "fixed",
          top: "50%",
          left: "50%",
          transform: "translate(-50%, -50%)",
          background: "white",
          borderRadius: "12px",
          boxShadow: "0 8px 32px rgba(0, 0, 0, 0.2)",
          zIndex: 1001,
          width: "500px",
          maxWidth: "90vw",
          maxHeight: "80vh",
          display: "flex",
          flexDirection: "column",
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            padding: "20px 24px",
            borderBottom: "1px solid #e5e7eb",
          }}
        >
          <h3 style={{ margin: 0, fontSize: "18px", fontWeight: 600, color: "#1f2937" }}>
            Insert Math Expression
          </h3>
          <button
            onClick={onClose}
            style={{
              width: "32px",
              height: "32px",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              background: "transparent",
              border: "none",
              borderRadius: "6px",
              cursor: "pointer",
              color: "#6b7280",
              transition: "all 0.2s",
            }}
            onMouseEnter={(e) => (e.currentTarget.style.background = "#f3f4f6")}
            onMouseLeave={(e) => (e.currentTarget.style.background = "transparent")}
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <line x1="18" y1="6" x2="6" y2="18" />
              <line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          </button>
        </div>

        {/* Content */}
        <div style={{ padding: "24px", flex: 1, overflowY: "auto", display: "flex", flexDirection: "column", gap: "20px" }}>
          {/* LaTeX Expression Input */}
          <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
            <label style={{ fontSize: "13px", fontWeight: 600, color: "#374151" }}>LaTeX Expression</label>
            <textarea
              value={latex}
              onChange={(e) => setLatex(e.target.value)}
              placeholder="e.g., \frac{x^2}{y}"
              autoFocus
              style={{
                width: "100%",
                minHeight: "80px",
                fontSize: "14px",
                fontFamily: "monospace",
                padding: "12px",
                border: "1px solid #e5e7eb",
                borderRadius: "8px",
                outline: "none",
                resize: "vertical",
                transition: "border-color 0.2s",
              }}
              onFocus={(e) => (e.currentTarget.style.borderColor = "#3b82f6")}
              onBlur={(e) => (e.currentTarget.style.borderColor = "#e5e7eb")}
            />
          </div>

          {/* Preview with Color Selection */}
          <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
              <label style={{ fontSize: "13px", fontWeight: 600, color: "#374151" }}>Preview</label>
              
              {/* Color Selection */}
              <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
                <label style={{ fontSize: "13px", fontWeight: 600, color: "#374151" }}>Color</label>
                <select
                  value={color}
                  onChange={(e) => setColor(e.target.value)}
                  style={{
                    padding: "4px",
                    fontSize: "11px",
                    border: "1px solid #e5e7eb",
                    borderRadius: "6px",
                    outline: "none",
                    cursor: "pointer",
                    background: color,
                    color: color === "#000000" ? "white" : "#000000",
                    transition: "border-color 0.2s",
                    fontWeight: 600,
                    width: "50px",
                  }}
                  onFocus={(e) => (e.currentTarget.style.borderColor = "#3b82f6")}
                  onBlur={(e) => (e.currentTarget.style.borderColor = "#e5e7eb")}
                >
                  <option value="#000000" style={{ background: "#000000", color: "white" }}>⬛</option>
                  <option value="#ef4444" style={{ background: "#ef4444", color: "white" }}>🟥</option>
                  <option value="#3b82f6" style={{ background: "#3b82f6", color: "white" }}>🟦</option>
                  <option value="#10b981" style={{ background: "#10b981", color: "white" }}>🟩</option>
                  <option value="#f59e0b" style={{ background: "#f59e0b", color: "white" }}>🟧</option>
                  <option value="#8b5cf6" style={{ background: "#8b5cf6", color: "white" }}>🟪</option>
                  <option value="#ec4899" style={{ background: "#ec4899", color: "white" }}>🟥</option>
                </select>
              </div>
            </div>
            <div
              style={{
                minHeight: "100px",
                padding: "20px",
                background: "#f9fafb",
                borderRadius: "8px",
                border: "1px solid #e5e7eb",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                overflow: "auto",
              }}
            >
              {latex.trim() ? (
                <div
                  style={{
                    fontSize: "18px",
                    color: color,
                  }}
                >
                  {error ? (
                    <div style={{ color: "#ef4444", fontSize: "14px" }}>{error}</div>
                  ) : (
                    <BlockMath
                      math={latex}
                      errorColor="#ef4444"
                      renderError={(error: Error) => {
                        setError(error.message);
                        return <span style={{ color: "#ef4444", fontSize: "14px" }}>Invalid LaTeX</span>;
                      }}
                    />
                  )}
                </div>
              ) : (
                <span style={{ color: "#9ca3af", fontSize: "14px" }}>Enter a formula...</span>
              )}
            </div>
          </div>

          {/* Quick Insert */}
          <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
            <label style={{ fontSize: "13px", fontWeight: 600, color: "#374151" }}>Quick Insert</label>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: "8px" }}>
              {quickInserts.map((item) => (
                <button
                  key={item.label}
                  onClick={() => setLatex(item.latex)}
                  style={{
                    padding: "8px 12px",
                    background: "white",
                    border: "1px solid #e5e7eb",
                    borderRadius: "6px",
                    fontSize: "12px",
                    fontWeight: 500,
                    color: "#6b7280",
                    cursor: "pointer",
                    transition: "all 0.2s",
                    textAlign: "center",
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.background = "#f9fafb";
                    e.currentTarget.style.borderColor = "#3b82f6";
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.background = "white";
                    e.currentTarget.style.borderColor = "#e5e7eb";
                  }}
                >
                  <div style={{ fontWeight: 600, marginBottom: "4px" }}>{item.label}</div>
                  <div style={{ fontFamily: "monospace", fontSize: "10px", color: "#9ca3af" }}>{item.latex}</div>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div
          style={{
            display: "flex",
            gap: "12px",
            justifyContent: "flex-end",
            padding: "16px 24px",
            borderTop: "1px solid #e5e7eb",
          }}
        >
          <button
            onClick={onClose}
            style={{
              padding: "8px 16px",
              background: "white",
              border: "1px solid #e5e7eb",
              borderRadius: "8px",
              fontSize: "14px",
              fontWeight: 500,
              color: "#6b7280",
              cursor: "pointer",
              transition: "all 0.2s",
            }}
            onMouseEnter={(e) => (e.currentTarget.style.background = "#f9fafb")}
            onMouseLeave={(e) => (e.currentTarget.style.background = "white")}
          >
            Cancel
          </button>
          <button
            onClick={handleInsert}
            disabled={!latex.trim() || !!error}
            style={{
              padding: "8px 20px",
              background: latex.trim() && !error ? "#1f2937" : "#e5e7eb",
              border: "none",
              borderRadius: "8px",
              fontSize: "14px",
              fontWeight: 500,
              color: latex.trim() && !error ? "white" : "#9ca3af",
              cursor: latex.trim() && !error ? "pointer" : "not-allowed",
              transition: "all 0.2s",
            }}
            onMouseEnter={(e) => {
              if (latex.trim() && !error) {
                e.currentTarget.style.background = "#374151";
              }
            }}
            onMouseLeave={(e) => {
              if (latex.trim() && !error) {
                e.currentTarget.style.background = "#1f2937";
              }
            }}
          >
            Insert Expression
          </button>
        </div>
      </div>
    </>
  );
}
