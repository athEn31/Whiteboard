import { useEffect, useRef, useState } from "react";
import { Image as KonvaImage } from "react-konva";
import katex from "katex";
import html2canvas from "html2canvas";

type FormulaImageProps = {
  id: string;
  formula: string;
  x: number;
  y: number;
  scaleX?: number;
  scaleY?: number;
  rotation?: number;
  color?: string;
  draggable?: boolean;
  onClick?: () => void;
  onTap?: () => void;
  onDragEnd?: (e: any) => void;
  onDblClick?: () => void;
  onDblTap?: () => void;
  onTransformEnd?: (e: any) => void;
  onContextMenu?: (e: any) => void;
};

export default function FormulaImage({
  id,
  formula,
  x,
  y,
  scaleX = 1,
  scaleY = 1,
  rotation = 0,
  color = "#000000",
  draggable = false,
  onClick,
  onTap,
  onDragEnd,
  onDblClick,
  onDblTap,
  onTransformEnd,
  onContextMenu,
}: FormulaImageProps) {
  const [image, setImage] = useState<HTMLImageElement | null>(null);
  const imageRef = useRef<any>(null);

  useEffect(() => {
    let mounted = true;
    
    // Create a temporary DOM element to render the formula
    const container = document.createElement("div");
    container.style.position = "absolute";
    container.style.left = "-9999px";
    container.style.top = "-9999px";
    container.style.background = "transparent";
    container.style.padding = "20px";
    container.style.fontSize = "28px";
    container.style.color = color;
    
    // Add KaTeX CSS link if not already present
    if (!document.querySelector('link[href*="katex.min.css"]')) {
      const link = document.createElement('link');
      link.rel = 'stylesheet';
      link.href = 'https://cdn.jsdelivr.net/npm/katex@0.16.9/dist/katex.min.css';
      document.head.appendChild(link);
    }
    
    document.body.appendChild(container);

    try {
      // Render the formula using KaTeX
      katex.render(formula, container, {
        displayMode: true,
        throwOnError: false,
        output: "html",
      });

      // Wait a bit for fonts and styles to load, then convert to canvas
      setTimeout(() => {
        if (!mounted || !document.body.contains(container)) return;
        
        html2canvas(container, {
          backgroundColor: null, // Transparent background
          scale: 2, // Higher quality
          logging: false,
          useCORS: true,
          allowTaint: true,
        }).then((sourceCanvas) => {
          if (!mounted) {
            if (document.body.contains(container)) {
              document.body.removeChild(container);
            }
            return;
          }
          
          // Create a new canvas with transparency
          const finalCanvas = document.createElement('canvas');
          finalCanvas.width = sourceCanvas.width;
          finalCanvas.height = sourceCanvas.height;
          const ctx = finalCanvas.getContext('2d', { alpha: true });
          
          if (ctx) {
            // Clear canvas to make it transparent
            ctx.clearRect(0, 0, finalCanvas.width, finalCanvas.height);
            
            // Draw the rendered formula
            ctx.drawImage(sourceCanvas, 0, 0);
          }
          
          const img = new Image();
          img.onload = () => {
            if (mounted) {
              setImage(img);
            }
          };
          img.onerror = (error) => {
            console.error("Error loading formula image:", error);
          };
          // Use PNG format which supports transparency
          img.src = finalCanvas.toDataURL("image/png");
          
          // Cleanup
          if (document.body.contains(container)) {
            document.body.removeChild(container);
          }
        }).catch((error) => {
          console.error("Error rendering formula with html2canvas:", error);
          if (document.body.contains(container)) {
            document.body.removeChild(container);
          }
        });
      }, 200);
    } catch (error) {
      console.error("Error rendering formula with KaTeX:", error);
      if (document.body.contains(container)) {
        document.body.removeChild(container);
      }
    }
    
    return () => {
      mounted = false;
    };
  }, [formula, color]);

  return image ? (
    <KonvaImage
      ref={imageRef}
      id={id}
      image={image}
      x={x}
      y={y}
      scaleX={scaleX}
      scaleY={scaleY}
      rotation={rotation}
      draggable={draggable}
      onClick={onClick}
      onTap={onTap}
      onDragEnd={onDragEnd}
      onDblClick={onDblClick}
      onDblTap={onDblTap}
      onTransformEnd={onTransformEnd}
      onContextMenu={onContextMenu}
    />
  ) : null;
}
