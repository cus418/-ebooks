
import React from 'react';
import { Book } from '../types';
import { TextIcon, ImageIcon } from './icons';

interface SidebarProps {
  book: Book;
}

const DraggableItem: React.FC<{ type: string; label: string; icon: React.ReactNode }> = ({ type, label, icon }) => {
  const onDragStart = (event: React.DragEvent) => {
    event.dataTransfer.setData('application/reactflow', type);
    event.dataTransfer.effectAllowed = 'move';
  };

  return (
    <div
      draggable
      onDragStart={onDragStart}
      className="flex items-center p-3 mb-2 bg-gray-700 rounded-md cursor-grab hover:bg-gray-600 transition-colors"
    >
      {icon}
      <span className="ml-3 font-medium text-gray-200">{label}</span>
    </div>
  );
};

const Sidebar: React.FC<SidebarProps> = ({ book }) => {
  const toc = book.content
    .filter(block => block.type === 'TEXT' && block.value.match(/\{p\s+\d+\}/))
    .map(block => {
      const match = block.value.match(/\{p\s+(\d+)\}/);
      return { id: block.id, page: match ? `Page ${match[1]}` : 'Untitled Page' };
    });

  return (
    <aside className="w-64 bg-gray-800 p-4 border-r border-gray-700 flex-shrink-0 overflow-y-auto">
      <div className="mb-6">
        <h2 className="text-lg font-semibold text-indigo-300 mb-3">Content Blocks</h2>
        <p className="text-sm text-gray-400 mb-4">Drag these onto the canvas.</p>
        <DraggableItem type="TEXT" label="Text Block" icon={<TextIcon className="w-5 h-5 text-indigo-400" />} />
        <DraggableItem type="IMAGE" label="Full Page Image" icon={<ImageIcon className="w-5 h-5 text-indigo-400" />} />
      </div>

      <div>
        <h2 className="text-lg font-semibold text-indigo-300 mb-3">Table of Contents</h2>
        <ul className="space-y-2">
          {toc.map(item => (
            <li key={item.id}>
              <a href={`#${item.id}`} className="text-gray-300 hover:text-white text-sm transition-colors">
                {item.page}
              </a>
            </li>
          ))}
          {toc.length === 0 && <p className="text-sm text-gray-500">No pages defined yet.</p>}
        </ul>
      </div>
    </aside>
  );
};

export default Sidebar;
