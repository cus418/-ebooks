
import React from 'react';
import { BookIcon } from './icons';

interface HeaderProps {
  title: string;
  onExport: () => void;
}

const Header: React.FC<HeaderProps> = ({ title, onExport }) => {
  return (
    <header className="flex items-center justify-between p-4 bg-gray-900 border-b border-gray-700 shadow-md flex-shrink-0">
      <div className="flex items-center space-x-3">
        <BookIcon className="w-8 h-8 text-indigo-400" />
        <h1 className="text-xl font-bold text-white tracking-wider">
          Ebook Studio / <span className="font-normal text-gray-300">{title}</span>
        </h1>
      </div>
      <div className="flex items-center space-x-2">
         <button 
            onClick={onExport}
            className="px-4 py-2 text-sm font-semibold text-white bg-indigo-600 rounded-md hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 focus:ring-offset-gray-900 transition-colors"
          >
          Export as Markdown
        </button>
      </div>
    </header>
  );
};

export default Header;
