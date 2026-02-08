'use client';

import { NodeViewWrapper } from '@tiptap/react';
import type { NodeViewProps } from '@tiptap/react';
import { useCallback, useRef, useState } from 'react';

export function ImageNodeView({ node, updateAttributes, selected }: NodeViewProps) {
  const { src, alt, width } = node.attrs;
  const [isResizing, setIsResizing] = useState(false);
  const imgRef = useRef<HTMLImageElement>(null);
  const startXRef = useRef(0);
  const startWidthRef = useRef(0);

  const handleResizeStart = useCallback(
    (e: React.MouseEvent, direction: 'left' | 'right') => {
      e.preventDefault();
      e.stopPropagation();
      setIsResizing(true);

      const img = imgRef.current;
      if (!img) return;

      startXRef.current = e.clientX;
      startWidthRef.current = img.offsetWidth;

      const handleMouseMove = (moveEvent: MouseEvent) => {
        const diff = moveEvent.clientX - startXRef.current;
        const delta = direction === 'right' ? diff : -diff;
        const newWidth = Math.max(100, startWidthRef.current + delta);
        updateAttributes({ width: `${newWidth}px` });
      };

      const handleMouseUp = () => {
        setIsResizing(false);
        document.removeEventListener('mousemove', handleMouseMove);
        document.removeEventListener('mouseup', handleMouseUp);
      };

      document.addEventListener('mousemove', handleMouseMove);
      document.addEventListener('mouseup', handleMouseUp);
    },
    [updateAttributes]
  );

  return (
    <NodeViewWrapper className={`image-wrapper ${selected ? 'selected' : ''}`} data-drag-handle>
      <div className="image-container">
        <div
          className="resize-handle resize-handle-left"
          onMouseDown={(e) => handleResizeStart(e, 'left')}
        />
        <img
          ref={imgRef}
          src={src}
          alt={alt || ''}
          style={{ width: width || undefined }}
          draggable={false}
          className={isResizing ? 'resizing' : ''}
        />
        <div
          className="resize-handle resize-handle-right"
          onMouseDown={(e) => handleResizeStart(e, 'right')}
        />
      </div>
    </NodeViewWrapper>
  );
}
