
import React, { useState } from 'react';
import { Metadata, ResearchResult, ContentBlock, ContentType } from '../types';
import MetadataEditor from './MetadataEditor';
import AITools from './AITools';

type Tab = 'metadata' | 'ai_tools';

interface InspectorPanelProps {
  metadata: Metadata;
  onMetadataChange: (newMetadata: Metadata) => void;
  onAiTextGenerate: (prompt: string) => Promise<string>;
  onAiResearch: (topic: string) => Promise<ResearchResult>;
  activeBlock: ContentBlock | null;
  onContentChange: (id: string, value: string) => void;
  content: ContentBlock[];
  onAddBlock: (type: ContentType, index: number, value?: string) => void;
}

const InspectorPanel: React.FC<InspectorPanelProps> = (props) => {
  const [activeTab, setActiveTab] = useState<Tab>('ai_tools');

  return (
    <aside className="w-96 bg-gray-800 p-4 border-l border-gray-700 flex-shrink-0 flex flex-col overflow-y-auto">
      <div className="flex border-b border-gray-700 mb-4">
        <button 
          onClick={() => setActiveTab('ai_tools')} 
          className={`px-4 py-2 text-sm font-medium ${activeTab === 'ai_tools' ? 'text-indigo-400 border-b-2 border-indigo-400' : 'text-gray-400'}`}
        >
          AI Tools
        </button>
        <button 
          onClick={() => setActiveTab('metadata')} 
          className={`px-4 py-2 text-sm font-medium ${activeTab === 'metadata' ? 'text-indigo-400 border-b-2 border-indigo-400' : 'text-gray-400'}`}
        >
          Metadata
        </button>
      </div>
      
      <div className="flex-1">
        {activeTab === 'metadata' && (
          <MetadataEditor metadata={props.metadata} onMetadataChange={props.onMetadataChange} />
        )}
        {activeTab === 'ai_tools' && (
          <AITools 
            onAiTextGenerate={props.onAiTextGenerate} 
            onAiResearch={props.onAiResearch}
            activeBlock={props.activeBlock}
            onContentChange={props.onContentChange}
            content={props.content}
            onAddBlock={props.onAddBlock}
          />
        )}
      </div>
    </aside>
  );
};

export default InspectorPanel;
