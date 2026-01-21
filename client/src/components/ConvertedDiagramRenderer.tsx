// Render converted Excalidraw diagrams as Konva elements

import React from 'react';
import { Group, Rect, Ellipse, Line, Arrow, Text as KonvaText } from 'react-konva';
import type { KonvaElement } from '../lib/diagramTypes';

interface ConvertedDiagramRendererProps {
  id: string;
  elements: KonvaElement[];
  x: number;
  y: number;
  scaleX?: number;
  scaleY?: number;
  rotation?: number;
  draggable?: boolean;
  onClick?: () => void;
  onTap?: () => void;
  onDragEnd?: (e: any) => void;
  onTransformEnd?: (e: any) => void;
}

export const ConvertedDiagramRenderer: React.FC<ConvertedDiagramRendererProps> = ({
  id,
  elements,
  x,
  y,
  scaleX = 1,
  scaleY = 1,
  rotation = 0,
  draggable = false,
  onClick,
  onTap,
  onDragEnd,
  onTransformEnd,
}) => {
  return (
    <Group
      id={id}
      x={x}
      y={y}
      scaleX={scaleX}
      scaleY={scaleY}
      rotation={rotation}
      draggable={draggable}
      onClick={onClick}
      onTap={onTap}
      onDragEnd={onDragEnd}
      onTransformEnd={onTransformEnd}
    >
      {elements.map((element) => {
        switch (element.type) {
          case 'rect':
            return (
              <Rect
                key={element.id}
                x={element.x}
                y={element.y}
                width={element.width}
                height={element.height}
                stroke={element.stroke}
                fill={element.fill}
                strokeWidth={element.strokeWidth}
                rotation={element.rotation}
                opacity={element.opacity}
                dash={element.dash}
                listening={false}
              />
            );

          case 'ellipse':
            return (
              <Ellipse
                key={element.id}
                x={element.x + (element.width || 0) / 2}
                y={element.y + (element.height || 0) / 2}
                radiusX={(element.width || 0) / 2}
                radiusY={(element.height || 0) / 2}
                stroke={element.stroke}
                fill={element.fill}
                strokeWidth={element.strokeWidth}
                rotation={element.rotation}
                opacity={element.opacity}
                dash={element.dash}
                listening={false}
              />
            );

          case 'line':
            return (
              <Line
                key={element.id}
                x={element.x}
                y={element.y}
                points={element.points || []}
                stroke={element.stroke}
                fill={element.fill}
                strokeWidth={element.strokeWidth}
                rotation={element.rotation}
                opacity={element.opacity}
                dash={element.dash}
                closed={!!element.fill}
                listening={false}
              />
            );

          case 'arrow':
            return (
              <Arrow
                key={element.id}
                x={element.x}
                y={element.y}
                points={element.points || []}
                stroke={element.stroke}
                strokeWidth={element.strokeWidth}
                rotation={element.rotation}
                opacity={element.opacity}
                dash={element.dash}
                pointerAtBeginning={element.pointerAtBeginning}
                pointerAtEnding={element.pointerAtEnding}
                listening={false}
              />
            );

          case 'text':
            return (
              <KonvaText
                key={element.id}
                x={element.x}
                y={element.y}
                text={element.text || ''}
                fontSize={element.fontSize}
                fontFamily={element.fontFamily}
                fill={element.stroke}
                width={element.width}
                height={element.height}
                align={element.align as any}
                verticalAlign={element.verticalAlign as any}
                rotation={element.rotation}
                opacity={element.opacity}
                listening={false}
              />
            );

          default:
            return null;
        }
      })}
    </Group>
  );
};
