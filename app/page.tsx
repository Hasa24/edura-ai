'use client';

import { useState, useRef, useEffect, useCallback } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import {
  Send, Upload, X, BookOpen, Brain, Zap,
  GraduationCap, ChevronDown, Sparkles,
  RotateCcw, Copy, Check, Image as ImageIcon,
  FlaskConical, Calculator, ClipboardList
} from 'lucide-react';

interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  imageUrl?: string;
  ragSources?: { topic: string; id: string }[];
  timestamp: Date;
}

const SUGGESTIONS = [
  { icon: Calculator, text: "Explain derivatives in calculus step by step", tag: "Math" },
  { icon: FlaskConical, text: "What are Newton's three laws of motion?", tag: "Physics" },
  { icon: BookOpen, text: "Create a quiz on Python programming basics", tag: "CS" },
  { icon: ClipboardList, text: "Make a 7-day study plan for biology exam", tag: "Plan" },
];

export default function ChatPage() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [imageData, setImageData] = useState<string | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [showScrollBtn, setShowScrollBtn] = useState(false);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const chatContainerRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const scrollToBottom = useCallback(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, []);

  useEffect(() => {
    if (messages.length > 0) scrollToBottom();
  }, [messages, scrollToBottom]);

  useEffect(() => {
    const container = chatContainerRef.current;
    if (!container) return;
    const handleScroll = () => {
      const { scrollTop, scrollHeight, clientHeight } = container;
      setShowScrollBtn(scrollHeight - scrollTop - clientHeight > 200);
    };
    container.addEventListener('scroll', handleScroll);
    return () => container.removeEventListener('scroll', handleScroll);
  }, []);

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      alert('Please upload an image file');
      return;
    }
    const reader = new FileReader();
    reader.onload = (ev) => {
      const result = ev.target?.result as string;
      setImageData(result);
      setImagePreview(result);
    };
    reader.readAsDataURL(file);
  };

  const handleSend = async (text?: string) => {
    const messageText = text || input.trim();
    if (!messageText && !imageData) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      role: 'user',
      content: messageText,
      imageUrl: imagePreview || undefined,
      timestamp: new Date(),
    };

    const updatedMessages = [...messages, userMessage];
    setMessages(updatedMessages);
    setInput('');
    setImageData(null);
    setImagePreview(null);
    setIsLoading(true);

    if (fileInputRef.current) fileInputRef.current.value = '';

    // Build history for API
    const apiMessages = updatedMessages.map(m => ({
      role: m.role,
      content: m.content,
    }));

    const assistantId = (Date.now() + 1).toString();
    const assistantMessage: Message = {
      id: assistantId,
      role: 'assistant',
      content: '',
      timestamp: new Date(),
    };
    setMessages(prev => [...prev, assistantMessage]);

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: apiMessages,
          imageData: imageData || undefined,
        }),
      });

      if (!response.ok) throw new Error('API request failed');

      const reader = response.body!.getReader();
      const decoder = new TextDecoder();
      let fullContent = '';
      let ragSources: { topic: string; id: string }[] = [];

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        const chunk = decoder.decode(value);
        const lines = chunk.split('\n');

        for (const line of lines) {
          if (!line.startsWith('data: ')) continue;
          const dataStr = line.slice(6).trim();
          if (!dataStr) continue;

          try {
            const data = JSON.parse(dataStr);
            if (data.type === 'rag_sources') {
              ragSources = data.sources;
              setMessages(prev => prev.map(m =>
                m.id === assistantId ? { ...m, ragSources } : m
              ));
            } else if (data.type === 'text') {
              fullContent += data.content;
              setMessages(prev => prev.map(m =>
                m.id === assistantId ? { ...m, content: fullContent } : m
              ));
            }
          } catch {
            // skip malformed chunks
          }
        }
      }
    } catch (error) {
      setMessages(prev => prev.map(m =>
        m.id === assistantId
          ? { ...m, content: '⚠️ Something went wrong. Please check your API key and try again.' }
          : m
      ));
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const copyMessage = (id: string, content: string) => {
    navigator.clipboard.writeText(content);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const clearChat = () => setMessages([]);

  const adjustTextarea = () => {
    const ta = textareaRef.current;
    if (ta) {
      ta.style.height = 'auto';
      ta.style.height = Math.min(ta.scrollHeight, 160) + 'px';
    }
  };

  return (
    <div className="flex flex-col h-screen bg-ink grain relative overflow-hidden">
      {/* Background decoration */}
      <div className="fixed inset-0 pointer-events-none">
        <div className="absolute top-0 right-0 w-[600px] h-[600px] bg-ember/5 rounded-full blur-[120px] translate-x-1/2 -translate-y-1/2" />
        <div className="absolute bottom-0 left-0 w-[400px] h-[400px] bg-gold/5 rounded-full blur-[100px] -translate-x-1/2 translate-y-1/2" />
      </div>

      {/* Header */}
      <header className="relative z-10 flex items-center justify-between px-6 py-4 border-b border-white/5 backdrop-blur-sm bg-ink/80">
        <div className="flex items-center gap-3">
          <div className="relative">
            <div className="w-9 h-9 bg-ember rounded-lg flex items-center justify-center">
              <GraduationCap size={18} className="text-white" />
            </div>
            <div className="absolute -top-0.5 -right-0.5 w-2.5 h-2.5 bg-gold rounded-full animate-pulse-slow" />
          </div>
          <div>
            <h1 className="font-display font-800 text-lg text-paper leading-none">Edura <span className="text-ember">AI</span></h1>
            <p className="text-xs text-paper/40 font-mono mt-0.5">Your Intelligent Tutor</p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div className="hidden md:flex items-center gap-2 text-xs text-paper/40 font-mono">
            <div className="w-1.5 h-1.5 bg-green-400 rounded-full animate-pulse" />
            RAG enabled
          </div>
          {messages.length > 0 && (
            <button
              onClick={clearChat}
              className="flex items-center gap-1.5 text-xs text-paper/40 hover:text-ember transition-colors px-3 py-1.5 rounded-lg hover:bg-white/5"
            >
              <RotateCcw size={12} />
              <span className="hidden sm:inline">Clear</span>
            </button>
          )}
        </div>
      </header>

      {/* Chat area */}
      <div
        ref={chatContainerRef}
        className="flex-1 overflow-y-auto relative z-10"
      >
        {messages.length === 0 ? (
          /* Welcome screen */
          <div className="flex flex-col items-center justify-center min-h-full px-6 py-12">
            <div className="text-center mb-10 animate-fade-up">
              <div className="inline-flex items-center justify-center w-16 h-16 bg-ember/10 rounded-2xl border border-ember/20 mb-5">
                <Brain size={28} className="text-ember" />
              </div>
              <h2 className="font-display font-800 text-3xl sm:text-4xl text-paper mb-3">
                Learn anything,<br /><span className="text-ember">instantly.</span>
              </h2>
              <p className="text-paper/50 text-sm max-w-md mx-auto leading-relaxed">
                Ask questions, upload diagrams, get quizzes, and build study plans — 
                powered by RAG for precise, curriculum-aligned answers.
              </p>
            </div>

            {/* Feature pills */}
            <div className="flex flex-wrap justify-center gap-2 mb-10 animate-fade-up" style={{ animationDelay: '0.1s' }}>
              {[
                { icon: ImageIcon, label: 'Image Analysis' },
                { icon: Brain, label: 'RAG Knowledge' },
                { icon: Zap, label: 'Tool Calling' },
                { icon: Sparkles, label: 'Generative UI' },
              ].map(f => (
                <div key={f.label} className="flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-white/10 text-xs text-paper/60 bg-white/3">
                  <f.icon size={11} className="text-ember" />
                  {f.label}
                </div>
              ))}
            </div>

            {/* Suggestion cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 w-full max-w-xl animate-fade-up" style={{ animationDelay: '0.2s' }}>
              {SUGGESTIONS.map((s, i) => (
                <button
                  key={i}
                  onClick={() => handleSend(s.text)}
                  className="group flex items-start gap-3 p-4 rounded-xl border border-white/8 bg-white/3 hover:bg-white/6 hover:border-ember/30 transition-all text-left"
                >
                  <div className="w-7 h-7 rounded-lg bg-ember/10 border border-ember/20 flex items-center justify-center shrink-0 mt-0.5 group-hover:bg-ember/20 transition-colors">
                    <s.icon size={13} className="text-ember" />
                  </div>
                  <div>
                    <span className="text-[10px] text-ember/70 font-mono uppercase tracking-wide">{s.tag}</span>
                    <p className="text-xs text-paper/70 leading-relaxed mt-0.5">{s.text}</p>
                  </div>
                </button>
              ))}
            </div>
          </div>
        ) : (
          /* Messages */
          <div className="max-w-3xl mx-auto px-4 py-6 space-y-6">
            {messages.map((msg, idx) => (
              <div
                key={msg.id}
                className="animate-fade-up"
                style={{ animationDelay: `${Math.min(idx * 0.05, 0.3)}s` }}
              >
                {msg.role === 'user' ? (
                  /* User message */
                  <div className="flex justify-end">
                    <div className="max-w-[80%]">
                      {msg.imageUrl && (
                        <div className="mb-2 rounded-xl overflow-hidden border border-white/10">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img src={msg.imageUrl} alt="uploaded" className="max-h-48 w-full object-contain bg-black/20" />
                        </div>
                      )}
                      <div className="bg-ember/15 border border-ember/25 rounded-2xl rounded-tr-sm px-4 py-3">
                        <p className="text-sm text-paper/90 leading-relaxed whitespace-pre-wrap">{msg.content}</p>
                      </div>
                      <p className="text-right text-[10px] text-paper/25 mt-1 font-mono">
                        {msg.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </p>
                    </div>
                  </div>
                ) : (
                  /* Assistant message */
                  <div className="flex gap-3">
                    <div className="w-7 h-7 rounded-lg bg-ember/10 border border-ember/20 flex items-center justify-center shrink-0 mt-1">
                      <Brain size={13} className="text-ember" />
                    </div>
                    <div className="flex-1 min-w-0">
                      {/* RAG sources badge */}
                      {msg.ragSources && msg.ragSources.length > 0 && (
                        <div className="flex flex-wrap gap-1.5 mb-2">
                          {msg.ragSources.map(s => (
                            <span key={s.id} className="inline-flex items-center gap-1 text-[10px] px-2 py-0.5 rounded-full bg-gold/10 border border-gold/20 text-gold/80 font-mono">
                              <BookOpen size={8} />
                              {s.topic}
                            </span>
                          ))}
                        </div>
                      )}

                      {/* Message content */}
                      <div className="bg-white/3 border border-white/8 rounded-2xl rounded-tl-sm px-4 py-3">
                        {msg.content ? (
                          <div className="prose-edura text-sm">
                            <ReactMarkdown remarkPlugins={[remarkGfm]}>
                              {msg.content}
                            </ReactMarkdown>
                          </div>
                        ) : (
                          <div className="flex items-center gap-2 text-paper/40 text-sm">
                            <div className="flex gap-1">
                              <span className="w-1.5 h-1.5 bg-ember/60 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                              <span className="w-1.5 h-1.5 bg-ember/60 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                              <span className="w-1.5 h-1.5 bg-ember/60 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
                            </div>
                            Thinking...
                          </div>
                        )}
                      </div>

                      {/* Actions */}
                      {msg.content && (
                        <div className="flex items-center gap-2 mt-1.5 pl-1">
                          <p className="text-[10px] text-paper/25 font-mono">
                            {msg.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                          </p>
                          <button
                            onClick={() => copyMessage(msg.id, msg.content)}
                            className="text-[10px] text-paper/30 hover:text-ember transition-colors flex items-center gap-1"
                          >
                            {copiedId === msg.id ? <Check size={10} /> : <Copy size={10} />}
                            {copiedId === msg.id ? 'Copied' : 'Copy'}
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>
            ))}
            <div ref={messagesEndRef} />
          </div>
        )}
      </div>

      {/* Scroll to bottom button */}
      {showScrollBtn && (
        <button
          onClick={scrollToBottom}
          className="fixed bottom-28 right-6 z-20 w-8 h-8 bg-ember rounded-full flex items-center justify-center shadow-lg hover:bg-ember/80 transition-colors"
        >
          <ChevronDown size={16} className="text-white" />
        </button>
      )}

      {/* Input area */}
      <div className="relative z-10 border-t border-white/5 bg-ink/90 backdrop-blur-sm px-4 py-4">
        <div className="max-w-3xl mx-auto">
          {/* Image preview */}
          {imagePreview && (
            <div className="mb-3 flex items-start gap-2">
              <div className="relative rounded-lg overflow-hidden border border-white/15">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={imagePreview} alt="preview" className="h-20 w-auto max-w-[200px] object-contain bg-black/20" />
                <button
                  onClick={() => { setImageData(null); setImagePreview(null); if (fileInputRef.current) fileInputRef.current.value = ''; }}
                  className="absolute top-1 right-1 w-5 h-5 bg-black/70 rounded-full flex items-center justify-center hover:bg-ember/80 transition-colors"
                >
                  <X size={10} className="text-white" />
                </button>
              </div>
              <span className="text-xs text-paper/40 font-mono mt-1">Image attached</span>
            </div>
          )}

          {/* Input box */}
          <div className="flex items-end gap-3 bg-white/4 border border-white/10 rounded-2xl px-4 py-3 focus-within:border-ember/30 transition-colors">
            {/* File upload */}
            <button
              onClick={() => fileInputRef.current?.click()}
              className="shrink-0 w-8 h-8 rounded-lg border border-white/15 flex items-center justify-center text-paper/40 hover:text-ember hover:border-ember/40 transition-all mb-0.5"
              title="Upload image"
            >
              <Upload size={14} />
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleImageUpload}
              className="hidden"
            />

            {/* Textarea */}
            <textarea
              ref={textareaRef}
              value={input}
              onChange={e => { setInput(e.target.value); adjustTextarea(); }}
              onKeyDown={handleKeyDown}
              placeholder="Ask anything... or upload an image to analyze"
              rows={1}
              className="flex-1 bg-transparent text-sm text-paper placeholder-paper/30 resize-none outline-none font-mono leading-relaxed"
              style={{ maxHeight: '160px' }}
            />

            {/* Send */}
            <button
              onClick={() => handleSend()}
              disabled={isLoading || (!input.trim() && !imageData)}
              className="shrink-0 w-8 h-8 rounded-lg bg-ember flex items-center justify-center text-white hover:bg-ember/80 disabled:opacity-30 disabled:cursor-not-allowed transition-all mb-0.5"
            >
              {isLoading ? (
                <div className="w-3 h-3 border border-white/50 border-t-white rounded-full animate-spin" />
              ) : (
                <Send size={13} />
              )}
            </button>
          </div>

          <p className="text-center text-[10px] text-paper/20 font-mono mt-2">
            Edura AI · Powered by Groq · RAG-enhanced responses · Multimodal support
          </p>
        </div>
      </div>
    </div>
  );
}
