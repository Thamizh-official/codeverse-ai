import React, { useState, useRef, useEffect } from 'react';
import { useAIChat } from '../context/AIChatContext';
import { MessageSquare, X, Send, Sparkles, RefreshCw, Volume2 } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export const FloatingAIAssistant: React.FC = () => {
  const { messages, isOpen, setIsOpen, sendMessage, clearChat, loading } = useAIChat();
  const [input, setInput] = useState('');
  const [feature, setFeature] = useState('chat');
  const chatEndRef = useRef<HTMLDivElement>(null);

  const featureOptions = [
    { id: 'chat', label: 'Chat' },
    { id: 'tutor', label: 'Tutor' },
    { id: 'explainer', label: 'Explain' },
    { id: 'optimizer', label: 'Optimize' },
    { id: 'detector', label: 'Bugs' },
    { id: 'coach', label: 'Coach' }
  ];

  useEffect(() => {
    if (chatEndRef.current) {
      chatEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, isOpen]);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || loading) return;
    const tempInput = input;
    setInput('');
    await sendMessage(tempInput, feature);
  };

  const handleVoicePlay = (text: string) => {
    // Simple TTS mock / web speech api synthesis
    if ('speechSynthesis' in window) {
      // Remove markdown characters for clean speech
      const cleanText = text.replace(/[*#`_\-]/g, '');
      const utterance = new SpeechSynthesisUtterance(cleanText.slice(0, 200) + (cleanText.length > 200 ? '... and so on.' : ''));
      window.speechSynthesis.cancel();
      window.speechSynthesis.speak(utterance);
    } else {
      alert('Text-to-speech is not supported in this browser.');
    }
  };

  return (
    <div className="fixed bottom-6 right-6 z-50">
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, scale: 0.8, y: 50 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.8, y: 50 }}
            transition={{ type: 'spring', damping: 20 }}
            className="glass-panel w-96 h-[500px] rounded-2xl shadow-2xl flex flex-col overflow-hidden mb-4 border border-indigo-500/30"
          >
            {/* Header */}
            <div className="bg-indigo-900/30 p-4 border-b border-white/10 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-indigo-400 animate-pulse" />
                <div>
                  <h3 className="font-semibold text-sm text-indigo-200">CodeVerse AI Companion</h3>
                  <p className="text-xs text-indigo-300/70">Always ready to guide you</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={clearChat}
                  title="Clear Chat"
                  className="p-1.5 hover:bg-white/10 rounded-lg text-indigo-300 transition-colors"
                >
                  <RefreshCw className="w-4 h-4" />
                </button>
                <button
                  onClick={() => setIsOpen(false)}
                  className="p-1.5 hover:bg-white/10 rounded-lg text-indigo-300 transition-colors"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Feature Selector tabs */}
            <div className="bg-slate-900/40 px-3 py-2 border-b border-white/5 flex gap-1.5 overflow-x-auto no-scrollbar">
              {featureOptions.map(opt => (
                <button
                  key={opt.id}
                  onClick={() => setFeature(opt.id)}
                  className={`text-xs px-2.5 py-1 rounded-full font-medium transition-all shrink-0 ${
                    feature === opt.id
                      ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/30'
                      : 'bg-white/5 text-slate-300 hover:bg-white/10'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>

            {/* Message Area */}
            <div className="flex-1 overflow-y-auto p-4 space-y-3 scrollbar-thin">
              {messages.map((msg, index) => (
                <div
                  key={index}
                  className={`flex ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}
                >
                  <div
                    className={`max-w-[85%] rounded-2xl p-3 text-xs leading-relaxed relative group ${
                      msg.sender === 'user'
                        ? 'bg-indigo-600 text-white rounded-tr-none'
                        : 'bg-slate-800/80 text-slate-200 border border-white/5 rounded-tl-none'
                    }`}
                  >
                    {msg.sender === 'ai' && (
                      <button
                        onClick={() => handleVoicePlay(msg.text)}
                        className="absolute -right-7 top-1 p-1 hover:bg-white/5 rounded text-indigo-300 opacity-0 group-hover:opacity-100 transition-opacity"
                        title="AI Voice Tutor (Listen)"
                      >
                        <Volume2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                    <span className="block font-semibold text-[10px] uppercase tracking-wider opacity-65 mb-1">
                      {msg.sender === 'user' ? 'You' : `AI ${msg.feature || 'Assistant'}`}
                    </span>
                    <div className="whitespace-pre-wrap code-editor-font">{msg.text}</div>
                  </div>
                </div>
              ))}
              {loading && (
                <div className="flex justify-start">
                  <div className="bg-slate-800/80 text-slate-400 rounded-2xl rounded-tl-none p-3 text-xs border border-white/5 flex items-center gap-2">
                    <span className="w-1.5 h-1.5 bg-indigo-400 rounded-full animate-bounce" />
                    <span className="w-1.5 h-1.5 bg-indigo-400 rounded-full animate-bounce [animation-delay:0.2s]" />
                    <span className="w-1.5 h-1.5 bg-indigo-400 rounded-full animate-bounce [animation-delay:0.4s]" />
                    <span>Analyzing your workspace...</span>
                  </div>
                </div>
              )}
              <div ref={chatEndRef} />
            </div>

            {/* Input Form */}
            <form onSubmit={handleSend} className="p-3 border-t border-white/10 flex gap-2 bg-slate-900/60">
              <input
                type="text"
                value={input}
                onChange={e => setInput(e.target.value)}
                placeholder={`Ask the AI ${featureOptions.find(f => f.id === feature)?.label}...`}
                disabled={loading}
                className="flex-1 bg-slate-950/70 border border-white/10 rounded-xl px-3.5 py-2 text-xs focus:outline-none focus:border-indigo-500 text-white placeholder-slate-500"
              />
              <button
                type="submit"
                disabled={loading || !input.trim()}
                className="bg-indigo-600 hover:bg-indigo-500 disabled:bg-slate-800 text-white p-2.5 rounded-xl transition-all cursor-pointer shadow-lg shadow-indigo-600/20"
              >
                <Send className="w-4 h-4" />
              </button>
            </form>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Launcher Bubble */}
      <motion.button
        whileHover={{ scale: 1.08 }}
        whileTap={{ scale: 0.95 }}
        onClick={() => setIsOpen(!isOpen)}
        className="w-14 h-14 bg-indigo-600 hover:bg-indigo-500 text-white rounded-full flex items-center justify-center shadow-xl cursor-pointer glow-indigo border border-indigo-400/30"
      >
        <MessageSquare className="w-6 h-6" />
        <span className="absolute -top-1.5 -right-1.5 bg-red-500 text-[10px] font-bold text-white px-2 py-0.5 rounded-full border border-slate-900 animate-pulse">
          AI
        </span>
      </motion.button>
    </div>
  );
};
