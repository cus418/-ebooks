import React, { useState, useRef, useLayoutEffect, useEffect } from 'react';
import { ContentBlock, ContentType } from '../types';
import EditableBlock from './ContentBlock';

interface EditorCanvasProps {
  content: ContentBlock[];
  onContentChange: (id: string, value: string) => void;
  onAddBlock: (type: ContentType, index: number) => void;
  onMoveBlock: (dragIndex: number, hoverIndex: number) => void;
  onDeleteBlock: (id: string) => void;
  activeBlockId: string | null;
  setActiveBlockId: (id: string | null) => void;
  onSetLink: (sourceId: string, targetId: string) => void;
  onRemoveLink: (blockId: string) => void;
}

const EditorCanvas: React.FC<EditorCanvasProps> = ({ 
  content, onContentChange, onAddBlock, onMoveBlock, onDeleteBlock, activeBlockId, setActiveBlockId, onSetLink, onRemoveLink 
}) => {
  const dragItem = useRef<number | null>(null);
  const dragOverItem = useRef<number | null>(null);
  const [linkingSourceId, setLinkingSourceId] = useState<string | null>(null);
  const blockRefs = useRef<{ [id: string]: HTMLDivElement | null }>({});
  const canvasRef = useRef<HTMLDivElement | null>(null);
  const [lines, setLines] = useState<Array<{ key: string; x1: number; y1: number; x2: number; y2: number }>>([]);

  useLayoutEffect(() => {
    if (!canvasRef.current) return;
    const canvasRect = canvasRef.current.getBoundingClientRect();
    const newLines: Array<{ key: string; x1: number; y1: number; x2: number; y2: number }> = [];

    content.forEach(block => {
      if (block.linkedBlockId) {
        const sourceEl = blockRefs.current[block.id];
        const targetEl = blockRefs.current[block.linkedBlockId];

        if (sourceEl && targetEl) {
          const sourceRect = sourceEl.getBoundingClientRect();
          const targetRect = targetEl.getBoundingClientRect();
          
          const isSourceAbove = sourceRect.top < targetRect.top;
          
          const sourceY = isSourceAbove ? sourceRect.bottom : sourceRect.top;
          const targetY = isSourceAbove ? targetRect.top : targetRect.bottom;

          newLines.push({
            key: `${block.id}-${block.linkedBlockId}`,
            x1: sourceRect.left + sourceRect.width / 2 - canvasRect.left,
            y1: sourceY - canvasRect.top,
            x2: targetRect.left + targetRect.width / 2 - canvasRect.left,
            y2: targetY - canvasRect.top,
          });
        }
      }
    });

    if (JSON.stringify(newLines) !== JSON.stringify(lines)) {
      setLines(newLines);
    }
  }, [content, lines]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setLinkingSourceId(null);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  const handleToggleLink = (sourceId: string, isLinked: boolean, type: ContentType) => {
    if (type !== ContentType.IMAGE) {
      alert("Only image blocks can be linked to text blocks.");
      return;
    }
    if (isLinked) {
      onRemoveLink(sourceId);
    } else {
      setLinkingSourceId(sourceId);
    }
  };

  const handleSetLinkTarget = (targetId: string) => {
    if (linkingSourceId) {
      const targetBlock = content.find(b => b.id === targetId);
      if (targetBlock?.type !== ContentType.TEXT) {
          alert("Images can only be linked to text blocks.");
          return;
      }
      onSetLink(linkingSourceId, targetId);
      setLinkingSourceId(null);
    }
  };

  const handleBlockClick = (block: ContentBlock) => {
    if (linkingSourceId) {
        handleSetLinkTarget(block.id);
    } else {
        setActiveBlockId(block.id);
    }
  };
  
  const handleDragOver = (e: React.DragEvent) => { e.preventDefault(); };

  const handleDrop = (e: React.DragEvent, index: number) => {
    e.preventDefault();
    const type = e.dataTransfer.getData('application/reactflow') as ContentType;
    if (type === ContentType.TEXT || type === ContentType.IMAGE) {
      onAddBlock(type, index);
    }
    e.dataTransfer.clearData();
  };

  const handleSort = () => {
    if (dragItem.current !== null && dragOverItem.current !== null) {
      onMoveBlock(dragItem.current, dragOverItem.current);
    }
    dragItem.current = null;
    dragOverItem.current = null;
  };

  return (
    <div className="max-w-4xl mx-auto relative" ref={canvasRef}>
        <svg className="absolute top-0 left-0 w-full h-full pointer-events-none" style={{ zIndex: 1 }}>
            {lines.map(line => (
                <line
                    key={line.key}
                    x1={line.x1}
                    y1={line.y1}
                    x2={line.x2}
                    y2={line.y2}
                    stroke="#818cf8"
                    strokeWidth="2"
                    strokeDasharray="5,5"
                />
            ))}
      </svg>
      {content.map((block, index) => (
          <div
              key={block.id}
              // Fix: Changed ref callback to use a block body to ensure it returns void.
              // The implicit return of an assignment was causing a TypeScript error.
              ref={el => { blockRefs.current[block.id] = el; }}
              draggable
              onDragStart={() => dragItem.current = index}
              onDragEnter={() => dragOverItem.current = index}
              onDragEnd={handleSort}
              onDragOver={handleDragOver}
              onDrop={(e) => handleDrop(e, index)}
              className="mb-4 group relative"
          >
              <EditableBlock
                  block={block}
                  onContentChange={onContentChange}
                  onDelete={onDeleteBlock}
                  isActive={activeBlockId === block.id}
                  onClick={() => handleBlockClick(block)}
                  onToggleLink={handleToggleLink}
                  isLinking={linkingSourceId === block.id}
                  isLinkable={!!linkingSourceId && linkingSourceId !== block.id && block.type === ContentType.TEXT}
              />
          </div>
      ))}
      <div 
        onDragOver={handleDragOver}
        onDrop={(e) => handleDrop(e, content.length)}
        className="h-48 border-2 border-dashed border-gray-600 rounded-lg flex items-center justify-center text-gray-500 hover:border-indigo-400 hover:text-indigo-400 transition-colors"
      >
        Drop new block here
      </div>
    </div>
  );
};

export default EditorCanvas;
