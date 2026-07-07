import React, { useState, useRef, useEffect } from 'react';
import { Layout } from '@/components/Layout';
import { motion, AnimatePresence } from 'framer-motion';
import { Send, Bot, User, Paperclip, Loader2, RefreshCw } from 'lucide-react';

interface Message {
  id: string;
  sender: 'ai' | 'user';
  text: string;
  /** When true the bubble shows the retrying indicator instead of text */
  retrying?: boolean;
}

interface ApiMessage {
  role: 'user' | 'model';
  text: string;
}

const suggestedQuestions = [
  "I lost my Aadhaar card",
  "Schemes for students",
  "How to apply for passport?",
  "Report a pothole",
  "PM Kisan eligibility",
  "Ration card documents",
  "PAN card application",
  "Voter ID registration"
];

const API_BASE = '/api';

type StreamCallbacks = {
  onToken: (token: string) => void;
  onRetrying: (attempt: number) => void;
};

async function streamChat(
  apiMessages: ApiMessage[],
  { onToken, onRetrying }: StreamCallbacks,
  signal: AbortSignal,
): Promise<void> {
  const response = await fetch(`${API_BASE}/chat`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ messages: apiMessages }),
    signal,
  });

  if (!response.ok) {
    const err = await response.json().catch(() => ({ error: 'Request failed' }));
    throw new Error(err.error || `HTTP ${response.status}`);
  }

  const reader = response.body?.getReader();
  if (!reader) throw new Error('No response body');

  const decoder = new TextDecoder();
  let buffer = '';

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;

    buffer += decoder.decode(value, { stream: true });
    const lines = buffer.split('\n');
    buffer = lines.pop() ?? '';

    for (const line of lines) {
      if (!line.startsWith('data: ')) continue;
      const payload = line.slice(6).trim();
      if (payload === '[DONE]') return;

      try {
        const parsed = JSON.parse(payload) as {
          text?: string;
          error?: string;
          status?: string;
          attempt?: number;
          exhausted?: boolean;
        };

        if (parsed.error) {
          // Give users a human-readable message instead of raw API text
          const isOverload =
            parsed.error.includes('503') ||
            parsed.error.includes('high demand') ||
            parsed.error.includes('overloaded') ||
            parsed.error.includes('RESOURCE_EXHAUSTED') ||
            parsed.exhausted;

          throw new Error(
            isOverload
              ? 'The AI service is temporarily unavailable due to high demand. Please try again in a moment.'
              : parsed.error,
          );
        }

        if (parsed.status === 'retrying' && parsed.attempt !== undefined) {
          onRetrying(parsed.attempt);
          continue;
        }

        if (parsed.text) {
          onToken(parsed.text);
        }
      } catch (e) {
        if (e instanceof SyntaxError) continue;
        throw e;
      }
    }
  }
}

export default function AIAssistant() {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: 'welcome',
      sender: 'ai',
      text: "Namaste! 🙏 I am Sahayak, your AI-powered civic companion. I can help you with government schemes, documents, complaints, and more. How can I assist you today?"
    }
  ]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const abortRef = useRef<AbortController | null>(null);

  // Cancel in-flight stream on unmount
  useEffect(() => () => { abortRef.current?.abort(); }, []);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isTyping]);

  const buildApiHistory = (msgs: Message[]): ApiMessage[] =>
    msgs
      .filter(m => m.id !== 'welcome')
      .map(m => ({
        role: m.sender === 'user' ? 'user' : 'model',
        text: m.text,
      }));

  const handleSend = async (text: string) => {
    if (!text.trim() || isTyping) return;

    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    const userMsg: Message = { id: Date.now().toString(), sender: 'user', text: text.trim() };
    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setIsTyping(true);

    const aiMsgId = `ai-${Date.now()}`;
    let accumulated = '';

    const historyBeforeAi = buildApiHistory([...messages, userMsg]);

    try {
      // Insert a blank AI message to stream into
      setMessages(prev => [...prev, { id: aiMsgId, sender: 'ai', text: '' }]);
      setIsTyping(false);

      await streamChat(
        historyBeforeAi,
        {
          onToken: (token) => {
            accumulated += token;
            setMessages(prev =>
              prev.map(m =>
                m.id === aiMsgId ? { ...m, text: accumulated, retrying: false } : m
              )
            );
          },
          onRetrying: (_attempt) => {
            // Only show the retrying indicator if no real text has arrived yet
            if (!accumulated) {
              setMessages(prev =>
                prev.map(m =>
                  m.id === aiMsgId ? { ...m, retrying: true } : m
                )
              );
            }
          },
        },
        controller.signal,
      );
    } catch (err: unknown) {
      if (err instanceof Error && err.name === 'AbortError') return;
      const errorText = err instanceof Error
        ? err.message
        : 'Something went wrong. Please try again.';
      setMessages(prev =>
        prev.map(m =>
          m.id === aiMsgId ? { ...m, text: `⚠️ ${errorText}`, retrying: false } : m
        )
      );
    } finally {
      setIsTyping(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend(input);
    }
  };

  const handleNewConversation = () => {
    abortRef.current?.abort();
    setMessages([messages[0]]);
    setIsTyping(false);
  };

  return (
    <Layout>
      <div className="flex-1 max-w-7xl w-full mx-auto p-4 sm:p-6 lg:p-8 flex gap-6 h-[calc(100vh-64px)]">

        {/* Left Sidebar (Desktop) */}
        <div className="hidden lg:flex flex-col w-80 shrink-0 bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden">
          <div className="p-4 border-b border-gray-100 bg-gray-50/50">
            <button
              onClick={handleNewConversation}
              className="w-full flex items-center justify-center gap-2 py-3 px-4 bg-primary text-white font-medium rounded-xl hover:bg-primary/90 transition-colors"
            >
              <Bot className="w-5 h-5" />
              New Conversation
            </button>
          </div>
          <div className="flex-1 overflow-y-auto p-4">
            <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-4">Suggested Queries</h3>
            <div className="space-y-2">
              {suggestedQuestions.map((q, idx) => (
                <button
                  key={idx}
                  onClick={() => handleSend(q)}
                  disabled={isTyping}
                  className="block w-full text-left px-4 py-3 rounded-xl text-sm text-gray-700 bg-gray-50 hover:bg-gray-100 transition-colors border border-transparent hover:border-gray-200 disabled:opacity-50"
                >
                  {q}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Main Chat Area */}
        <div className="flex-1 flex flex-col bg-gray-50 rounded-2xl shadow-sm border border-gray-200 overflow-hidden relative">

          {/* Header */}
          <div className="px-6 py-4 bg-white border-b border-gray-200 flex items-center justify-between z-10 shrink-0">
            <div className="flex items-center gap-4">
              <div className="relative">
                <div className="w-10 h-10 bg-primary/10 rounded-full flex items-center justify-center text-primary">
                  <Bot className="w-6 h-6" />
                </div>
                <div className="absolute bottom-0 right-0 w-3 h-3 bg-green-500 border-2 border-white rounded-full"></div>
              </div>
              <div>
                <h2 className="text-lg font-bold text-gray-900 flex items-center gap-2">
                  Sahayak AI <span className="text-xl">🤖</span>
                </h2>
                <p className="text-xs font-medium text-gray-500">Powered by Google Gemini · Your 24/7 Civic Companion</p>
              </div>
            </div>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-6">
            <AnimatePresence initial={false}>
              {messages.map((msg) => (
                <motion.div
                  key={msg.id}
                  initial={{ opacity: 0, y: 10, scale: 0.95 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  transition={{ duration: 0.2 }}
                  className={`flex items-end gap-3 max-w-[85%] ${msg.sender === 'user' ? 'ml-auto flex-row-reverse' : ''}`}
                >
                  {/* Avatar */}
                  <div className={`shrink-0 w-8 h-8 rounded-full flex items-center justify-center shadow-sm
                    ${msg.sender === 'user' ? 'bg-gray-200 text-gray-600' : 'bg-primary text-white'}`}
                  >
                    {msg.sender === 'user' ? <User className="w-5 h-5" /> : <Bot className="w-5 h-5" />}
                  </div>

                  {/* Bubble */}
                  <div className={`px-5 py-3.5 rounded-2xl shadow-sm whitespace-pre-wrap text-[15px] leading-relaxed
                    ${msg.sender === 'user'
                      ? 'bg-primary text-white rounded-br-none'
                      : 'bg-white text-gray-800 border border-gray-100 rounded-bl-none'
                    }`}
                  >
                    {msg.retrying ? (
                      /* Retrying indicator */
                      <span className="flex items-center gap-2 text-amber-600 text-sm font-medium">
                        <RefreshCw className="w-4 h-4 animate-spin shrink-0" />
                        The AI service is temporarily busy. Retrying…
                      </span>
                    ) : msg.text === '' && msg.sender === 'ai' ? (
                      /* Waiting for first token — bouncing dots */
                      <span className="flex gap-1.5 items-center py-0.5">
                        <motion.span className="w-2 h-2 bg-gray-400 rounded-full inline-block" animate={{ y: [0, -5, 0] }} transition={{ repeat: Infinity, duration: 0.6, delay: 0 }} />
                        <motion.span className="w-2 h-2 bg-gray-400 rounded-full inline-block" animate={{ y: [0, -5, 0] }} transition={{ repeat: Infinity, duration: 0.6, delay: 0.2 }} />
                        <motion.span className="w-2 h-2 bg-gray-400 rounded-full inline-block" animate={{ y: [0, -5, 0] }} transition={{ repeat: Infinity, duration: 0.6, delay: 0.4 }} />
                      </span>
                    ) : (
                      msg.text.split('\n').map((line, i) => {
                        if (line.includes('**')) {
                          const parts = line.split('**');
                          return (
                            <span key={i} className="block">
                              {parts.map((part, j) => (j % 2 === 1 ? <strong key={j}>{part}</strong> : part))}
                            </span>
                          );
                        }
                        return <span key={i} className="block">{line}</span>;
                      })
                    )}
                  </div>
                </motion.div>
              ))}

              {isTyping && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.9 }}
                  className="flex items-end gap-3 max-w-[85%]"
                >
                  <div className="shrink-0 w-8 h-8 rounded-full bg-primary text-white flex items-center justify-center shadow-sm">
                    <Bot className="w-5 h-5" />
                  </div>
                  <div className="px-5 py-4 bg-white border border-gray-100 rounded-2xl rounded-bl-none shadow-sm flex gap-1.5 items-center">
                    <motion.div className="w-2 h-2 bg-gray-400 rounded-full" animate={{ y: [0, -5, 0] }} transition={{ repeat: Infinity, duration: 0.6, delay: 0 }} />
                    <motion.div className="w-2 h-2 bg-gray-400 rounded-full" animate={{ y: [0, -5, 0] }} transition={{ repeat: Infinity, duration: 0.6, delay: 0.2 }} />
                    <motion.div className="w-2 h-2 bg-gray-400 rounded-full" animate={{ y: [0, -5, 0] }} transition={{ repeat: Infinity, duration: 0.6, delay: 0.4 }} />
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
            <div ref={messagesEndRef} />
          </div>

          {/* Input Area */}
          <div className="p-4 bg-white border-t border-gray-200">
            <div className="flex gap-3">
              {/* Mobile suggested queries */}
              <div className="lg:hidden flex gap-2 overflow-x-auto pb-3 mb-2 -mx-4 px-4 scrollbar-hide">
                {suggestedQuestions.slice(0, 4).map((q, idx) => (
                  <button
                    key={idx}
                    onClick={() => handleSend(q)}
                    disabled={isTyping}
                    className="shrink-0 px-3 py-1.5 bg-gray-100 hover:bg-gray-200 text-gray-700 text-xs font-medium rounded-full whitespace-nowrap transition-colors disabled:opacity-50"
                  >
                    {q}
                  </button>
                ))}
              </div>
            </div>
            <div className="flex items-end gap-2 bg-gray-50 p-2 rounded-2xl border border-gray-200 focus-within:border-primary focus-within:ring-1 focus-within:ring-primary transition-all">
              <button type="button" className="p-3 text-gray-400 hover:text-gray-600 rounded-xl transition-colors">
                <Paperclip className="w-5 h-5" />
              </button>
              <textarea
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="Ask Sahayak..."
                className="flex-1 max-h-32 min-h-[44px] bg-transparent border-none resize-none focus:ring-0 py-3 px-2 text-gray-700 text-base"
                rows={1}
              />
              <button
                onClick={() => handleSend(input)}
                disabled={!input.trim() || isTyping}
                className="p-3 bg-primary text-white rounded-xl hover:bg-primary/90 disabled:opacity-50 disabled:hover:bg-primary transition-colors shadow-sm"
              >
                {isTyping ? <Loader2 className="w-5 h-5 animate-spin" /> : <Send className="w-5 h-5" />}
              </button>
            </div>
            <p className="text-center text-[11px] text-gray-400 mt-3 font-medium">
              Sahayak is powered by Google Gemini. Verify important information with official sources.
            </p>
          </div>
        </div>
      </div>
    </Layout>
  );
}
