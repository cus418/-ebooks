
import React, { useRef } from 'react';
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
}

const EditorCanvas: React.FC<EditorCanvasProps> = ({ content, onContentChange, onAddBlock, onMoveBlock, onDeleteBlock, activeBlockId, setActiveBlockId }) => {
  const dragItem = useRef<number | null>(null);
  const dragOverItem = useRef<number | null>(null);

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
  };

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
    <div className="max-w-4xl mx-auto">
        {content.map((block, index) => (
            <div
                key={block.id}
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
                    onClick={() => setActiveBlockId(block.id)}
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
