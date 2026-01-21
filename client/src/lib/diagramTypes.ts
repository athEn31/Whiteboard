// Diagram metadata and Excalidraw type definitions

export interface DiagramMetadata {
  id: string;
  title: string;
  description: string;
  category: DiagramCategory;
  tags: string[];
  thumbnailPath: string;
  excalidrawPath: string;
  author?: string;
  created?: string;
  modified?: string;
}

export type DiagramCategory = 'Physics' | 'Chemistry' | 'Math' | 'Biology' | 'Engineering';

export interface ExcalidrawElement {
  type: 'rectangle' | 'ellipse' | 'diamond' | 'arrow' | 'line' | 'text' | 'freedraw';
  id: string;
  x: number;
  y: number;
  width: number;
  height: number;
  angle: number;
  strokeColor: string;
  backgroundColor: string;
  fillStyle: 'hachure' | 'cross-hatch' | 'solid';
  strokeWidth: number;
  strokeStyle: 'solid' | 'dashed' | 'dotted';
  roughness: number;
  opacity: number;
  groupIds: string[];
  roundness?: { type: number };
  seed: number;
  version: number;
  versionNonce: number;
  isDeleted: boolean;
  boundElements: any[] | null;
  updated: number;
  link: string | null;
  locked: boolean;
  // Text-specific
  text?: string;
  fontSize?: number;
  fontFamily?: number;
  textAlign?: 'left' | 'center' | 'right';
  verticalAlign?: 'top' | 'middle' | 'bottom';
  baseline?: number;
  // Arrow-specific
  startBinding?: { elementId: string; focus: number; gap: number } | null;
  endBinding?: { elementId: string; focus: number; gap: number } | null;
  points?: [number, number][];
  lastCommittedPoint?: [number, number] | null;
  startArrowhead?: string | null;
  endArrowhead?: string | null;
}

export interface ExcalidrawScene {
  type: 'excalidraw';
  version: number;
  source: string;
  elements: ExcalidrawElement[];
  appState: {
    gridSize: number | null;
    viewBackgroundColor: string;
  };
  files: Record<string, any>;
}

export interface ConvertedDiagram {
  elements: KonvaElement[];
  width: number;
  height: number;
  bounds: {
    minX: number;
    minY: number;
    maxX: number;
    maxY: number;
  };
}

export interface KonvaElement {
  id: string;
  type: 'rect' | 'ellipse' | 'line' | 'arrow' | 'text';
  x: number;
  y: number;
  width?: number;
  height?: number;
  stroke: string;
  fill: string;
  strokeWidth: number;
  rotation: number;
  opacity: number;
  dash?: number[];
  // Text-specific
  text?: string;
  fontSize?: number;
  fontFamily?: string;
  align?: string;
  verticalAlign?: string;
  // Arrow/Line-specific
  points?: number[];
  pointerAtBeginning?: boolean;
  pointerAtEnding?: boolean;
}
