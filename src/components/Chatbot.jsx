import { useState, useEffect, useRef } from 'react';
import { getItem, setItem } from '../utils/storage';

const HF_TOKEN = import.meta.env.VITE_AI_TOKEN;
const MODEL = 'meta-llama/Llama-3.2-3B-Instruct';

function buildContext(issData, newsData) {
  const news = Object.values(newsData || {}).flat().slice(0, 5);
  const pos = issData?.position;
  const crew = issData?.astronauts?.people?.map(p => p.name).join(', ') || 'Unknown';
  
  return `You are Mission Control AI.
=== DATA ===
ISS: ${pos ? `${pos.lat?.toFixed(2)}, ${pos.lon?.toFixed(2)}` : 'Unknown'}
Speed: ${issData?.speed ? Math.round(issData.speed) : '27600'} km/h
Crew: ${crew}
News: ${news.map(n => n.title).join(' | ')}
=== RULES ===
- Short answers (2-3 sentences).
- Only space/dashboard info.`;
}

export default function Chatbot({ issData, newsData }) {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState(() => {
    return getItem('chat_history') || [{ 
      role: 'assistant', 
      content: 'Welcome to Mission Control. How can I assist you?',
      id: 'welcome'
    }];
  });
  const [input, setInput] = useState('');
  const [typing, setTyping] = useState(false);
  const scrollRef = useRef(null);

  useEffect(() => {
    if (isOpen) {
      scrollRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
    setItem('chat_history', messages);
  }, [messages, isOpen]);

  const sendMessage = async (e) => {
    e?.preventDefault();
    if (!input.trim() || typing) return;

    const userMsg = { role: 'user', content: input, id: `user-${Date.now()}` };
    setInput('');
    const updated = [...messages, userMsg];
    setMessages(updated);
    setTyping(true);

    try {
      const context = buildContext(issData, newsData);
      const res = await fetch('/api/ai/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${HF_TOKEN}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          model: MODEL,
          messages: [
            { role: 'system', content: context },
            ...updated.slice(-6).map(m => ({ 
              role: m.role === 'user' ? 'user' : 'assistant', 
              content: m.content 
            }))
          ],
          max_tokens: 150,
          temperature: 0.3
        }),
      });
      
      if (!res.ok) throw new Error('API Error');
      const data = await res.json();
      const reply = data.choices?.[0]?.message?.content || 'Service unavailable.';

      setMessages(prev => [...prev, { 
        role: 'assistant', 
        content: reply.trim(), 
        id: `ai-${Date.now()}` 
      }]);
    } catch (err) {
      console.error(err);
      setMessages(prev => [...prev, {
        role: 'assistant',
        content: 'System offline. ISS at ' + (issData?.position ? `${issData.position.lat?.toFixed(2)}, ${issData.position.lon?.toFixed(2)}` : 'Orbit'),
        id: `err-${Date.now()}`
      }]);
    }
    setTyping(false);
  };

  return (
    <>
      {/* Floating Toggle Button */}
      <button 
        onClick={() => setIsOpen(!isOpen)}
        className="fixed bottom-6 right-6 w-14 h-14 rounded-full bg-blue-600 hover:bg-blue-500 shadow-2xl shadow-blue-600/40 flex items-center justify-center z-[9999] transition-all active:scale-90 border border-white/20"
      >
        {isOpen ? (
          <span className="text-2xl">✕</span>
        ) : (
          <div className="relative">
            <span className="text-2xl">🤖</span>
            <span className="absolute -top-1 -right-1 w-3 h-3 bg-green-500 rounded-full border-2 border-slate-900 animate-pulse"></span>
          </div>
        )}
      </button>

      {/* Chat Window */}
      {isOpen && (
        <div className="fixed bottom-24 right-6 w-[380px] h-[550px] max-w-[calc(100vw-48px)] flex flex-col bg-slate-900/90 backdrop-blur-xl rounded-2xl overflow-hidden border border-white/10 shadow-2xl z-[9998] animate-in slide-in-from-bottom-4 duration-300">
          <div className="p-4 bg-white/5 border-b border-white/10 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-full bg-blue-500 flex items-center justify-center text-sm">🤖</div>
              <div>
                <h3 className="font-semibold text-white text-sm">Mission Control AI</h3>
                <div className="flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-green-500"></span>
                  <span className="text-[10px] text-slate-400 uppercase tracking-widest font-bold">Llama 3.2 Live</span>
                </div>
              </div>
            </div>
          </div>

          <div className="flex-1 overflow-y-auto p-4 space-y-4 scrollbar-hide">
            {messages.map((m) => (
              <div key={m.id} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                <div className={`max-w-[85%] p-3 rounded-2xl text-sm ${
                  m.role === 'user' ? 'bg-blue-600 text-white rounded-tr-none shadow-lg' : 'bg-white/10 text-slate-200 rounded-tl-none border border-white/5'
                }`}>
                  {m.content}
                </div>
              </div>
            ))}
            {typing && (
              <div className="flex justify-start">
                <div className="bg-white/10 p-3 rounded-2xl rounded-tl-none border border-white/5 flex gap-1">
                  <div className="w-1.5 h-1.5 bg-white/40 rounded-full animate-bounce"></div>
                  <div className="w-1.5 h-1.5 bg-white/40 rounded-full animate-bounce [animation-delay:0.2s]"></div>
                  <div className="w-1.5 h-1.5 bg-white/40 rounded-full animate-bounce [animation-delay:0.4s]"></div>
                </div>
              </div>
            )}
            <div ref={scrollRef} />
          </div>

          <form onSubmit={sendMessage} className="p-4 bg-white/5 border-t border-white/10 flex gap-2">
            <input
              autoFocus
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask anything..."
              className="flex-1 bg-slate-800/50 border border-white/10 rounded-xl px-4 py-2 text-sm text-white focus:outline-none focus:border-blue-500/50"
            />
            <button type="submit" disabled={typing} className="w-10 h-10 bg-blue-600 rounded-xl flex items-center justify-center transition-transform active:scale-90 shadow-lg shadow-blue-600/20">
              <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 12h14M12 5l7 7-7 7" />
              </svg>
            </button>
          </form>
        </div>
      )}
    </>
  );
}
