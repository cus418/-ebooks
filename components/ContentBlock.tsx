import React from 'react';
import { ContentBlock, ContentType } from '../types';
import { TrashIcon, LinkIcon, UnlinkIcon } from './icons';

interface EditableBlockProps {
  block: ContentBlock;
  onContentChange: (id: string, value: string) => void;
  onDelete: (id: string) => void;
  isActive: boolean;
  onClick: () => void;
  onToggleLink: (id: string, isLinked: boolean, type: ContentType) => void;
  isLinking: boolean;
  isLinkable: boolean;
}

const EditableBlock: React.FC<EditableBlockProps> = ({ block, onContentChange, onDelete, isActive, onClick, onToggleLink, isLinking, isLinkable }) => {
  const handleTextChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    onContentChange(block.id, e.target.value);
  };
  
  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const reader = new FileReader();
      reader.onload = (event) => {
        if(event.target && typeof event.target.result === 'string'){
          onContentChange(block.id, event.target.result);
        }
      };
      reader.readAsDataURL(e.target.files[0]);
    }
  };

  const renderContent = () => {
    switch (block.type) {
      case ContentType.TEXT:
        return (
          <textarea
            value={block.value}
            onChange={handleTextChange}
            className="w-full h-48 p-4 bg-gray-700/50 border-none rounded-md resize-y focus:outline-none focus:ring-2 focus:ring-indigo-500 text-gray-200 leading-relaxed"
            placeholder="Start writing..."
          />
        );
      case ContentType.IMAGE:
        return (
            <div className="relative aspect-[2/3] w-full bg-gray-700 rounded-md overflow-hidden flex items-center justify-center">
                <img src={block.value} alt="ebook content" className="object-cover w-full h-full" />
                <div className="absolute inset-0 bg-black/50 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                    <label className="px-4 py-2 text-sm font-semibold text-white bg-indigo-600 rounded-md hover:bg-indigo-700 cursor-pointer">
                        Change Image
                        <input type="file" accept="image/*" className="hidden" onChange={handleImageUpload} />
                    </label>
                </div>
            </div>
        );
      default:
        return null;
    }
  };

  const linkButton = block.type === ContentType.IMAGE && (
    <button
        onClick={(e) => { e.stopPropagation(); onToggleLink(block.id, !!block.linkedBlockId, block.type); }}
        className="p-2 bg-gray-800/80 rounded-full text-gray-400 hover:text-indigo-400 hover:bg-gray-700 transition-colors"
        aria-label={block.linkedBlockId ? "Unlink block" : "Link block"}
    >
        {block.linkedBlockId ? <UnlinkIcon className="w-5 h-5" /> : <LinkIcon className="w-5 h-5" />}
    </button>
  );

  const containerClasses = [
    'relative', 'p-2', 'rounded-lg', 'transition-all', 'duration-200', 'cursor-pointer',
    isActive ? 'bg-indigo-900/30 ring-2 ring-indigo-500' : 'bg-transparent',
    isLinking ? 'ring-2 ring-indigo-500 ring-offset-2 ring-offset-gray-800 animate-pulse' : '',
    isLinkable ? 'outline-dashed outline-2 outline-indigo-400' : ''
  ].join(' ');

  return (
    <div id={block.id} onClick={onClick} className={containerClasses}>
       {renderContent()}
       <div className="absolute top-0 right-0 m-4 flex flex-col space-y-2 opacity-0 group-hover:opacity-100 focus-within:opacity-100 transition-all z-10">
         <button
          onClick={(e) => { e.stopPropagation(); onDelete(block.id); }}
          className="p-2 bg-gray-800/80 rounded-full text-gray-400 hover:text-red-400 hover:bg-gray-700"
          aria-label="Delete block"
         >
          <TrashIcon className="w-5 h-5" />
         </button>
         {linkButton}
       </div>
    </div>
  );
};

export default EditableBlock;