import React, { useState, useCallback } from 'react';
import { Book, ContentBlock, Metadata, ContentType, ResearchResult } from './types';
import Sidebar from './components/Sidebar';
import EditorCanvas from './components/EditorCanvas';
import InspectorPanel from './components/InspectorPanel';
import Header from './components/Header';
import { generateDescriptiveText, findResearchAndCite } from './services/geminiService';

const initialBook: Book = {
  metadata: {
    title: "Tariq's Journey to Oneness",
    author: 'ANU',
    description: "A beautifully illustrated story about a young boy's journey of growth and the power of community healthcare.",
    keywords: ['childrens book', 'refugee', 'healthcare', 'community', 'oneness'],
  },
  content: [
    {
      id: 'c_img_0',
      type: ContentType.IMAGE,
      value: 'https://picsum.photos/seed/tariq_cover/800/1200',
    },
    {
      id: 'c1',
      type: ContentType.TEXT,
      value: "{p 1} In the bustling city of Amman, young Tariq lived in a refugee camp. He often felt a little lost, with thoughts that sometimes tangled like old fishing nets. He dreamed of a clearer mind, a mind that could learn and grow without struggle."
    },
    {
      id: 'c_img_1',
      type: ContentType.IMAGE,
      value: 'https://picsum.photos/seed/tariq_camp/800/1200',
      linkedBlockId: 'c1',
    },
    {
      id: 'c2',
      type: ContentType.TEXT,
      value: "{p 2} Meanwhile, across Amman, a new kind of healthcare was blossoming. Doctors and community leaders were coming together, not just to treat illness, but to build a stronger, healthier future for everyone. They called it the 'Circle of Care,' believing that every person deserved a chance to thrive."
    },
    {
      id: 'c_img_2',
      type: ContentType.IMAGE,
      value: 'https://picsum.photos/seed/tariq_doctors/800/1200',
      linkedBlockId: 'c2',
    },
    {
      id: 'c3',
      type: ContentType.TEXT,
      value: "{p 3} One day, Tariq heard about a special program offered by the Circle of Care, a 'Mindful Growth' initiative. It wasn't magic, but a way to help his thoughts flow freely, like a clear mountain stream. He was a little scared, but mostly, he was hopeful, believing he could overcome any challenge."
    },
    {
      id: 'c_img_3',
      type: ContentType.IMAGE,
      value: 'https://picsum.photos/seed/tariq_clinic/800/1200',
      linkedBlockId: 'c3',
    },
    {
      id: 'c4',
      type: ContentType.TEXT,
      value: "{p 4} The kind healthcare workers from the Circle of Care welcomed Tariq. They explained how gentle exercises and playful activities could help his mind grow stronger. Tariq felt a warmth spread through him, a feeling of being truly cared for and empowered to learn."
    },
     {
      id: 'c_img_4',
      type: ContentType.IMAGE,
      value: 'https://picsum.photos/seed/tariq_welcome/800/1200',
      linkedBlockId: 'c4',
    },
    {
      id: 'c5',
      type: ContentType.TEXT,
      value: "{p 5} After participating in the Mindful Growth initiative, Tariq's world became brighter. His thoughts were clear, his learning was easy, and he felt a joy he hadn't known before. He started reading every book he could find, his mind buzzing with new ideas, a testament to the power of accessible, holistic care."
    },
     {
      id: 'c_img_5',
      type: ContentType.IMAGE,
      value: 'https://picsum.photos/seed/tariq_reading/800/1200',
      linkedBlockId: 'c5',
    },
    {
      id: 'c6',
      type: ContentType.TEXT,
      value: "{p 6} Tariq's transformation inspired everyone. The Circle of Care saw how their combined efforts, focusing on both physical and mental well-being, could truly change lives. Soon, more children and adults benefited from these new programs, and the whole community flourished, proving that a better healthcare system helps everyone."
    },
    {
      id: 'c7',
      type: ContentType.TEXT,
      value: "{p 7} It wasn't long before Tariq found a new family. Amani and Omar, two kind-hearted members of the Refugee Empowerment Foundation (REF), adopted him. They wore crisp REF uniforms, with a bright 'G' on the back, signifying their mission of Growth and Guidance, a symbol of the expanding reach of care."
    },
     {
      id: 'c_img_6',
      type: ContentType.IMAGE,
      value: 'https://picsum.photos/seed/tariq_hug/800/1200',
      linkedBlockId: 'c7',
    },
    {
      id: 'c8',
      type: ContentType.TEXT,
      value: "{p 8} One sunny morning, Tariq, Amani, and Omar packed into their special medical vehicle. It was clearly marked with the REF 'G' and equipped with everything needed to bring healthcare, education, and hope to distant communities. Their journey to co-create change was just beginning."
    },
    {
      id: 'c_img_7',
      type: ContentType.IMAGE,
      value: 'https://picsum.photos/seed/tariq_van/800/1200',
      linkedBlockId: 'c8',
    },
    {
      id: 'c9',
      type: ContentType.TEXT,
      value: "{p 9} They traveled to distant rural areas, where the roads were dusty and the villages were small. Here, the REF team, powered by the improved healthcare system, brought not just medical care, but also teachers, books, and safety workshops, ensuring holistic well-being for all."
    },
    {
      id: 'c_img_8',
      type: ContentType.IMAGE,
      value: 'https://picsum.photos/seed/tariq_rural/800/1200',
      linkedBlockId: 'c9',
    },
    {
      id: 'c10',
      type: ContentType.TEXT,
      value: "{p 10} Tariq saw the happy faces, the new schools, and the healthy smiles. He understood that the Circle of Care was more than just doctors; it was a promise of a better future. He felt a strong call to action, knowing that young people like him could co-create even more change."
    },
    {
      id: 'c11',
      type: ContentType.TEXT,
      value: "{p 11} Years passed, and Tariq grew into a wise and energetic leader. He worked tirelessly with the REF, helping to build new health clinics, training young volunteers, and ensuring that every child had the chance for a clear mind and a healthy body. The healthcare system, once a distant dream, was now a vibrant reality, thanks to many hands working together."
    },
     {
      id: 'c_img_9',
      type: ContentType.IMAGE,
      value: 'https://picsum.photos/seed/tariq_leader/800/1200',
      linkedBlockId: 'c11',
    },
    {
      id: 'c12',
      type: ContentType.TEXT,
      value: "{p 12} Now, at 82 years old, Tariq sat by a window, watching children play in a thriving community. He smiled, remembering the tangled thoughts of his youth and the fear of limiting beliefs. He had seen a world transformed by care, kindness, and the collective spirit of co-creation, a journey that began with a simple belief in a clearer mind. And he knew, with all his heart, that the future was bright, as long as young people continued to dream and build together."
    },
    {
      id: 'c_img_10',
      type: ContentType.IMAGE,
      value: 'https://picsum.photos/seed/tariq_old/800/1200',
      linkedBlockId: 'c12',
    },
  ],
};


const App: React.FC = () => {
  const [book, setBook] = useState<Book>(initialBook);
  const [activeBlockId, setActiveBlockId] = useState<string | null>(null);

  const handleMetadataChange = useCallback((newMetadata: Metadata) => {
    setBook(prevBook => ({ ...prevBook, metadata: newMetadata }));
  }, []);

  const handleContentChange = useCallback((id: string, value: string) => {
    setBook(prevBook => ({
      ...prevBook,
      content: prevBook.content.map(block =>
        block.id === id ? { ...block, value } : block
      ),
    }));
  }, []);

  const handleAddBlock = useCallback((type: ContentType, index: number, value?: string) => {
    const newBlock: ContentBlock = {
      id: `c${Date.now()}`,
      type,
      value: value ?? (type === ContentType.TEXT ? `{p ${book.content.filter(b => b.type === ContentType.TEXT).length + 1}} New text block...` : 'https://picsum.photos/800/1200'),
    };
    setBook(prevBook => {
      const newContent = [...prevBook.content];
      newContent.splice(index, 0, newBlock);
      return { ...prevBook, content: newContent };
    });
  }, [book.content]);
  
  const handleMoveBlock = useCallback((dragIndex: number, hoverIndex: number) => {
    setBook(prevBook => {
        const newContent = [...prevBook.content];
        const [draggedItem] = newContent.splice(dragIndex, 1);
        newContent.splice(hoverIndex, 0, draggedItem);
        return {...prevBook, content: newContent };
    });
  }, []);

  const handleDeleteBlock = useCallback((id: string) => {
    setBook(prevBook => ({
      ...prevBook,
      content: prevBook.content.filter(block => block.id !== id)
    }));
    setActiveBlockId(null);
  }, []);

  const handleSetLink = useCallback((sourceId: string, targetId: string) => {
    setBook(prevBook => ({
      ...prevBook,
      content: prevBook.content.map(block =>
        block.id === sourceId ? { ...block, linkedBlockId: targetId } : block
      ),
    }));
  }, []);

  const handleRemoveLink = useCallback((blockId: string) => {
    setBook(prevBook => ({
      ...prevBook,
      content: prevBook.content.map(block => {
        if (block.id === blockId) {
          const { linkedBlockId, ...rest } = block;
          return rest;
        }
        return block;
      }),
    }));
  }, []);

  const handleAiTextGeneration = useCallback(async (prompt: string): Promise<string> => {
    const generatedText = await generateDescriptiveText(prompt);
    if (activeBlockId) {
      handleContentChange(activeBlockId, generatedText);
    }
    return generatedText;
  }, [activeBlockId, handleContentChange]);

  const handleAiResearch = useCallback(async (topic: string): Promise<ResearchResult> => {
    return await findResearchAndCite(topic);
  }, []);

  const handleExport = useCallback(() => {
    const { metadata, content } = book;
    const fileName = `${metadata.title.replace(/[^a-z0-9]/gi, '_').toLowerCase()}.md`;

    let markdownContent = '';
    markdownContent += `# ${metadata.title}\n`;
    markdownContent += `**By:** ${metadata.author}\n\n`;
    markdownContent += `*${metadata.description}*\n\n`;
    markdownContent += `---\n\n`;

    content.forEach(block => {
      if (block.type === ContentType.TEXT) {
        const cleanedValue = block.value.replace(/\{p\s+\d+\}\s*/, '');
        markdownContent += `${cleanedValue}\n\n`;
      } else if (block.type === ContentType.IMAGE) {
        markdownContent += `![Image](${block.value})\n\n`;
      }
    });

    const blob = new Blob([markdownContent], { type: 'text/markdown;charset=utf-8;' });
    const link = document.createElement("a");
    if (link.download !== undefined) {
      const url = URL.createObjectURL(blob);
      link.setAttribute("href", url);
      link.setAttribute("download", fileName);
      link.style.visibility = 'hidden';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    }
  }, [book]);

  return (
    <div className="flex flex-col h-screen font-sans bg-gray-900 text-gray-100">
      <Header title={book.metadata.title} onExport={handleExport} />
      <div className="flex flex-1 overflow-hidden">
        <Sidebar book={book} />
        <main className="flex-1 overflow-y-auto p-4 md:p-8 bg-gray-800">
          <EditorCanvas
            content={book.content}
            onContentChange={handleContentChange}
            onAddBlock={handleAddBlock}
            onMoveBlock={handleMoveBlock}
            onDeleteBlock={handleDeleteBlock}
            activeBlockId={activeBlockId}
            setActiveBlockId={setActiveBlockId}
            onSetLink={handleSetLink}
            onRemoveLink={handleRemoveLink}
          />
        </main>
        <InspectorPanel
          metadata={book.metadata}
          onMetadataChange={handleMetadataChange}
          onAiTextGenerate={handleAiTextGeneration}
          onAiResearch={handleAiResearch}
          activeBlock={book.content.find(b => b.id === activeBlockId) || null}
          onContentChange={handleContentChange}
          content={book.content}
          onAddBlock={handleAddBlock}
        />
      </div>
    </div>
  );
};

export default App;