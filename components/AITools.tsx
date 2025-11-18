import React, { useState } from 'react';
import { ResearchResult, ContentBlock, ContentType } from '../types';
import { MagicIcon, SearchIcon, SparklesIcon, ListIcon } from './icons';
import { generateTableOfContents } from '../services/geminiService';

interface AIToolsProps {
  onAiTextGenerate: (prompt: string) => Promise<string>;
  onAiResearch: (topic: string) => Promise<ResearchResult>;
  activeBlock: ContentBlock | null;
  onContentChange: (id: string, value: string) => void;
  content: ContentBlock[];
  onAddBlock: (type: ContentType, index: number, value?: string) => void;
}

const AITools: React.FC<AIToolsProps> = ({ onAiTextGenerate, onAiResearch, activeBlock, onContentChange, content, onAddBlock }) => {
  const [textPrompt, setTextPrompt] = useState('');
  const [researchTopic, setResearchTopic] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [isResearching, setIsResearching] = useState(false);
  const [researchResult, setResearchResult] = useState<ResearchResult | null>(null);
  const [isGeneratingToc, setIsGeneratingToc] = useState(false);
  const [generatedToc, setGeneratedToc] = useState<string[] | null>(null);

  const handleTextGeneration = async () => {
    if (!textPrompt) return;
    setIsGenerating(true);
    try {
      await onAiTextGenerate(textPrompt);
      setTextPrompt('');
    } catch (error) {
      console.error("Error generating text:", error);
      alert("Failed to generate text. Check the console for details.");
    } finally {
      setIsGenerating(false);
    }
  };

  const handleResearch = async () => {
    if (!researchTopic) return;
    setIsResearching(true);
    setResearchResult(null);
    try {
      const result = await onAiResearch(researchTopic);
      setResearchResult(result);
    // Fix: Added missing curly braces for the catch block.
    } catch (error) {
      console.error("Error conducting research:", error);
      alert("Failed to conduct research. Check the console for details.");
    } finally {
      setIsResearching(false);
    }
  };

  const insertResearch = () => {
    if (researchResult && activeBlock && activeBlock.type === ContentType.TEXT) {
      const citationText = researchResult.sources.map(s => `[${s.title}](${s.uri})`).join('\n');
      const newText = `${activeBlock.value}\n\n## Research on ${researchTopic}\n\n${researchResult.summary}\n\n### Sources\n${citationText}`;
      onContentChange(activeBlock.id, newText);
    } else {
        alert("Please select a text block to insert the research into.");
    }
  };

  const handleGenerateToc = async () => {
    setIsGeneratingToc(true);
    setGeneratedToc(null);
    try {
      const allTextContent = content
        .filter(block => block.type === ContentType.TEXT)
        .map(block => block.value)
        .join('\n\n---\n\n');
      
      const toc = await generateTableOfContents(allTextContent);
      setGeneratedToc(toc);
    } catch (error) {
      console.error("Error generating ToC:", error);
      alert("Failed to generate Table of Contents. Check the console for details.");
    } finally {
      setIsGeneratingToc(false);
    }
  };

  const handleInsertToc = () => {
    if (generatedToc && generatedToc.length > 0) {
      const markdown = '# Table of Contents\n\n' + generatedToc.map((item) => `- ${item}`).join('\n');
      onAddBlock(ContentType.TEXT, 0, markdown);
      setGeneratedToc(null);
    } else {
        alert("No Table of Contents to insert.");
    }
  };


  return (
    <div className="space-y-6">
      <div className="p-4 bg-gray-700/50 rounded-lg">
        <h3 className="font-semibold text-md mb-3 flex items-center text-indigo-300">
          <MagicIcon className="w-5 h-5 mr-2" />
          Content Generator
        </h3>
        <p className="text-sm text-gray-400 mb-3">
          {activeBlock ? "Write a prompt to replace the selected block's content." : "Select a text block to use this feature."}
        </p>
        <textarea
          value={textPrompt}
          onChange={(e) => setTextPrompt(e.target.value)}
          className="w-full h-24 p-2 bg-gray-900 border border-gray-600 rounded-md resize-y focus:outline-none focus:ring-2 focus:ring-indigo-500 text-gray-200 text-sm"
          placeholder="e.g., A detailed description of a futuristic city at sunset..."
          disabled={!activeBlock || isGenerating}
        />
        <button
          onClick={handleTextGeneration}
          disabled={!activeBlock || isGenerating || !textPrompt}
          className="w-full mt-2 px-4 py-2 text-sm font-semibold text-white bg-indigo-600 rounded-md hover:bg-indigo-700 disabled:bg-gray-600 disabled:cursor-not-allowed flex items-center justify-center transition-colors"
        >
          {isGenerating ? 'Generating...' : <><SparklesIcon className="w-4 h-4 mr-2" /> Generate & Replace</>}
        </button>
      </div>

      <div className="p-4 bg-gray-700/50 rounded-lg">
        <h3 className="font-semibold text-md mb-3 flex items-center text-indigo-300">
          <SearchIcon className="w-5 h-5 mr-2" />
          Research Assistant
        </h3>
        <input
          type="text"
          value={researchTopic}
          onChange={(e) => setResearchTopic(e.target.value)}
          className="w-full p-2 bg-gray-900 border border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500 text-gray-200 text-sm"
          placeholder="e.g., The history of quantum computing"
          disabled={isResearching}
        />
        <button
          onClick={handleResearch}
          disabled={isResearching || !researchTopic}
          className="w-full mt-2 px-4 py-2 text-sm font-semibold text-white bg-indigo-600 rounded-md hover:bg-indigo-700 disabled:bg-gray-600 disabled:cursor-not-allowed transition-colors"
        >
          {isResearching ? 'Researching...' : 'Find & Cite Info'}
        </button>

        {isResearching && <div className="text-center mt-4 text-sm text-gray-400">Searching the web...</div>}

        {researchResult && (
          <div className="mt-4 p-3 bg-gray-900/50 rounded-md space-y-3">
            <h4 className="font-semibold text-gray-200">Summary:</h4>
            <p className="text-sm text-gray-300 leading-relaxed">{researchResult.summary}</p>
            <h4 className="font-semibold text-gray-200 pt-2 border-t border-gray-700">Sources:</h4>
            <ul className="space-y-1 text-sm list-disc list-inside">
              {researchResult.sources.map((source, index) => (
                <li key={index}>
                  <a href={source.uri} target="_blank" rel="noopener noreferrer" className="text-indigo-400 hover:underline">
                    {source.title || source.uri}
                  </a>
                </li>
              ))}
            </ul>
            <button
              onClick={insertResearch}
              disabled={!activeBlock || activeBlock.type !== ContentType.TEXT}
              className="w-full mt-2 px-4 py-2 text-xs font-semibold text-white bg-green-600 rounded-md hover:bg-green-700 disabled:bg-gray-600 disabled:cursor-not-allowed transition-colors">
                Insert into selected block
            </button>
          </div>
        )}
      </div>

      <div className="p-4 bg-gray-700/50 rounded-lg">
        <h3 className="font-semibold text-md mb-3 flex items-center text-indigo-300">
          <ListIcon className="w-5 h-5 mr-2" />
          Table of Contents Generator
        </h3>
        <p className="text-sm text-gray-400 mb-3">
          Automatically generate a Table of Contents based on the entire book's text content.
        </p>
        <button
          onClick={handleGenerateToc}
          disabled={isGeneratingToc}
          className="w-full px-4 py-2 text-sm font-semibold text-white bg-indigo-600 rounded-md hover:bg-indigo-700 disabled:bg-gray-600 disabled:cursor-not-allowed transition-colors"
        >
          {isGeneratingToc ? 'Generating...' : 'Generate ToC from Content'}
        </button>

        {isGeneratingToc && <div className="text-center mt-4 text-sm text-gray-400">Analyzing your book...</div>}

        {generatedToc && (
          <div className="mt-4 p-3 bg-gray-900/50 rounded-md space-y-3">
            <h4 className="font-semibold text-gray-200">Suggested Table of Contents:</h4>
            {generatedToc.length > 0 ? (
                <ul className="space-y-1 text-sm list-disc list-inside text-gray-300">
                    {generatedToc.map((item, index) => (
                        <li key={index}>{item}</li>
                    ))}
                </ul>
            ) : (
                <p className="text-sm text-gray-400">Could not generate a Table of Contents. Try adding more content to your book.</p>
            )}
            
            {generatedToc.length > 0 && (
                <button
                onClick={handleInsertToc}
                className="w-full mt-2 px-4 py-2 text-xs font-semibold text-white bg-green-600 rounded-md hover:bg-green-700 disabled:bg-gray-600 disabled:cursor-not-allowed transition-colors">
                    Insert as New Page at Start
                </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default AITools;