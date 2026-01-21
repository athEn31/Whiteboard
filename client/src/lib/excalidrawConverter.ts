// Excalidraw to Konva converter

import type { ExcalidrawScene, ExcalidrawElement, ConvertedDiagram, KonvaElement } from './diagramTypes';

export class ExcalidrawConverter {
  /**
   * Convert Excalidraw scene to Konva-compatible elements
   */
  static convertScene(scene: ExcalidrawScene): ConvertedDiagram {
    const elements: KonvaElement[] = [];
    let minX = Infinity, minY = Infinity;
    let maxX = -Infinity, maxY = -Infinity;

    scene.elements.forEach((element) => {
      if (element.isDeleted) return;

      const converted = this.convertElement(element);
      if (converted) {
        elements.push(converted);

        // Calculate bounds
        const bounds = this.getElementBounds(element);
        minX = Math.min(minX, bounds.minX);
        minY = Math.min(minY, bounds.minY);
        maxX = Math.max(maxX, bounds.maxX);
        maxY = Math.max(maxY, bounds.maxY);
      }
    });

    const width = maxX - minX;
    const height = maxY - minY;

    // Normalize positions to start from (0, 0)
    elements.forEach((element) => {
      element.x -= minX;
      element.y -= minY;
    });

    return {
      elements,
      width: width || 100,
      height: height || 100,
      bounds: { minX, minY, maxX, maxY }
    };
  }

  /**
   * Convert single Excalidraw element to Konva element
   */
  private static convertElement(element: ExcalidrawElement): KonvaElement | null {
    const baseProps = {
      id: element.id,
      x: element.x,
      y: element.y,
      stroke: element.strokeColor,
      fill: element.backgroundColor === 'transparent' ? '' : element.backgroundColor,
      strokeWidth: element.strokeWidth,
      rotation: (element.angle * 180) / Math.PI, // Convert radians to degrees
      opacity: element.opacity / 100,
      dash: this.getStrokeDash(element.strokeStyle, element.strokeWidth)
    };

    switch (element.type) {
      case 'rectangle':
        return {
          ...baseProps,
          type: 'rect',
          width: element.width,
          height: element.height
        };

      case 'ellipse':
        return {
          ...baseProps,
          type: 'ellipse',
          width: element.width,
          height: element.height
        };

      case 'diamond':
        // Convert diamond to line (4 points forming diamond)
        const hw = element.width / 2;
        const hh = element.height / 2;
        return {
          ...baseProps,
          type: 'line',
          points: [hw, 0, element.width, hh, hw, element.height, 0, hh, hw, 0],
          fill: element.backgroundColor === 'transparent' ? '' : element.backgroundColor
        };

      case 'arrow':
      case 'line':
        if (!element.points || element.points.length < 2) return null;
        
        const points = element.points.flat();
        return {
          ...baseProps,
          type: element.type === 'arrow' ? 'arrow' : 'line',
          points,
          pointerAtBeginning: element.startArrowhead !== null,
          pointerAtEnding: element.endArrowhead !== null
        };

      case 'text':
        return {
          ...baseProps,
          type: 'text',
          text: element.text || '',
          fontSize: element.fontSize || 20,
          fontFamily: this.getFontFamily(element.fontFamily),
          align: element.textAlign || 'left',
          verticalAlign: element.verticalAlign || 'top',
          width: element.width,
          height: element.height
        };

      case 'freedraw':
        // Convert freedraw to line
        if (!element.points || element.points.length < 2) return null;
        return {
          ...baseProps,
          type: 'line',
          points: element.points.flat()
        };

      default:
        console.warn(`Unsupported element type: ${element.type}`);
        return null;
    }
  }

  /**
   * Calculate bounding box for element
   */
  private static getElementBounds(element: ExcalidrawElement) {
    let minX = element.x;
    let minY = element.y;
    let maxX = element.x + element.width;
    let maxY = element.y + element.height;

    if (element.points && element.points.length > 0) {
      element.points.forEach(([px, py]) => {
        minX = Math.min(minX, element.x + px);
        minY = Math.min(minY, element.y + py);
        maxX = Math.max(maxX, element.x + px);
        maxY = Math.max(maxY, element.y + py);
      });
    }

    return { minX, minY, maxX, maxY };
  }

  /**
   * Convert stroke style to Konva dash array
   */
  private static getStrokeDash(style: string, strokeWidth: number): number[] | undefined {
    switch (style) {
      case 'dashed':
        return [strokeWidth * 4, strokeWidth * 2];
      case 'dotted':
        return [strokeWidth, strokeWidth * 2];
      default:
        return undefined;
    }
  }

  /**
   * Convert Excalidraw font family to CSS font family
   */
  private static getFontFamily(family?: number): string {
    switch (family) {
      case 1: return 'Arial, sans-serif';
      case 2: return 'Courier New, monospace';
      case 3: return 'Georgia, serif';
      default: return 'Arial, sans-serif';
    }
  }

  /**
   * Load and convert Excalidraw file from URL
   */
  static async loadAndConvert(url: string): Promise<ConvertedDiagram> {
    const response = await fetch(url);
    const scene: ExcalidrawScene = await response.json();
    return this.convertScene(scene);
  }
}
