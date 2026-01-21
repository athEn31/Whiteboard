import React, { useEffect, useRef, useState, forwardRef, useImperativeHandle } from "react";
import { Stage, Layer, Line, Transformer, Circle, Rect, Text } from "react-konva";
import { createYDoc } from "../lib/yjs";
import * as Y from "yjs";
import { v4 as uuidv4 } from "uuid";
import type { Tool } from "./Toolbar";
import Shape3D from "./Shape3D";
import FormulaDialog from "./FormulaDialog";
import FormulaImage from "./FormulaImage";
import { DiagramLibrary } from "./DiagramLibrary";
import type { ConvertedDiagram, KonvaElement } from "../lib/diagramTypes";
import { ConvertedDiagramRenderer } from "./ConvertedDiagramRenderer";

type LineData = {
  id: string;
  points: number[];
  tool?: Tool;
  strokeWidth?: number;
  stroke?: string;
  x?: number;
  y?: number;
  scaleX?: number;
  scaleY?: number;
  rotation?: number;
  shapeType?: string;
  circle?: { x: number; y: number; radius: number };
  rectangle?: { x: number; y: number; width: number; height: number };
  text?: string;
  fontSize?: number;
  fontFamily?: string;
  fontStyle?: string;
  textDecoration?: string;
  formula?: string;
  formulaWidth?: number;
  formulaHeight?: number;
  formulaColor?: string;
  diagramSvg?: string;
  diagramWidth?: number;
  diagramHeight?: number;
  // Converted diagram elements from Excalidraw
  diagramElements?: KonvaElement[];
  diagramBounds?: { width: number; height: number };
};

export type CanvasRef = {
  clearCanvas: () => void;
};

type CanvasProps = {
  roomId: string;
  tool?: Tool;
  setTool?: (tool: Tool) => void;
  strokeColor?: string;
  strokeWidth?: number;
  selectedShape?: string;
  fontSize?: number;
  fontFamily?: string;
  fontStyle?: string;
  textDecoration?: string;
  isChatOpen?: boolean;
};

const Canvas = forwardRef<CanvasRef, CanvasProps>(({ roomId, tool = "pencil" as Tool, setTool, strokeColor = "#000000", strokeWidth = 2, selectedShape = "circle", fontSize: propFontSize, fontFamily: propFontFamily, fontStyle: propFontStyle, textDecoration: propTextDecoration, isChatOpen }, ref) => {
  const stageRef = useRef<any>(null);
  const [lines, setLines] = useState<LineData[]>([]);
  const currentLineRef = useRef<LineData | null>(null);
  const yArrayRef = useRef<Y.Array<any> | null>(null);
  const [selectedId, selectShape] = useState<string | null>(null);
  const trRef = useRef<any>(null);
  // Performance/throttle refs for drawing
  const lastMoveTimeRef = useRef<number>(0);
  const lastPointRef = useRef<{ x: number; y: number } | null>(null);
  const rafPendingRef = useRef<boolean>(false);
  const rafIdRef = useRef<number | null>(null);

  // Shape recognition state
  const shapeRecognitionTimerRef = useRef<number | null>(null);

  // Shape drawing state
  const [isDrawingShape, setIsDrawingShape] = useState(false);
  const shapeStartPos = useRef<{ x: number; y: number } | null>(null);
  const [currentShape, setCurrentShape] = useState<LineData | null>(null);
  
  // 3D shape viewer state
  const [active3DShape, setActive3DShape] = useState<{ id: string; type: string; x: number; y: number; width: number; height: number; color: string } | null>(null);
  
  // Text tool state
  const [isAddingText, setIsAddingText] = useState(false);
  const [textPosition, setTextPosition] = useState<{ x: number; y: number } | null>(null);
  const [editingText, setEditingText] = useState<string>("");
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);
  
  // Formula tool state
  const [isAddingFormula, setIsAddingFormula] = useState(false);
  const [formulaPosition, setFormulaPosition] = useState<{ x: number; y: number } | null>(null);
  const [editingFormulaId, setEditingFormulaId] = useState<string | null>(null);
  const [editingFormulaInitial, setEditingFormulaInitial] = useState<string>("");
  
  // Context menu for formula
  const [contextMenu, setContextMenu] = useState<{ x: number; y: number; formulaId: string } | null>(null);
  
  // Diagram tool state
  const [isAddingDiagram, setIsAddingDiagram] = useState(false);
  const [diagramPosition, setDiagramPosition] = useState<{ x: number; y: number } | null>(null);
  
  // Use text properties from props or defaults
  const fontSize = propFontSize ?? 16;
  const fontFamily = propFontFamily ?? "Arial";
  const fontStyle = propFontStyle ?? "";
  const textDecoration = propTextDecoration ?? "";

  // Expose clearCanvas method to parent
  useImperativeHandle(ref, () => ({
    clearCanvas: () => {
      const yLines = yArrayRef.current;
      if (yLines) {
        yLines.delete(0, yLines.length);
      }
      setLines([]);
    },
  }));

  useEffect(() => {
    if (selectedId && trRef.current && stageRef.current) {
      const node = stageRef.current.findOne('#' + selectedId);
      if (node) {
        trRef.current.nodes([node]);
        trRef.current.getLayer().batchDraw();
      }
    }
  }, [selectedId]);

  useEffect(() => {
    const { doc, provider } = createYDoc(roomId);
    const yLines = doc.getArray("lines");
    yArrayRef.current = yLines;

    const update = () => {
      // filter out null/undefined entries for safety
      const arr = yLines.toArray().filter((s: any) => s && typeof s === "object");
      setLines(
        arr.map((s: any, i: number) => ({
          id: s.id ?? `remote-${i}`,
          points: Array.isArray(s.points) ? s.points : [],
          tool: s.tool ?? "pencil",
          strokeWidth: s.strokeWidth ?? (s.tool === "eraser" ? 20 : 2),
          stroke: s.stroke ?? "#000000",
          x: s.x,
          y: s.y,
          scaleX: s.scaleX ?? 1,
          scaleY: s.scaleY ?? 1,
          rotation: s.rotation ?? 0,
          shapeType: s.shapeType,
          circle: s.circle,
          rectangle: s.rectangle,
          text: s.text,
          fontSize: s.fontSize,
          fontFamily: s.fontFamily,
          fontStyle: s.fontStyle,
          textDecoration: s.textDecoration,
          formula: s.formula,
          formulaWidth: s.formulaWidth,
          formulaHeight: s.formulaHeight,
          formulaColor: s.formulaColor,
          diagramSvg: s.diagramSvg,
          diagramWidth: s.diagramWidth,
          diagramHeight: s.diagramHeight,
          diagramElements: s.diagramElements,
          diagramBounds: s.diagramBounds,
        }))
      );
    };

    // initial load and observe
    update();
    yLines.observe(() => update());

    return () => {
      provider.disconnect();
      doc.destroy();
    };
  }, [roomId]);

  // Cleanup any pending animation frame on unmount
  useEffect(() => {
    return () => {
      if (rafIdRef.current !== null) {
        cancelAnimationFrame(rafIdRef.current);
        rafIdRef.current = null;
        rafPendingRef.current = false;
      }
    };
  }, []);

  // Shape detection helper functions
  const detectShape = (points: number[]): { type: string; params: any } | null => {
    if (points.length < 10) return null; // Need enough points

    const isCircle = () => {
      // Calculate center and check if points form a circle
      let sumX = 0, sumY = 0;
      for (let i = 0; i < points.length; i += 2) {
        sumX += points[i];
        sumY += points[i + 1];
      }
      const centerX = sumX / (points.length / 2);
      const centerY = sumY / (points.length / 2);

      // Calculate average radius
      let sumRadius = 0;
      for (let i = 0; i < points.length; i += 2) {
        const dx = points[i] - centerX;
        const dy = points[i + 1] - centerY;
        sumRadius += Math.sqrt(dx * dx + dy * dy);
      }
      const avgRadius = sumRadius / (points.length / 2);

      // Check if all points are roughly equidistant from center
      let maxDeviation = 0;
      for (let i = 0; i < points.length; i += 2) {
        const dx = points[i] - centerX;
        const dy = points[i + 1] - centerY;
        const radius = Math.sqrt(dx * dx + dy * dy);
        const deviation = Math.abs(radius - avgRadius);
        maxDeviation = Math.max(maxDeviation, deviation);
      }

      // If deviation is less than 30% of radius, it's a circle
      if (maxDeviation < avgRadius * 0.3 && avgRadius > 20) {
        return { centerX, centerY, radius: avgRadius };
      }
      return null;
    };

    const isRectangle = () => {
      // Find bounding box
      let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
      for (let i = 0; i < points.length; i += 2) {
        minX = Math.min(minX, points[i]);
        maxX = Math.max(maxX, points[i]);
        minY = Math.min(minY, points[i + 1]);
        maxY = Math.max(maxY, points[i + 1]);
      }

      const width = maxX - minX;
      const height = maxY - minY;

      // Check if points roughly follow rectangle perimeter
      let perimeterPoints = 0;
      const threshold = Math.min(width, height) * 0.15;

      for (let i = 0; i < points.length; i += 2) {
        const x = points[i];
        const y = points[i + 1];
        const nearEdge = (
          Math.abs(x - minX) < threshold ||
          Math.abs(x - maxX) < threshold ||
          Math.abs(y - minY) < threshold ||
          Math.abs(y - maxY) < threshold
        );
        if (nearEdge) perimeterPoints++;
      }

      if (perimeterPoints > points.length / 4 && width > 30 && height > 30) {
        return { x: minX, y: minY, width, height };
      }
      return null;
    };

    const isLine = () => {
      // Check if points are roughly collinear
      if (points.length < 6) return null;

      const startX = points[0];
      const startY = points[1];
      const endX = points[points.length - 2];
      const endY = points[points.length - 1];

      const lineLength = Math.sqrt((endX - startX) ** 2 + (endY - startY) ** 2);
      if (lineLength < 50) return null;

      // Check deviation from straight line
      let maxDeviation = 0;
      for (let i = 2; i < points.length - 2; i += 2) {
        const x = points[i];
        const y = points[i + 1];

        // Calculate distance from point to line
        const A = endY - startY;
        const B = startX - endX;
        const C = endX * startY - startX * endY;
        const distance = Math.abs(A * x + B * y + C) / Math.sqrt(A * A + B * B);
        maxDeviation = Math.max(maxDeviation, distance);
      }

      if (maxDeviation < 15) {
        return { startX, startY, endX, endY };
      }
      return null;
    };

    // Try to detect shapes in order of specificity
    const circle = isCircle();
    if (circle) return { type: 'circle', params: circle };

    const rectangle = isRectangle();
    if (rectangle) return { type: 'rectangle', params: rectangle };

    const line = isLine();
    if (line) return { type: 'line', params: line };

    return null;
  };

  const convertToShape = (lineData: LineData) => {
    const detected = detectShape(lineData.points);
    if (!detected) return;

    const yLines = yArrayRef.current;
    if (!yLines) return;

    // Remove the original line
    const index = yLines.toArray().findIndex((l: any) => l.id === lineData.id);
    if (index === -1) return;

    let shapeData: any = {
      id: lineData.id,
      tool: 'pen',
      stroke: lineData.stroke,
      strokeWidth: lineData.strokeWidth,
      shapeType: detected.type,
    };

    // Create perfect shape points based on detected type
    if (detected.type === 'circle') {
      const { centerX, centerY, radius } = detected.params;
      shapeData.circle = { x: centerX, y: centerY, radius };
    } else if (detected.type === 'rectangle') {
      const { x, y, width, height } = detected.params;
      shapeData.rectangle = { x, y, width, height };
    } else if (detected.type === 'line') {
      const { startX, startY, endX, endY } = detected.params;
      shapeData.points = [startX, startY, endX, endY];
    }

    // Update in Yjs
    if (yLines.doc) {
      yLines.doc.transact(() => {
        yLines.delete(index, 1);
        yLines.insert(index, [shapeData]);
      });
    } else {
      yLines.delete(index, 1);
      yLines.insert(index, [shapeData]);
    }
  };

  const handleDown = (e: any) => {
    // Handle selection deselection
    const clickedOnEmpty = e.target === e.target.getStage();
    if (clickedOnEmpty) {
      selectShape(null);
      trRef.current?.nodes([]);
    }

    const stage = stageRef.current;
    if (!stage) return;
    const pos = stage.getPointerPosition();
    if (!pos) return;

    // Handle text tool - start text input
    if (tool === "text") {
      setIsAddingText(true);
      setTextPosition({ x: pos.x, y: pos.y });
      setEditingText("");
      setTool?.("selector"); // Switch to selector so tray disappears
      return;
    }

    // Handle formula tool - start formula input
    if (tool === "formula") {
      setIsAddingFormula(true);
      setFormulaPosition({ x: pos.x, y: pos.y });
      setEditingFormulaId(null);
      setEditingFormulaInitial("");
      setTool?.("selector"); // Switch to selector so tray disappears
      return;
    }

    // Handle diagram tool - start diagram input
    if (tool === "diagram") {
      setIsAddingDiagram(true);
      setDiagramPosition({ x: pos.x, y: pos.y });
      setTool?.("selector"); // Switch to selector so tray disappears
      return;
    }

    // Handle shapes tool - start drawing shape
    if (tool === "shapes") {
      setIsDrawingShape(true);
      shapeStartPos.current = { x: pos.x, y: pos.y };
      return;
    }

    // Only draw with pencil, pen, and eraser tools
    if (tool !== "pencil" && tool !== "pen" && tool !== "eraser") return;

    const id = uuidv4();
    const newLine: LineData = {
      id,
      points: [pos.x, pos.y],
      tool,
      strokeWidth: tool === "eraser" ? 20 : strokeWidth,
      stroke: strokeColor
    };
    currentLineRef.current = newLine;
    setLines((p) => [...p, newLine]);
  };

  const handleMove = () => {
    const stage = stageRef.current;
    if (!stage) return;
    const pos = stage.getPointerPosition();
    if (!pos) return;

    // Handle shape drawing
    if (isDrawingShape && shapeStartPos.current) {
      const start = shapeStartPos.current;
      const id = currentShape?.id || uuidv4();
      
      let shapeData: LineData = {
        id,
        tool: "shapes",
        stroke: strokeColor,
        strokeWidth,
        points: [],
        shapeType: selectedShape,
      };

      const width = Math.abs(pos.x - start.x);
      const height = Math.abs(pos.y - start.y);
      const centerX = (start.x + pos.x) / 2;
      const centerY = (start.y + pos.y) / 2;
      const radius = Math.sqrt(Math.pow(pos.x - start.x, 2) + Math.pow(pos.y - start.y, 2));

      // Calculate shape based on selectedShape type
      if (selectedShape === "rectangle") {
        shapeData.rectangle = {
          x: Math.min(start.x, pos.x),
          y: Math.min(start.y, pos.y),
          width,
          height,
        };
      } else if (selectedShape === "circle") {
        shapeData.circle = { x: start.x, y: start.y, radius };
      } else if (selectedShape === "triangle") {
        const points = [
          centerX, Math.min(start.y, pos.y),
          Math.max(start.x, pos.x), Math.max(start.y, pos.y),
          Math.min(start.x, pos.x), Math.max(start.y, pos.y),
        ];
        shapeData.points = points;
      } else if (selectedShape === "pentagon") {
        const points = [];
        for (let i = 0; i < 5; i++) {
          const angle = (i * 2 * Math.PI / 5) - Math.PI / 2;
          points.push(centerX + (width / 2) * Math.cos(angle));
          points.push(centerY + (height / 2) * Math.sin(angle));
        }
        shapeData.points = points;
      } else if (selectedShape === "hexagon") {
        const points = [];
        for (let i = 0; i < 6; i++) {
          const angle = (i * 2 * Math.PI / 6) - Math.PI / 2;
          points.push(centerX + (width / 2) * Math.cos(angle));
          points.push(centerY + (height / 2) * Math.sin(angle));
        }
        shapeData.points = points;
      } else if (selectedShape === "star") {
        const points = [];
        const outerRadius = Math.max(width, height) / 2;
        const innerRadius = outerRadius * 0.4;
        for (let i = 0; i < 10; i++) {
          const angle = (i * Math.PI / 5) - Math.PI / 2;
          const r = i % 2 === 0 ? outerRadius : innerRadius;
          points.push(centerX + r * Math.cos(angle));
          points.push(centerY + r * Math.sin(angle));
        }
        shapeData.points = points;
      } else if (selectedShape === "arrow") {
        const points = [
          start.x, start.y + height * 0.2,
          start.x + width * 0.6, start.y + height * 0.2,
          start.x + width * 0.6, start.y,
          start.x + width, centerY,
          start.x + width * 0.6, start.y + height,
          start.x + width * 0.6, start.y + height * 0.8,
          start.x, start.y + height * 0.8,
        ];
        shapeData.points = points;
      } else if (selectedShape === "heart") {
        const points = [];
        const steps = 100;
        for (let i = 0; i <= steps; i++) {
          const t = (i / steps) * 2 * Math.PI;
          const x = 16 * Math.pow(Math.sin(t), 3);
          const y = -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t));
          points.push(centerX + x * width / 35);
          points.push(centerY + y * height / 35);
        }
        shapeData.points = points;
      } else if (selectedShape === "diamond") {
        const points = [
          centerX, Math.min(start.y, pos.y),
          Math.max(start.x, pos.x), centerY,
          centerX, Math.max(start.y, pos.y),
          Math.min(start.x, pos.x), centerY,
        ];
        shapeData.points = points;
      } else if (selectedShape === "cube") {
        // Draw 3D cube in isometric view
        const depth = Math.min(width, height) * 0.5;
        const x1 = Math.min(start.x, pos.x);
        const y1 = Math.min(start.y, pos.y);
        const points = [
          // Front face
          x1, y1 + depth,
          x1 + width, y1 + depth,
          x1 + width, y1 + depth + height,
          x1, y1 + depth + height,
          x1, y1 + depth,
          // Connect to back face
          x1 + depth, y1,
          x1 + width + depth, y1,
          x1 + width + depth, y1 + height,
          x1 + width, y1 + depth + height,
          NaN, NaN,
          x1 + width + depth, y1,
          x1 + width + depth, y1 + height,
          NaN, NaN,
          x1 + depth, y1,
          x1, y1 + depth,
          NaN, NaN,
          x1 + width, y1 + depth,
          x1 + width + depth, y1,
        ];
        shapeData.points = points;
      } else if (selectedShape === "cylinder") {
        // Draw cylinder with top and bottom ellipses
        const points = [];
        const steps = 50;
        const y1 = Math.min(start.y, pos.y);
        // Top ellipse
        for (let i = 0; i <= steps; i++) {
          const angle = (i / steps) * Math.PI * 2;
          points.push(centerX + (width / 2) * Math.cos(angle));
          points.push(y1 + (height * 0.15) * Math.sin(angle));
        }
        // Right side line
        points.push(NaN, NaN);
        points.push(centerX + width / 2, y1);
        points.push(centerX + width / 2, y1 + height);
        // Bottom ellipse
        points.push(NaN, NaN);
        for (let i = 0; i <= steps; i++) {
          const angle = (i / steps) * Math.PI * 2;
          points.push(centerX + (width / 2) * Math.cos(angle));
          points.push(y1 + height + (height * 0.15) * Math.sin(angle));
        }
        // Left side line
        points.push(NaN, NaN);
        points.push(centerX - width / 2, y1);
        points.push(centerX - width / 2, y1 + height);
        shapeData.points = points;
      } else if (selectedShape === "pyramid") {
        // Draw 3D pyramid in isometric view
        const x1 = Math.min(start.x, pos.x);
        const y1 = Math.min(start.y, pos.y);
        const points = [
          // Base square
          x1, y1 + height,
          x1 + width, y1 + height,
          x1 + width * 0.8, y1 + height * 0.8,
          x1 + width * 0.2, y1 + height * 0.8,
          x1, y1 + height,
          // Lines to apex
          NaN, NaN,
          x1, y1 + height,
          centerX, y1,
          NaN, NaN,
          x1 + width, y1 + height,
          centerX, y1,
          NaN, NaN,
          x1 + width * 0.8, y1 + height * 0.8,
          centerX, y1,
          NaN, NaN,
          x1 + width * 0.2, y1 + height * 0.8,
          centerX, y1,
        ];
        shapeData.points = points;
      } else if (selectedShape === "sphere") {
        // Draw sphere with latitude and longitude lines
        shapeData.circle = { x: centerX, y: centerY, radius: Math.max(width, height) / 2 };
        // Add cross lines for 3D effect
        const sphereRadius = Math.max(width, height) / 2;
        const crossLines = [
          // Horizontal middle line
          centerX - sphereRadius, centerY,
          centerX + sphereRadius, centerY,
          NaN, NaN,
          // Vertical middle line
          centerX, centerY - sphereRadius,
          centerX, centerY + sphereRadius,
          NaN, NaN,
          // Horizontal ellipse top
          ...Array.from({ length: 50 }, (_, i) => {
            const angle = (i / 50) * Math.PI * 2;
            return [
              centerX + sphereRadius * Math.cos(angle),
              centerY - sphereRadius * 0.5 + sphereRadius * 0.2 * Math.sin(angle),
            ];
          }).flat(),
          NaN, NaN,
          // Horizontal ellipse bottom
          ...Array.from({ length: 50 }, (_, i) => {
            const angle = (i / 50) * Math.PI * 2;
            return [
              centerX + sphereRadius * Math.cos(angle),
              centerY + sphereRadius * 0.5 + sphereRadius * 0.2 * Math.sin(angle),
            ];
          }).flat(),
        ];
        shapeData.points = crossLines;
      } else {
        // Default to rectangle for unknown shapes
        shapeData.rectangle = {
          x: Math.min(start.x, pos.x),
          y: Math.min(start.y, pos.y),
          width,
          height,
        };
      }

      setCurrentShape(shapeData);
      return;
    }

    // Clear shape recognition timer if moving
    if (shapeRecognitionTimerRef.current) {
      clearTimeout(shapeRecognitionTimerRef.current);
      shapeRecognitionTimerRef.current = null;
    }

    if (!currentLineRef.current) return;

    // Skip very small movements to reduce point density
    if (lastPointRef.current) {
      const dx = pos.x - lastPointRef.current.x;
      const dy = pos.y - lastPointRef.current.y;
      if (Math.sqrt(dx * dx + dy * dy) < 1.5) {
        return;
      }
    }

    // Throttle updates to ~60fps using requestAnimationFrame
    const now = performance.now();
    lastMoveTimeRef.current = now;
    lastPointRef.current = { x: pos.x, y: pos.y };

    // Update points immediately in the ref (no render)
    currentLineRef.current.points = [...currentLineRef.current.points, pos.x, pos.y];

    // Batch the React state update to the next animation frame
    if (!rafPendingRef.current) {
      rafPendingRef.current = true;
      rafIdRef.current = requestAnimationFrame(() => {
        const id = currentLineRef.current?.id;
        if (id) {
          setLines((prev) => prev.map((l) => (l.id === id && currentLineRef.current ? currentLineRef.current : l)));
        }
        rafPendingRef.current = false;
      });
    }
  };

  const handleUp = () => {
    // reset throttle refs after finishing a stroke
    lastPointRef.current = null;
    lastMoveTimeRef.current = 0;
    // Handle shape drawing completion
    if (isDrawingShape && currentShape) {
      const yLines = yArrayRef.current;
      if (yLines) {
        yLines.push([currentShape]);
      }
      setLines((prev) => [...prev, currentShape]);
      
      setIsDrawingShape(false);
      shapeStartPos.current = null;
      setCurrentShape(null);
      return;
    }

    if (!currentLineRef.current) return;

    const yLines = yArrayRef.current;
    const currentLine = currentLineRef.current;

    // Push the line to Yjs first
    if (yLines) yLines.push([currentLineRef.current]);

    // For pen tool, start shape recognition timer AFTER adding to Yjs
    if (tool === "pen" && currentLine.points.length > 10) {
      // Use a shorter delay and trigger immediately after mouse up
      shapeRecognitionTimerRef.current = window.setTimeout(() => {
        convertToShape(currentLine);
        shapeRecognitionTimerRef.current = null;
      }, 300); // Reduced to 300ms for faster response
    }

    currentLineRef.current = null;
  };

  const updateLine = (id: string, newAttrs: Partial<LineData>) => {
    const yLines = yArrayRef.current;
    if (!yLines) return;

    const index = yLines.toArray().findIndex((l: any) => l.id === id);
    if (index !== -1) {
      const oldLine = yLines.get(index);
      const newLine = { ...oldLine, ...newAttrs };

      if (yLines.doc) {
        yLines.doc.transact(() => {
          yLines.delete(index, 1);
          yLines.insert(index, [newLine]);
        });
      } else {
        yLines.delete(index, 1);
        yLines.insert(index, [newLine]);
      }
    }
  };

  return (
    <>
    <Stage
      width={isChatOpen ? window.innerWidth - 360 : window.innerWidth}
      height={window.innerHeight - 48} // leave room for toolbar
      onMouseDown={handleDown}
      onTouchStart={handleDown}
      onMouseMove={handleMove}
      onTouchMove={handleMove}
      onMouseUp={handleUp}
      onTouchEnd={handleUp}
      ref={stageRef}
      style={{ background: "#ffffff" }}
    >
      <Layer>
        {/* Render shape being drawn */}
        {currentShape && currentShape.shapeType === "rectangle" && currentShape.rectangle && (
          <Rect
            x={currentShape.rectangle.x}
            y={currentShape.rectangle.y}
            width={currentShape.rectangle.width}
            height={currentShape.rectangle.height}
            stroke={currentShape.stroke}
            strokeWidth={currentShape.strokeWidth}
            dash={[5, 5]}
          />
        )}
        {currentShape && currentShape.shapeType === "circle" && currentShape.circle && !currentShape.points && (
          <Circle
            x={currentShape.circle.x}
            y={currentShape.circle.y}
            radius={currentShape.circle.radius}
            stroke={currentShape.stroke}
            strokeWidth={currentShape.strokeWidth}
            dash={[5, 5]}
          />
        )}
        {currentShape && currentShape.shapeType === "sphere" && currentShape.circle && currentShape.points && (
          <>
            <Circle
              x={currentShape.circle.x}
              y={currentShape.circle.y}
              radius={currentShape.circle.radius}
              stroke={currentShape.stroke}
              strokeWidth={currentShape.strokeWidth}
              dash={[5, 5]}
            />
            <Line
              points={currentShape.points.filter(p => !isNaN(p))}
              stroke={currentShape.stroke}
              strokeWidth={currentShape.strokeWidth}
              dash={[5, 5]}
            />
          </>
        )}
        {currentShape && currentShape.points && currentShape.points.length > 0 && !currentShape.rectangle && !currentShape.circle && currentShape.shapeType !== "sphere" && (
          <Line
            points={currentShape.points.filter(p => !isNaN(p))}
            stroke={currentShape.stroke}
            strokeWidth={currentShape.strokeWidth}
            closed={currentShape.shapeType !== "cube" && currentShape.shapeType !== "cylinder" && currentShape.shapeType !== "pyramid"}
            dash={[5, 5]}
          />
        )}
        
        {lines.map((line) => {
          if (!line) return null;

          // Render text
          if (line.tool === 'text' && line.text && line.x !== undefined && line.y !== undefined) {
            return (
              <Text
                key={line.id}
                id={line.id}
                x={line.x}
                y={line.y}
                text={line.text}
                fontSize={line.fontSize ?? 16}
                fontFamily={line.fontFamily ?? "Arial"}
                fontStyle={line.fontStyle ?? ""}
                textDecoration={line.textDecoration ?? ""}
                fill={line.stroke ?? "black"}
                draggable={tool === "selector"}
                onClick={() => {
                  if (tool === "selector") selectShape(line.id);
                }}
                onTap={() => {
                  if (tool === "selector") selectShape(line.id);
                }}
                onDragEnd={(e) => {
                  if (tool !== "selector") return;
                  
                  const newX = e.target.x();
                  const newY = e.target.y();
                  
                  // Update local state first to prevent disappearing
                  setLines((prevLines) =>
                    prevLines.map((l) =>
                      l.id === line.id ? { ...l, x: newX, y: newY } : l
                    )
                  );
                  
                  // Then update Yjs
                  const yLines = yArrayRef.current;
                  if (!yLines) return;
                  
                  const index = yLines.toArray().findIndex((l: any) => l.id === line.id);
                  if (index !== -1) {
                    const oldLine = yLines.get(index);
                    const newLine = { ...oldLine, x: newX, y: newY };
                    if (yLines.doc) {
                      yLines.doc.transact(() => {
                        yLines.delete(index, 1);
                        yLines.insert(index, [newLine]);
                      });
                    }
                  }
                }}
              />
            );
          }

          // Render formula
          if (line.tool === 'formula' && line.formula && line.x !== undefined && line.y !== undefined) {
            return (
              <FormulaImage
                key={line.id}
                id={line.id}
                formula={line.formula}
                x={line.x}
                y={line.y}
                scaleX={line.scaleX}
                scaleY={line.scaleY}
                rotation={line.rotation}
                color={line.formulaColor}
                draggable={tool === "selector"}
                onClick={() => {
                  if (tool === "selector") selectShape(line.id);
                }}
                onTap={() => {
                  if (tool === "selector") selectShape(line.id);
                }}
                onContextMenu={(e: any) => {
                  e.evt.preventDefault();
                  const stage = stageRef.current;
                  if (!stage) return;
                  const pos = stage.getPointerPosition();
                  if (pos) {
                    setContextMenu({ x: pos.x, y: pos.y, formulaId: line.id });
                  }
                }}
                onDblClick={() => {
                  // Edit formula on double click
                  if (line.x !== undefined && line.y !== undefined) {
                    setEditingFormulaId(line.id);
                    setEditingFormulaInitial(line.formula || "");
                    setFormulaPosition({ x: line.x, y: line.y });
                    setIsAddingFormula(true);
                  }
                }}
                onDblTap={() => {
                  // Edit formula on double tap
                  if (line.x !== undefined && line.y !== undefined) {
                    setEditingFormulaId(line.id);
                    setEditingFormulaInitial(line.formula || "");
                    setFormulaPosition({ x: line.x, y: line.y });
                    setIsAddingFormula(true);
                  }
                }}
                onDragEnd={(e) => {
                  if (tool !== "selector") return;
                  
                  const newX = e.target.x();
                  const newY = e.target.y();
                  
                  // Update local state first
                  setLines((prevLines) =>
                    prevLines.map((l) =>
                      l.id === line.id ? { ...l, x: newX, y: newY } : l
                    )
                  );
                  
                  // Then update Yjs
                  const yLines = yArrayRef.current;
                  if (!yLines) return;
                  
                  const index = yLines.toArray().findIndex((l: any) => l.id === line.id);
                  if (index !== -1) {
                    const oldLine = yLines.get(index);
                    const newLine = { ...oldLine, x: newX, y: newY };
                    if (yLines.doc) {
                      yLines.doc.transact(() => {
                        yLines.delete(index, 1);
                        yLines.insert(index, [newLine]);
                      });
                    }
                  }
                }}
                onTransformEnd={(e) => {
                  const node = e.target;
                  const scaleX = node.scaleX();
                  const scaleY = node.scaleY();
                  const rotation = node.rotation();
                  
                  // Update local state
                  setLines((prevLines) =>
                    prevLines.map((l) =>
                      l.id === line.id ? { ...l, scaleX, scaleY, rotation } : l
                    )
                  );
                  
                  // Update Yjs
                  const yLines = yArrayRef.current;
                  if (!yLines) return;
                  
                  const index = yLines.toArray().findIndex((l: any) => l.id === line.id);
                  if (index !== -1) {
                    const oldLine = yLines.get(index);
                    const newLine = { ...oldLine, scaleX, scaleY, rotation };
                    if (yLines.doc) {
                      yLines.doc.transact(() => {
                        yLines.delete(index, 1);
                        yLines.insert(index, [newLine]);
                      });
                    }
                  }
                }}
              />
            );
          }

          // Render converted diagram (new format)
          if (line.tool === 'diagram' && line.diagramElements && line.x !== undefined && line.y !== undefined) {
            return (
              <ConvertedDiagramRenderer
                key={line.id}
                id={line.id}
                elements={line.diagramElements}
                x={line.x}
                y={line.y}
                scaleX={line.scaleX}
                scaleY={line.scaleY}
                rotation={line.rotation}
                draggable={tool === "selector"}
                onClick={() => {
                  if (tool === "selector") selectShape(line.id);
                }}
                onTap={() => {
                  if (tool === "selector") selectShape(line.id);
                }}
                onDragEnd={(e) => {
                  if (tool !== "selector") return;
                  
                  const newX = e.target.x();
                  const newY = e.target.y();
                  
                  // Update local state first
                  setLines((prevLines) =>
                    prevLines.map((l) =>
                      l.id === line.id ? { ...l, x: newX, y: newY } : l
                    )
                  );
                  
                  // Then update Yjs
                  const yLines = yArrayRef.current;
                  if (!yLines) return;
                  
                  const index = yLines.toArray().findIndex((l: any) => l.id === line.id);
                  if (index !== -1) {
                    const oldLine = yLines.get(index);
                    const newLine = { ...oldLine, x: newX, y: newY };
                    if (yLines.doc) {
                      yLines.doc.transact(() => {
                        yLines.delete(index, 1);
                        yLines.insert(index, [newLine]);
                      });
                    }
                  }
                }}
                onTransformEnd={(e) => {
                  const node = e.target;
                  const scaleX = node.scaleX();
                  const scaleY = node.scaleY();
                  const rotation = node.rotation();
                  
                  // Update local state
                  setLines((prevLines) =>
                    prevLines.map((l) =>
                      l.id === line.id ? { ...l, scaleX, scaleY, rotation } : l
                    )
                  );
                  
                  // Update Yjs
                  const yLines = yArrayRef.current;
                  if (!yLines) return;
                  
                  const index = yLines.toArray().findIndex((l: any) => l.id === line.id);
                  if (index !== -1) {
                    const oldLine = yLines.get(index);
                    const newLine = { ...oldLine, scaleX, scaleY, rotation };
                    if (yLines.doc) {
                      yLines.doc.transact(() => {
                        yLines.delete(index, 1);
                        yLines.insert(index, [newLine]);
                      });
                    }
                  }
                }}
              />
            );
          }

          // Render perfect shapes
          if (line.shapeType === 'circle' && line.circle && !line.points) {
            return (
              <Circle
                key={line.id}
                id={line.id}
                x={line.circle.x}
                y={line.circle.y}
                radius={line.circle.radius}
                stroke={line.stroke ?? "black"}
                strokeWidth={line.strokeWidth ?? 2}
                draggable={tool === "selector"}
                onClick={() => {
                  if (tool === "selector") selectShape(line.id);
                }}
                onTap={() => {
                  if (tool === "selector") selectShape(line.id);
                }}
              />
            );
          }

          // Render sphere (circle with detail lines)
          if (line.shapeType === 'sphere' && line.circle && line.points) {
            return (
              <React.Fragment key={line.id}>
                <Circle
                  key={`${line.id}-circle`}
                  id={line.id}
                  x={line.circle.x}
                  y={line.circle.y}
                  radius={line.circle.radius}
                  stroke={line.stroke ?? "black"}
                  strokeWidth={line.strokeWidth ?? 2}
                  draggable={tool === "selector"}
                  onClick={() => {
                    if (tool === "selector") selectShape(line.id);
                  }}
                  onTap={() => {
                    if (tool === "selector") selectShape(line.id);
                  }}
                />
                <Line
                  key={`${line.id}-details`}
                  points={line.points.filter(p => !isNaN(p))}
                  stroke={line.stroke ?? "black"}
                  strokeWidth={line.strokeWidth ?? 2}
                  draggable={tool === "selector"}
                />
              </React.Fragment>
            );
          }

          if (line.shapeType === 'rectangle' && line.rectangle) {
            return (
              <Rect
                key={line.id}
                id={line.id}
                x={line.rectangle.x}
                y={line.rectangle.y}
                width={line.rectangle.width}
                height={line.rectangle.height}
                stroke={line.stroke ?? "black"}
                strokeWidth={line.strokeWidth ?? 2}
                draggable={tool === "selector"}
                onClick={() => {
                  if (tool === "selector") selectShape(line.id);
                }}
                onTap={() => {
                  if (tool === "selector") selectShape(line.id);
                }}
              />
            );
          }

          // Render polygon shapes (triangle, pentagon, hexagon, star, arrow, heart, diamond, cube, cylinder, pyramid)
          if (line.shapeType && line.shapeType !== 'circle' && line.shapeType !== 'rectangle' && line.shapeType !== 'line' && line.shapeType !== 'sphere' && line.points && line.points.length > 0) {
            const is3DShape = line.shapeType === "cube" || line.shapeType === "cylinder" || line.shapeType === "pyramid";
            
            return (
              <Line
                key={line.id}
                id={line.id}
                points={line.points.filter(p => !isNaN(p))}
                stroke={line.stroke ?? "black"}
                strokeWidth={line.strokeWidth ?? 2}
                closed={!is3DShape}
                draggable={tool === "selector"}
                onClick={() => {
                  if (tool === "selector") selectShape(line.id);
                }}
                onDblClick={() => {
                  // Show 3D viewer for 3D shapes on double-click
                  if (is3DShape && line.points && line.points.length >= 2) {
                    const validPoints = line.points.filter(p => !isNaN(p));
                    const minX = Math.min(...validPoints.filter((_, i) => i % 2 === 0));
                    const minY = Math.min(...validPoints.filter((_, i) => i % 2 === 1));
                    const maxX = Math.max(...validPoints.filter((_, i) => i % 2 === 0));
                    const maxY = Math.max(...validPoints.filter((_, i) => i % 2 === 1));
                    setActive3DShape({
                      id: line.id,
                      type: line.shapeType ?? "cube",
                      x: minX,
                      y: minY,
                      width: maxX - minX,
                      height: maxY - minY,
                      color: line.stroke ?? "black",
                    });
                  }
                }}
                onTap={() => {
                  if (tool === "selector") selectShape(line.id);
                }}
                onDblTap={() => {
                  if (is3DShape && line.points && line.points.length >= 2) {
                    const validPoints = line.points.filter(p => !isNaN(p));
                    const minX = Math.min(...validPoints.filter((_, i) => i % 2 === 0));
                    const minY = Math.min(...validPoints.filter((_, i) => i % 2 === 1));
                    const maxX = Math.max(...validPoints.filter((_, i) => i % 2 === 0));
                    const maxY = Math.max(...validPoints.filter((_, i) => i % 2 === 1));
                    setActive3DShape({
                      id: line.id,
                      type: line.shapeType ?? "cube",
                      x: minX,
                      y: minY,
                      width: maxX - minX,
                      height: maxY - minY,
                      color: line.stroke ?? "black",
                    });
                  }
                }}
                onDragEnd={(e) => {
                  updateLine(line.id, { x: e.target.x(), y: e.target.y() });
                }}
              />
            );
          }

          // Render lines (including freehand and straight lines)
          if (!Array.isArray(line.points) || line.points.length < 2) return null;

          const drawingTools = ["pencil", "pen", "eraser"];
          if (!line.tool || !drawingTools.includes(line.tool)) return null;

          return (
            <Line
              key={line.id}
              points={line.points}
              stroke={line.tool === "eraser" ? "rgba(0,0,0,1)" : (line.stroke ?? "black")}
              strokeWidth={line.strokeWidth ?? 2}
              tension={line.shapeType === 'line' ? 0 : 0.5}
              lineCap="round"
              lineJoin="round"
              globalCompositeOperation={line.tool === "eraser" ? "destination-out" : "source-over"}
              id={line.id}
              draggable={tool === "selector"}
              onClick={() => {
                if (tool === "selector") selectShape(line.id);
              }}
              onTap={() => {
                if (tool === "selector") selectShape(line.id);
              }}
              onDragEnd={(e) => {
                updateLine(line.id, { x: e.target.x(), y: e.target.y() });
              }}
              onTransformEnd={(e) => {
                const node = e.target;
                updateLine(line.id, {
                  x: node.x(),
                  y: node.y(),
                  scaleX: node.scaleX(),
                  scaleY: node.scaleY(),
                  rotation: node.rotation(),
                });
              }}
              x={line.x}
              y={line.y}
              scaleX={line.scaleX}
              scaleY={line.scaleY}
              rotation={line.rotation}
            />
          );
        })}
        {selectedId && (
          <Transformer
            ref={trRef}
            boundBoxFunc={(oldBox, newBox) => {
              // limit resize
              if (newBox.width < 5 || newBox.height < 5) {
                return oldBox;
              }
              return newBox;
            }}
          />
        )}
      </Layer>

    </Stage>
    
    {/* Text Input Dialog */}
    {isAddingText && textPosition && (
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
          onClick={() => {
            setIsAddingText(false);
            setTextPosition(null);
            setEditingText("");
          }}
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
            padding: "24px",
            display: "flex",
            flexDirection: "column",
            gap: "16px",
          }}
          onClick={(e) => e.stopPropagation()}
        >
          {/* Header */}
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
            <h3 style={{ margin: 0, fontSize: "18px", fontWeight: 600, color: "#1f2937" }}>Add Text</h3>
            <button
              onClick={() => {
                setIsAddingText(false);
                setTextPosition(null);
                setEditingText("");
              }}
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

          {/* Preview */}
          <div style={{ 
            padding: "12px", 
            background: "#f9fafb", 
            borderRadius: "8px",
            minHeight: "60px",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}>
            <span style={{
              fontSize: fontSize + "px",
              fontFamily,
              fontStyle: fontStyle.includes("italic") ? "italic" : "normal",
              fontWeight: fontStyle.includes("bold") ? "bold" : "normal",
              textDecoration,
              color: strokeColor,
            }}>
              {editingText || "Type your text below..."}
            </span>
          </div>

          {/* Textarea */}
          <textarea
            ref={textareaRef}
            value={editingText}
            onChange={(e) => setEditingText(e.target.value)}
            placeholder="Enter your text here..."
            autoFocus
            style={{
              width: "100%",
              minHeight: "120px",
              fontSize: "14px",
              fontFamily: "system-ui, -apple-system, sans-serif",
              padding: "12px",
              border: "1px solid #e5e7eb",
              borderRadius: "8px",
              outline: "none",
              resize: "vertical",
              transition: "border-color 0.2s",
            }}
            onFocus={(e) => (e.currentTarget.style.borderColor = "#3b82f6")}
            onBlur={(e) => (e.currentTarget.style.borderColor = "#e5e7eb")}
            onKeyDown={(e) => {
              if (e.key === "Escape") {
                setIsAddingText(false);
                setTextPosition(null);
                setEditingText("");
              }
            }}
          />

          {/* Actions */}
          <div style={{ display: "flex", gap: "12px", justifyContent: "flex-end" }}>
            <button
              onClick={() => {
                setIsAddingText(false);
                setTextPosition(null);
                setEditingText("");
              }}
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
              onClick={() => {
                if (editingText.trim()) {
                  const id = uuidv4();
                  const textData: LineData = {
                    id,
                    points: [],
                    tool: "text",
                    text: editingText,
                    x: textPosition.x,
                    y: textPosition.y,
                    stroke: strokeColor,
                    fontSize,
                    fontFamily,
                    fontStyle,
                    textDecoration,
                  };
                  const yLines = yArrayRef.current;
                  if (yLines) yLines.push([textData]);
                  setLines((prev) => [...prev, textData]);
                }
                setIsAddingText(false);
                setTextPosition(null);
                setEditingText("");
              }}
              disabled={!editingText.trim()}
              style={{
                padding: "8px 16px",
                background: editingText.trim() ? "#1f2937" : "#e5e7eb",
                border: "none",
                borderRadius: "8px",
                fontSize: "14px",
                fontWeight: 500,
                color: editingText.trim() ? "white" : "#9ca3af",
                cursor: editingText.trim() ? "pointer" : "not-allowed",
                transition: "all 0.2s",
              }}
              onMouseEnter={(e) => {
                if (editingText.trim()) {
                  e.currentTarget.style.background = "#374151";
                }
              }}
              onMouseLeave={(e) => {
                if (editingText.trim()) {
                  e.currentTarget.style.background = "#1f2937";
                }
              }}
            >
              Add Text
            </button>
          </div>
        </div>
      </>
    )}
    
    {/* 3D Shape Viewer */}
    {active3DShape && (
      <Shape3D
        shapeType={active3DShape.type as "cube" | "sphere" | "cylinder" | "pyramid"}
        x={active3DShape.x}
        y={active3DShape.y}
        width={active3DShape.width}
        height={active3DShape.height}
        color={active3DShape.color}
        onClose={() => setActive3DShape(null)}
      />
    )}
    
    {/* Formula Context Menu */}
    {contextMenu && (
      <>
        {/* Backdrop */}
        <div
          style={{
            position: "fixed",
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            zIndex: 999,
          }}
          onClick={() => setContextMenu(null)}
          onContextMenu={(e) => {
            e.preventDefault();
            setContextMenu(null);
          }}
        />
        
        {/* Context Menu */}
        <div
          style={{
            position: "fixed",
            left: contextMenu.x,
            top: contextMenu.y,
            background: "white",
            borderRadius: "8px",
            boxShadow: "0 4px 12px rgba(0, 0, 0, 0.15)",
            border: "1px solid #e5e7eb",
            zIndex: 1000,
            minWidth: "180px",
            overflow: "hidden",
          }}
        >
          {/* Edit Option */}
          <button
            onClick={() => {
              const formula = lines.find((l) => l.id === contextMenu.formulaId);
              if (formula && formula.formula) {
                setEditingFormulaId(contextMenu.formulaId);
                setEditingFormulaInitial(formula.formula);
                setFormulaPosition({ x: formula.x || 0, y: formula.y || 0 });
                setIsAddingFormula(true);
              }
              setContextMenu(null);
            }}
            style={{
              width: "100%",
              padding: "10px 16px",
              background: "white",
              border: "none",
              textAlign: "left",
              cursor: "pointer",
              fontSize: "14px",
              color: "#374151",
              display: "flex",
              alignItems: "center",
              gap: "10px",
              transition: "background 0.2s",
            }}
            onMouseEnter={(e) => (e.currentTarget.style.background = "#f3f4f6")}
            onMouseLeave={(e) => (e.currentTarget.style.background = "white")}
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
              <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
            </svg>
            Edit Formula
          </button>
          
          {/* Color Options */}
          <div style={{ padding: "8px 16px", borderTop: "1px solid #e5e7eb" }}>
            <div style={{ fontSize: "12px", color: "#6b7280", marginBottom: "8px", fontWeight: 600 }}>Color</div>
            <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
              {["#000000", "#ef4444", "#3b82f6", "#10b981", "#f59e0b", "#8b5cf6", "#ec4899"].map((color) => (
                <button
                  key={color}
                  onClick={() => {
                    // Update formula color
                    setLines((prevLines) =>
                      prevLines.map((l) =>
                        l.id === contextMenu.formulaId ? { ...l, formulaColor: color } : l
                      )
                    );
                    
                    const yLines = yArrayRef.current;
                    if (yLines) {
                      const index = yLines.toArray().findIndex((l: any) => l.id === contextMenu.formulaId);
                      if (index !== -1) {
                        const oldLine = yLines.get(index);
                        const newLine = { ...oldLine, formulaColor: color };
                        if (yLines.doc) {
                          yLines.doc.transact(() => {
                            yLines.delete(index, 1);
                            yLines.insert(index, [newLine]);
                          });
                        }
                      }
                    }
                    
                    setContextMenu(null);
                  }}
                  style={{
                    width: "24px",
                    height: "24px",
                    borderRadius: "4px",
                    background: color,
                    border: "2px solid #e5e7eb",
                    cursor: "pointer",
                    transition: "transform 0.2s",
                  }}
                  onMouseEnter={(e) => (e.currentTarget.style.transform = "scale(1.1)")}
                  onMouseLeave={(e) => (e.currentTarget.style.transform = "scale(1)")}
                />
              ))}
            </div>
          </div>
        </div>
      </>
    )}
    
    {/* Formula Dialog */}
    {isAddingFormula && formulaPosition && (
      <FormulaDialog
        initialFormula={editingFormulaInitial}
        initialColor={editingFormulaId ? lines.find(l => l.id === editingFormulaId)?.formulaColor || "#000000" : "#000000"}
        onInsert={(formula, color) => {
          if (editingFormulaId) {
            // Update existing formula
            setLines((prevLines) =>
              prevLines.map((l) =>
                l.id === editingFormulaId ? { ...l, formula, formulaColor: color } : l
              )
            );
            
            const yLines = yArrayRef.current;
            if (yLines) {
              const index = yLines.toArray().findIndex((l: any) => l.id === editingFormulaId);
              if (index !== -1) {
                const oldLine = yLines.get(index);
                const newLine = { ...oldLine, formula, formulaColor: color };
                if (yLines.doc) {
                  yLines.doc.transact(() => {
                    yLines.delete(index, 1);
                    yLines.insert(index, [newLine]);
                  });
                }
              }
            }
          } else {
            // Add new formula
            const id = uuidv4();
            const formulaData: LineData = {
              id,
              points: [],
              tool: "formula",
              formula,
              formulaColor: color,
              x: formulaPosition.x,
              y: formulaPosition.y,
              scaleX: 1,
              scaleY: 1,
              rotation: 0,
              stroke: strokeColor,
            };
            const yLines = yArrayRef.current;
            if (yLines) yLines.push([formulaData]);
            setLines((prev) => [...prev, formulaData]);
          }
          
          setIsAddingFormula(false);
          setFormulaPosition(null);
          setEditingFormulaId(null);
          setEditingFormulaInitial("");
        }}
        onClose={() => {
          setIsAddingFormula(false);
          setFormulaPosition(null);
          setEditingFormulaId(null);
          setEditingFormulaInitial("");
        }}
      />
    )}
    
    {/* Diagram Library */}
    {isAddingDiagram && diagramPosition && (
      <DiagramLibrary
        onInsert={(convertedDiagram: ConvertedDiagram) => {
          // Create a group container for the diagram
          const id = uuidv4();
          const diagramData: LineData = {
            id,
            points: [],
            tool: "diagram",
            diagramElements: convertedDiagram.elements,
            diagramBounds: {
              width: convertedDiagram.width,
              height: convertedDiagram.height
            },
            x: diagramPosition.x,
            y: diagramPosition.y,
            scaleX: 1,
            scaleY: 1,
            rotation: 0,
            stroke: strokeColor,
          };
          const yLines = yArrayRef.current;
          if (yLines) yLines.push([diagramData]);
          setLines((prev) => [...prev, diagramData]);
          
          setIsAddingDiagram(false);
          setDiagramPosition(null);
        }}
        onClose={() => {
          setIsAddingDiagram(false);
          setDiagramPosition(null);
        }}
      />
    )}
    </>
  );
});

Canvas.displayName = 'Canvas';

export default Canvas;
