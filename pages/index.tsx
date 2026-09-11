import React, { useState, useRef, useEffect } from 'react';
import { Send, FileText, List, AlertCircle, GripHorizontal, ChevronDown } from 'lucide-react';
import { useEditor, EditorContent } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';

export default function ProductBriefEditor() {
  const [activeTab, setActiveTab] = useState('outline');
  const [showPrompt, setShowPrompt] = useState(false);
  const [viewMode, setViewMode] = useState('pretty');
  const [currentVersion, setCurrentVersion] = useState(1);
  const [versions, setVersions] = useState<any[]>([]);
  const [outlineContent, setOutlineContent] = useState('');
  const [documentContent, setDocumentContent] = useState('');
  const [critiqueContent, setCritiqueContent] = useState('');
  const [outlinePromptContent, setOutlinePromptContent] = useState('');
  const [documentPromptContent, setDocumentPromptContent] = useState('');
  const [critiquePromptContent, setCritiquePromptContent] = useState('');
  const [lastOutlineContext, setLastOutlineContext] = useState('');
  const [lastDocumentContext, setLastDocumentContext] = useState('');
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isCritiquing, setIsCritiquing] = useState(false);
  const [chatHeight, setChatHeight] = useState(200);
  const [isResizing, setIsResizing] = useState(false);
  const [showVersionDropdown, setShowVersionDropdown] = useState(false);
  
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const resizeRef = useRef<HTMLDivElement>(null);

  const defaultOutlinePrompt = `You are helping a product manager maintain a brief outline. Your role is to update the outline based on the user's request.

Instructions:
- Maintain a clean, hierarchical outline structure
- Use numbered sections (1, 2, 3) for main topics
- Use bullet points (-) for sub-items
- Keep it concise and scannable
- Focus on structure, not narrative`;

  const defaultDocumentPrompt = `You are helping a product manager flesh out a product brief into a full narrative document.

Instructions:
- Expand each outline point into narrative paragraphs
- Use section headers from the outline
- Write in a professional, clear style
- Provide sufficient detail and context
- Ensure the document flows naturally and tells a cohesive story
- Match the structure to the outline`;

  const defaultCritiquePrompt = `You are a highly critical product reviewer. Your job is to rigorously evaluate this product brief through a critical lens.

Your critique should focus on:

1. **Problem Statement Validity**
   - Is the problem clearly defined and specific?
   - Is there evidence this problem actually exists?
   - Is the problem statement compelling enough to justify the solution?

2. **Logical Coherence**
   - Do the proposed features directly address the stated problem?
   - Are the success metrics aligned with solving the problem?
   - Is there a clear connection between problem → solution → outcomes?

3. **Gaps and Assumptions**
   - What critical information is missing?
   - What assumptions are being made without validation?
   - What risks are not being addressed?

4. **Priority and Scope**
   - Are the proposed priorities justified by the problem statement?
   - Is the scope appropriate for the problem being solved?
   - Are any features included that don't serve the core problem?

Be brutally honest. Point out weaknesses, logical gaps, and areas that need strengthening. Use specific examples from the document.

Provide your critique in a structured format with clear sections and specific actionable feedback.`;

  const getCurrentPrompt = () => {
    switch(activeTab) {
      case 'outline': return outlinePromptContent;
      case 'document': return documentPromptContent;
      case 'critique': return critiquePromptContent;
      default: return '';
    }
  };

  const setCurrentPrompt = (content: string) => {
    switch(activeTab) {
      case 'outline': setOutlinePromptContent(content); break;
      case 'document': setDocumentPromptContent(content); break;
      case 'critique': setCritiquePromptContent(content); break;
    }
  };

  const getCurrentContent = () => {
    switch(activeTab) {
      case 'outline': return outlineContent;
      case 'document': return documentContent;
      case 'critique': return critiqueContent;
      default: return '';
    }
  };

  const setCurrentContent = (content: string) => {
    switch(activeTab) {
      case 'outline': setOutlineContent(content); break;
      case 'document': setDocumentContent(content); break;
      case 'critique': setCritiqueContent(content); break;
    }
  };

  // Pretty editor (renders markdown as styled content)
  const prettyEditor = useEditor({
    extensions: [StarterKit],
    content: showPrompt ? getCurrentPrompt() : getCurrentContent(),
    onUpdate: ({ editor }) => {
      const markdown = editor.getText();
      if (showPrompt) {
        setCurrentPrompt(markdown);
      } else {
        setCurrentContent(markdown);
      }
    },
  });

  // Markdown editor (plain text, monospace)
  const markdownEditor = useEditor({
    extensions: [StarterKit],
    content: showPrompt ? getCurrentPrompt() : getCurrentContent(),
    editorProps: {
      attributes: {
        class: 'font-mono text-sm'
      }
    },
    onUpdate: ({ editor }) => {
      const markdown = editor.getText();
      if (showPrompt) {
        setCurrentPrompt(markdown);
      } else {
        setCurrentContent(markdown);
      }
    },
  });

  // Update editors when content or tab changes
  useEffect(() => {
    const content = showPrompt ? getCurrentPrompt() : getCurrentContent();
    if (prettyEditor && prettyEditor.getText() !== content) {
      prettyEditor.commands.setContent(content);
    }
    if (markdownEditor && markdownEditor.getText() !== content) {
      markdownEditor.commands.setContent(content);
    }
  }, [activeTab, showPrompt, outlineContent, documentContent, critiqueContent, outlinePromptContent, documentPromptContent, critiquePromptContent]);

  useEffect(() => {
    const savedVersions = localStorage.getItem('briefVersions');
    if (savedVersions) {
      const parsed = JSON.parse(savedVersions);
      setVersions(parsed);
      if (parsed.length > 0) {
        const latest = parsed[parsed.length - 1];
        setOutlineContent(latest.outline);
        setDocumentContent(latest.document);
        setLastOutlineContext(latest.outline);
        setLastDocumentContext(latest.document);
        setCurrentVersion(latest.version);
      }
    } else {
      const initialOutline = `# Product Vision

## Problem Statement
[Describe the problem this product solves]

## Target Users
[Define your target audience]

## Key Benefits
- Benefit 1
- Benefit 2
- Benefit 3

# Features

## Core Functionality
[Describe essential features]

## Nice-to-Have Features
- Feature A
- Feature B

# Success Metrics

## KPIs
- Metric 1
- Metric 2`;

      const initialDocument = `# Product Vision

We are building this product to solve a critical problem facing our target users. The core issue is that existing solutions are inadequate, leaving users frustrated and underserved.

Our target users are professionals who need better tools to accomplish their daily tasks. They are looking for solutions that are intuitive, powerful, and seamlessly integrated into their workflow.

## Key Benefits

The key benefits of our product include increased efficiency, reduced friction in daily workflows, and measurable improvements in outcomes. Users will experience immediate value from day one.

# Features

## Core Functionality

Our core functionality centers on the essential capabilities that users need most. We're focused on doing the basics exceptionally well before expanding to additional features.

## Nice-to-Have Features

Nice-to-have features will be prioritized based on user feedback and usage patterns. These enhancements will be rolled out iteratively as we validate product-market fit.

# Success Metrics

We will measure success through key performance indicators including user adoption rate, daily active users, and retention metrics. Our goal is to achieve product-market fit within the first six months of launch.`;

      const initialVersion = {
        version: 1,
        outline: initialOutline,
        document: initialDocument,
        summary: 'Initial brief created',
        timestamp: new Date().toISOString()
      };

      setVersions([initialVersion]);
      setOutlineContent(initialOutline);
      setDocumentContent(initialDocument);
      setLastOutlineContext(initialOutline);
      setLastDocumentContext(initialDocument);
      localStorage.setItem('briefVersions', JSON.stringify([initialVersion]));
    }

    setOutlinePromptContent(defaultOutlinePrompt);
    setDocumentPromptContent(defaultDocumentPrompt);
    setCritiquePromptContent(defaultCritiquePrompt);
  }, []);

  const loadVersion = (version: number) => {
    const v = versions.find(v => v.version === version);
    if (v) {
      setOutlineContent(v.outline);
      setDocumentContent(v.document);
      setCurrentVersion(v.version);
      setShowVersionDropdown(false);
    }
  };

  const generateVersionSummary = async (previousOutline: string, previousDocument: string, newOutline: string, newDocument: string) => {
    try {
      const response = await fetch('/api/brief', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          type: 'summary',
          previousOutline,
          previousDocument,
          outlineContent: newOutline,
          documentContent: newDocument,
        }),
      });

      const data = await response.json();
      return data.content || 'Updated outline and document';
    } catch (error) {
      console.error('Error generating summary:', error);
      return 'Updated outline and document';
    }
  };

  const saveVersion = async (newOutline: string, newDocument: string, previousOutline: string, previousDocument: string) => {
    const newVersionNumber = currentVersion + 1;
    const summary = await generateVersionSummary(previousOutline, previousDocument, newOutline, newDocument);
    
    const newVersion = {
      version: newVersionNumber,
      outline: newOutline,
      document: newDocument,
      summary: summary,
      timestamp: new Date().toISOString()
    };

    const updatedVersions = [...versions, newVersion];
    setVersions(updatedVersions);
    setCurrentVersion(newVersionNumber);
    localStorage.setItem('briefVersions', JSON.stringify(updatedVersions));
  };

  const getContentChanges = (current: string, last: string) => {
    if (current === last) return null;
    return {
      previous: last,
      current: current
    };
  };

  const updateOutline = async (userPrompt: string) => {
    try {
      const response = await fetch('/api/brief', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          type: 'outline',
          userPrompt,
          outlineContent,
          documentContent,
          outlinePromptContent,
          lastOutlineContext,
          lastDocumentContext,
        }),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || 'Failed to update outline');
      }
      return data.content;
    } catch (error) {
      console.error('Error updating outline:', error);
      throw error;
    }
  };

  const updateDocument = async (userPrompt: string, updatedOutline: string) => {
    try {
      const response = await fetch('/api/brief', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          type: 'document',
          userPrompt,
          outlineContent: updatedOutline,
          documentContent,
          documentPromptContent,
          lastOutlineContext,
          lastDocumentContext,
        }),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || 'Failed to update document');
      }
      return data.content;
    } catch (error) {
      console.error('Error updating document:', error);
      throw error;
    }
  };

  const generateCritique = async () => {
    setIsCritiquing(true);
    
    try {
      const response = await fetch('/api/brief', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          type: 'critique',
          outlineContent,
          documentContent,
          critiquePromptContent,
        }),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || 'Failed to generate critique');
      }
      setCritiqueContent(data.content);
    } catch (error) {
      console.error('Error generating critique:', error);
      setCritiqueContent('Sorry, there was an error generating the critique. Please try again.');
    } finally {
      setIsCritiquing(false);
    }
  };

  const sendMessage = async () => {
    if (!input.trim() || isLoading) return;

    const userPrompt = input;
    setInput('');
    setIsLoading(true);

    try {
      const previousOutline = outlineContent;
      const previousDocument = documentContent;

      const updatedOutline = await updateOutline(userPrompt);
      const updatedDocument = await updateDocument(userPrompt, updatedOutline);

      setOutlineContent(updatedOutline);
      setDocumentContent(updatedDocument);
      setLastOutlineContext(updatedOutline);
      setLastDocumentContext(updatedDocument);

      await saveVersion(updatedOutline, updatedDocument, previousOutline, previousDocument);
    } catch (error) {
      console.error('Error processing request:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  const handleMouseDown = (e: React.MouseEvent) => {
    setIsResizing(true);
    e.preventDefault();
  };

  const handleMouseMove = (e: MouseEvent) => {
    if (!isResizing) return;
    const newHeight = window.innerHeight - e.clientY;
    setChatHeight(Math.max(150, Math.min(600, newHeight)));
  };

  const handleMouseUp = () => {
    setIsResizing(false);
  };

  useEffect(() => {
    if (isResizing) {
      document.addEventListener('mousemove', handleMouseMove);
      document.addEventListener('mouseup', handleMouseUp);
      return () => {
        document.removeEventListener('mousemove', handleMouseMove);
        document.removeEventListener('mouseup', handleMouseUp);
      };
    }
  }, [isResizing]);

  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      const newHeight = Math.min(textareaRef.current.scrollHeight, chatHeight - 80);
      textareaRef.current.style.height = newHeight + 'px';
    }
  }, [input, chatHeight]);

  return (
    <div className="flex flex-col h-screen bg-pink-200">
      <div className="flex items-center justify-between border-b px-4">
        <div className="flex items-center gap-2 text-sm">
          <button
            onClick={() => setShowPrompt(false)}
            className={`px-3 py-1 rounded ${!showPrompt ? 'bg-black text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}
          >
            Content
          </button>
          <button
            onClick={() => setShowPrompt(true)}
            className={`px-3 py-1 rounded ${showPrompt ? 'bg-black text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}
          >
            Prompt
          </button>
        </div>
        
        <div className="flex">
          <button
            onClick={() => setActiveTab('outline')}
            className={`flex items-center gap-2 px-6 py-3 text-sm font-medium border-b-2 transition-colors ${
              activeTab === 'outline' ? 'border-black text-black' : 'border-transparent text-gray-600 hover:text-gray-900'
            }`}
          >
            <List size={18} />
            Outline
          </button>
          <button
            onClick={() => setActiveTab('document')}
            className={`flex items-center gap-2 px-6 py-3 text-sm font-medium border-b-2 transition-colors ${
              activeTab === 'document' ? 'border-black text-black' : 'border-transparent text-gray-600 hover:text-gray-900'
            }`}
          >
            <FileText size={18} />
            Document
          </button>
          <button
            onClick={() => setActiveTab('critique')}
            className={`flex items-center gap-2 px-6 py-3 text-sm font-medium border-b-2 transition-colors ${
              activeTab === 'critique' ? 'border-black text-black' : 'border-transparent text-gray-600 hover:text-gray-900'
            }`}
          >
            <AlertCircle size={18} />
            Critique
          </button>
        </div>
        
        <div className="flex items-center">
          {!showPrompt && (
            <div className="relative">
              <button
                onClick={() => setShowVersionDropdown(!showVersionDropdown)}
                className="flex items-center gap-2 px-3 py-1 text-sm border rounded hover:bg-gray-50"
              >
                v{currentVersion}
                <ChevronDown size={16} />
              </button>
              {showVersionDropdown && (
                <div className="absolute right-0 mt-1 w-64 bg-white border rounded shadow-lg z-10 max-h-96 overflow-auto">
                  {versions.slice().reverse().map((v) => (
                    <button
                      key={v.version}
                      onClick={() => loadVersion(v.version)}
                      className={`w-full text-left px-4 py-2 text-sm hover:bg-gray-50 border-b ${v.version === currentVersion ? 'bg-gray-100' : ''}`}
                    >
                      <div className="font-medium">v{v.version}</div>
                      <div className="text-xs text-gray-500 mt-1">{v.summary}</div>
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      <div className="flex items-center gap-2 px-4 py-2 bg-gray-50 border-b">
        <button
          onClick={() => setViewMode('pretty')}
          className={`px-3 py-1 text-xs rounded ${viewMode === 'pretty' ? 'bg-white text-black border' : 'text-gray-600 hover:text-gray-900'}`}
        >
          Pretty
        </button>
        <button
          onClick={() => setViewMode('markdown')}
          className={`px-3 py-1 text-xs rounded ${viewMode === 'markdown' ? 'bg-white text-black border' : 'text-gray-600 hover:text-gray-900'}`}
        >
          Markdown
        </button>
        <button
          onClick={() => setViewMode('sideBySide')}
          className={`px-3 py-1 text-xs rounded ${viewMode === 'sideBySide' ? 'bg-white text-black border' : 'text-gray-600 hover:text-gray-900'}`}
        >
          Side-by-Side
        </button>
      </div>

      <div className="flex-1 overflow-hidden flex flex-col relative">
        {viewMode === 'pretty' && (
          <div className="flex-1 overflow-auto p-8">
            <EditorContent editor={prettyEditor} className="prose max-w-none" />
          </div>
        )}

        {viewMode === 'markdown' && (
          <div className="flex-1 overflow-auto p-8">
            <EditorContent editor={markdownEditor} className="font-mono text-sm" />
          </div>
        )}

        {viewMode === 'sideBySide' && (
          <div className="flex-1 flex">
            <div className="w-1/2 border-r overflow-auto p-8">
              <EditorContent editor={markdownEditor} className="font-mono text-sm" />
            </div>
            <div className="w-1/2 overflow-auto p-8">
              <EditorContent editor={prettyEditor} className="prose max-w-none" />
            </div>
          </div>
        )}

        {!showPrompt && activeTab === 'critique' && (
          <div className="absolute top-4 left-8 z-10">
            <button
              onClick={generateCritique}
              disabled={isCritiquing}
              className="px-4 py-2 bg-black text-white text-sm font-medium rounded hover:bg-gray-800 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isCritiquing ? 'Generating Critique...' : 'Generate Critique'}
            </button>
          </div>
        )}
      </div>

      <div
        ref={resizeRef}
        onMouseDown={handleMouseDown}
        className="h-2 bg-gray-100 border-t border-gray-200 cursor-ns-resize flex items-center justify-center group hover:bg-gray-200 transition-colors select-none"
      >
        <GripHorizontal size={20} className="text-gray-400 group-hover:text-gray-600" />
      </div>

      <div className="border-t bg-white flex flex-col" style={{ height: `${chatHeight}px` }}>
        <div className="flex-1 p-4 flex flex-col min-h-0">
          <textarea
            ref={textareaRef}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Ask Claude anything..."
            className="flex-1 px-4 py-2 border rounded resize-none text-sm focus:outline-none focus:ring-2 focus:ring-black min-h-0"
            disabled={isLoading}
          />
          <div className="flex items-center justify-between mt-2">
            <div className="text-xs text-gray-500">
              {isLoading ? 'Updating outline and document...' : 'Press Enter to send, Shift+Enter for new line'}
            </div>
            <button
              onClick={sendMessage}
              disabled={isLoading || !input.trim()}
              className="p-2 bg-black text-white rounded hover:bg-gray-800 disabled:opacity-50 disabled:cursor-not-allowed flex-shrink-0"
            >
              <Send size={18} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
