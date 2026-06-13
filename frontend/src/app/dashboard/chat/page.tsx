'use client';
import { useState, useRef, useEffect, useCallback } from 'react';
import { Send, Sparkles, User, Bot, Mic, Trash2, RefreshCw } from 'lucide-react';
import Header from '@/components/layout/Header';
import { chatAPI } from '@/lib/api';
import clsx from 'clsx';

interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: string; // ISO string
  suggestions?: string[];
}

const STORAGE_KEY = 'edubot_chat_history';
const MAX_STORED  = 60;

const QUICK_ACTIONS = [
  { label: 'Risk Students',   query: 'Show at-risk students',        emoji: '⚠️' },
  { label: 'System Stats',    query: 'System overview',               emoji: '📊' },
  { label: 'Schedule Lesson', query: 'How to schedule extra lesson',  emoji: '📅' },
  { label: 'Attendance',      query: 'Attendance statistics',         emoji: '📋' },
  { label: 'Grade Stats',     query: 'Grade statistics',              emoji: '📈' },
  { label: 'Recommendations', query: 'Give recommendations',          emoji: '💡' },
];

const WELCOME_CONTENT = "**EduBot — AI Assistant** 🎓\n\nSalom! Men **EduAnalytics** tizimining AI assistentiman.\n\nMen quyidagilarda yordam bera olaman:\n• Xavfli talabalar ro'yxati va tahlili\n• Qo'shimcha dars rejalashtirish\n• Baho, davomat, bashorat statistikasi\n• Tizim bo'yicha tavsiyalar\n\n**Ingliz, O'zbek, Rus** tillarida so'rashingiz mumkin!";
const WELCOME_SUGGESTIONS = ['Show risk students', 'System overview', 'Attendance stats', 'Help'];

const renderMarkdown = (text: string) =>
  text
    .replace(/\*\*(.*?)\*\*/gs, '<strong class="font-semibold text-gray-900 dark:text-slate-100">$1</strong>')
    .replace(/\*(.*?)\*/g,      '<em>$1</em>')
    .replace(/^(\d+)\.\s+/gm,  '<span class="inline-block w-5 text-indigo-500 font-bold">$1.</span> ')
    .replace(/^•\s+/gm,        '<span class="inline-block w-3 text-indigo-400 mr-1">•</span>')
    .replace(/\n/g,             '<br/>');

const TypingDots = () => (
  <div className="flex items-center gap-1 px-1 py-1">
    {[0, 1, 2].map(i => (
      <span key={i} className="w-2 h-2 bg-indigo-400 rounded-full animate-bounce"
        style={{ animationDelay: `${i * 0.15}s` }} />
    ))}
  </div>
);

// Safe localStorage helpers (client-only)
const readStorage = (): Message[] | null => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const arr = JSON.parse(raw) as Message[];
    return arr.length > 0 ? arr : null;
  } catch { return null; }
};

const writeStorage = (msgs: Message[]) => {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(msgs.slice(-MAX_STORED))); }
  catch { /* quota */ }
};

export default function ChatPage() {
  // Start with empty array — populated client-side in useEffect to avoid hydration mismatch
  const [messages, setMessages] = useState<Message[]>([]);
  const [ready, setReady]       = useState(false); // true after client mount
  const [input, setInput]       = useState('');
  const [loading, setLoading]   = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);
  const inputRef  = useRef<HTMLTextAreaElement>(null);

  const scrollBottom = useCallback(() => {
    setTimeout(() => bottomRef.current?.scrollIntoView({ behavior: 'smooth' }), 50);
  }, []);

  // Client-only: load history from localStorage after hydration
  useEffect(() => {
    const saved = readStorage();
    if (saved) {
      setMessages(saved);
    } else {
      setMessages([{
        id: 'welcome',
        role: 'assistant',
        content: WELCOME_CONTENT,
        timestamp: new Date().toISOString(),
        suggestions: WELCOME_SUGGESTIONS,
      }]);
    }
    setReady(true);
  }, []);

  // Persist to localStorage whenever messages change (only after mount)
  useEffect(() => {
    if (ready && messages.length > 0) writeStorage(messages);
  }, [messages, ready]);

  useEffect(() => { scrollBottom(); }, [messages, scrollBottom]);

  const send = useCallback(async (text: string) => {
    const userMsg = text.trim();
    if (!userMsg || loading) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      role: 'user',
      content: userMsg,
      timestamp: new Date().toISOString(),
    };
    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setLoading(true);
    scrollBottom();

    try {
      const res  = await chatAPI.send(userMsg, []);
      const data = res.data.data;
      setMessages(prev => [...prev, {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: data.text,
        timestamp: new Date().toISOString(),
        suggestions: data.suggestions,
      }]);
    } catch {
      setMessages(prev => [...prev, {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: "❌ Serverga ulanishda xatolik. Iltimos, qayta urinib ko'ring.",
        timestamp: new Date().toISOString(),
      }]);
    } finally {
      setLoading(false);
    }
  }, [loading, scrollBottom]);

  const handleKey = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      send(input);
    }
  };

  const clearChat = () => {
    try { localStorage.removeItem(STORAGE_KEY); } catch { /* noop */ }
    setMessages([{
      id: 'welcome-' + Date.now(),
      role: 'assistant',
      content: "Suhbat tozalandi. Yangi savol bering!",
      timestamp: new Date().toISOString(),
      suggestions: ['Risk students', 'System stats', 'Schedule lesson', 'Help'],
    }]);
  };

  // Format time safely (client-only — suppressHydrationWarning handles SSR diff)
  const fmtTime = (iso: string) => {
    try { return new Date(iso).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }); }
    catch { return ''; }
  };

  return (
    <>
      <Header title="AI Assistant" subtitle="EduBot — Smart educational analytics chatbot" />
      <main className="pt-16 flex flex-col h-screen">
        <div className="flex flex-col flex-1 px-6 pb-4 overflow-hidden">

          {/* Top bar */}
          <div className="flex items-center justify-between py-3 flex-shrink-0">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 bg-indigo-600 rounded-xl flex items-center justify-center">
                <Sparkles className="w-4 h-4 text-white" />
              </div>
              <div>
                <p className="text-sm font-semibold text-gray-800 dark:text-slate-200">EduBot</p>
                <p className="text-xs text-emerald-500 flex items-center gap-1">
                  <span className="w-1.5 h-1.5 bg-emerald-400 rounded-full animate-pulse inline-block" />
                  Online · Real-time DB
                </p>
              </div>
            </div>
            <button onClick={clearChat} title="Clear chat history"
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium text-gray-400 hover:text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/30 border border-gray-200 dark:border-slate-700 transition-all">
              <Trash2 className="w-3.5 h-3.5" /> Clear history
            </button>
          </div>

          {/* Quick actions */}
          <div className="flex flex-wrap gap-2 pb-3 flex-shrink-0">
            {QUICK_ACTIONS.map(({ label, query, emoji }) => (
              <button key={label} onClick={() => send(query)} disabled={loading || !ready}
                className="text-xs px-3 py-1.5 bg-white dark:bg-slate-800 border border-gray-200 dark:border-slate-700 rounded-full hover:bg-indigo-50 dark:hover:bg-indigo-950/40 hover:border-indigo-300 text-gray-600 dark:text-slate-400 transition-all disabled:opacity-50">
                {emoji} {label}
              </button>
            ))}
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto space-y-4 pr-1 pb-2 min-h-0">
            {!ready ? (
              // Skeleton placeholder while hydrating — prevents SSR/client mismatch
              <div className="flex gap-3">
                <div className="w-8 h-8 bg-indigo-600 rounded-xl flex items-center justify-center flex-shrink-0">
                  <Bot className="w-4 h-4 text-white" />
                </div>
                <div className="bg-white dark:bg-slate-800 border border-gray-100 dark:border-slate-700 rounded-2xl px-4 py-3 shadow-sm">
                  <TypingDots />
                </div>
              </div>
            ) : messages.map((msg) => (
              <div key={msg.id} className={clsx('flex gap-3', msg.role === 'user' ? 'flex-row-reverse' : 'flex-row')}>
                {/* Avatar */}
                <div className={clsx(
                  'w-8 h-8 rounded-xl flex items-center justify-center flex-shrink-0 text-white',
                  msg.role === 'assistant' ? 'bg-indigo-600' : 'bg-slate-600'
                )}>
                  {msg.role === 'assistant' ? <Bot className="w-4 h-4" /> : <User className="w-4 h-4" />}
                </div>

                {/* Bubble */}
                <div className={clsx(
                  'max-w-[75%] rounded-2xl px-4 py-3 text-sm leading-relaxed',
                  msg.role === 'assistant'
                    ? 'bg-white dark:bg-slate-800 border border-gray-100 dark:border-slate-700 text-gray-700 dark:text-slate-300 shadow-sm'
                    : 'bg-indigo-600 text-white'
                )}>
                  {msg.role === 'assistant'
                    ? <div dangerouslySetInnerHTML={{ __html: renderMarkdown(msg.content) }} />
                    : <p>{msg.content}</p>
                  }
                  {/* suppressHydrationWarning: time is always client-rendered */}
                  <p suppressHydrationWarning className={clsx(
                    'text-[10px] mt-1.5',
                    msg.role === 'assistant' ? 'text-gray-400' : 'text-indigo-200'
                  )}>
                    {fmtTime(msg.timestamp)}
                  </p>

                  {/* Suggestion chips */}
                  {msg.suggestions && msg.suggestions.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 mt-3 pt-2 border-t border-gray-100 dark:border-slate-700">
                      {msg.suggestions.map(s => (
                        <button key={s} onClick={() => send(s)} disabled={loading}
                          className="text-[11px] px-2.5 py-1 bg-indigo-50 dark:bg-indigo-950/40 text-indigo-600 dark:text-indigo-400 rounded-full hover:bg-indigo-100 dark:hover:bg-indigo-900/50 transition-colors border border-indigo-100 dark:border-indigo-800 disabled:opacity-50">
                          {s}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            ))}

            {/* Typing indicator */}
            {loading && (
              <div className="flex gap-3">
                <div className="w-8 h-8 bg-indigo-600 rounded-xl flex items-center justify-center flex-shrink-0">
                  <Bot className="w-4 h-4 text-white" />
                </div>
                <div className="bg-white dark:bg-slate-800 border border-gray-100 dark:border-slate-700 rounded-2xl px-4 py-3 shadow-sm">
                  <TypingDots />
                </div>
              </div>
            )}

            <div ref={bottomRef} />
          </div>

          {/* Input */}
          <div className="pt-3 border-t border-gray-100 dark:border-slate-800 flex-shrink-0">
            <div className="flex gap-2 items-end">
              <div className="flex-1 relative">
                <textarea
                  ref={inputRef}
                  rows={1}
                  value={input}
                  onChange={e => {
                    setInput(e.target.value);
                    e.target.style.height = 'auto';
                    e.target.style.height = Math.min(e.target.scrollHeight, 120) + 'px';
                  }}
                  onKeyDown={handleKey}
                  placeholder="Ask anything… (Enter to send, Shift+Enter for new line)"
                  disabled={loading || !ready}
                  className="w-full resize-none rounded-2xl border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm text-gray-700 dark:text-slate-300 placeholder-gray-400 px-4 py-3 pr-10 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent disabled:opacity-60 transition-all"
                  style={{ minHeight: '44px', maxHeight: '120px', overflowY: 'auto' }}
                />
                <Mic className="absolute right-3 bottom-3 w-4 h-4 text-gray-300" />
              </div>
              <button
                onClick={() => send(input)}
                disabled={loading || !input.trim() || !ready}
                className={clsx(
                  'w-11 h-11 rounded-2xl flex items-center justify-center transition-all flex-shrink-0',
                  input.trim() && !loading && ready
                    ? 'bg-indigo-600 hover:bg-indigo-700 text-white shadow-lg shadow-indigo-200 dark:shadow-indigo-900/30'
                    : 'bg-gray-100 dark:bg-slate-800 text-gray-400 cursor-not-allowed'
                )}
              >
                {loading ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
              </button>
            </div>
            <p className="text-[10px] text-gray-400 text-center mt-2">
              EduBot uses live database data · Supports EN / UZ / RU · No external API required
            </p>
          </div>

        </div>
      </main>
    </>
  );
}
