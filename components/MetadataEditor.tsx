
import React, { useState, useEffect } from 'react';
import { Metadata } from '../types';

interface MetadataEditorProps {
  metadata: Metadata;
  onMetadataChange: (newMetadata: Metadata) => void;
}

const MetadataEditor: React.FC<MetadataEditorProps> = ({ metadata, onMetadataChange }) => {
  const [localMetadata, setLocalMetadata] = useState(metadata);

  useEffect(() => {
    setLocalMetadata(metadata);
  }, [metadata]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setLocalMetadata(prev => ({ ...prev, [name]: value }));
  };

  const handleKeywordsChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const keywords = e.target.value.split(',').map(kw => kw.trim());
    setLocalMetadata(prev => ({ ...prev, keywords }));
  };
  
  // A simple debounce to avoid updating on every keystroke
  useEffect(() => {
    const handler = setTimeout(() => {
        onMetadataChange(localMetadata);
    }, 500);

    return () => {
      clearTimeout(handler);
    };
  }, [localMetadata, onMetadataChange]);

  return (
    <div className="space-y-4 text-sm">
      <div>
        <label htmlFor="title" className="block font-medium text-gray-300 mb-1">Title</label>
        <input
          type="text"
          id="title"
          name="title"
          value={localMetadata.title}
          onChange={handleChange}
          className="w-full p-2 bg-gray-900 border border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500 text-gray-200"
        />
      </div>
      <div>
        <label htmlFor="author" className="block font-medium text-gray-300 mb-1">Author</label>
        <input
          type="text"
          id="author"
          name="author"
          value={localMetadata.author}
          onChange={handleChange}
          className="w-full p-2 bg-gray-900 border border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500 text-gray-200"
        />
      </div>
      <div>
        <label htmlFor="description" className="block font-medium text-gray-300 mb-1">Description</label>
        <textarea
          id="description"
          name="description"
          value={localMetadata.description}
          onChange={handleChange}
          rows={4}
          className="w-full p-2 bg-gray-900 border border-gray-600 rounded-md resize-y focus:outline-none focus:ring-2 focus:ring-indigo-500 text-gray-200"
        />
      </div>
      <div>
        <label htmlFor="keywords" className="block font-medium text-gray-300 mb-1">Keywords</label>
        <input
          type="text"
          id="keywords"
          name="keywords"
          value={localMetadata.keywords.join(', ')}
          onChange={handleKeywordsChange}
          className="w-full p-2 bg-gray-900 border border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500 text-gray-200"
          placeholder="e.g., sci-fi, dystopia, AI"
        />
        <p className="text-xs text-gray-500 mt-1">Separate keywords with commas.</p>
      </div>
    </div>
  );
};

export default MetadataEditor;
