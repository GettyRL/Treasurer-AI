import React, { useState, useRef, useEffect } from 'react';
import { ChatMessage } from '../types';
import { sendMessageToChatbot } from '../services/geminiService';

const ChatInterface: React.FC = () => {
  const [messages, setMessages] = useState<ChatMessage[]>([
    { id: '1', role: 'model', text: 'Treasurer.ai Agent online. How can I assist with your liquidity planning today?', timestamp: new Date() }
  ]);
  const [input, setInput] = useState('');
  const [isThinking, setIsThinking] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isThinking]);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim()) return;

    const userMsg: ChatMessage = {
      id: Date.now().toString(),
      role: 'user',
      text: input,
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setIsThinking(true);

    try {
      const responseText = await sendMessageToChatbot(messages.concat(userMsg), input);
      const botMsg: ChatMessage = {
        id: (Date.now() + 1).toString(),
        role: 'model',
        text: responseText,
        timestamp: new Date()
      };
      setMessages(prev => [...prev, botMsg]);
    } catch (error) {
      console.error(error);
      const errorMsg: ChatMessage = {
        id: (Date.now() + 1).toString(),
        role: 'model',
        text: "System Error: Unable to connect to Neural Net (API Error).",
        timestamp: new Date()
      };
      setMessages(prev => [...prev, errorMsg]);
    } finally {
      setIsThinking(false);
    }
  };

  return (
    <div className="h-[calc(100vh-140px)] flex flex-col bg-terminal-panel border border-terminal-border rounded-xl overflow-hidden">
      <div className="bg-terminal-bg p-4 border-b border-terminal-border flex justify-between items-center">
        <h3 className="text-neon-green font-mono font-bold flex items-center gap-2">
          <span className="w-2 h-2 bg-neon-green rounded-full animate-pulse"></span>
          TREASURY AGENT (GEMINI 3 PRO)
        </h3>
        <span className="text-xs text-gray-500 font-mono">SECURE CONNECTION</span>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.map((msg) => (
          <div key={msg.id} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            <div className={`max-w-[80%] rounded-lg p-4 font-mono text-sm leading-relaxed ${
              msg.role === 'user' 
                ? 'bg-neon-cyan/10 border border-neon-cyan/50 text-white' 
                : 'bg-gray-800/50 border border-gray-700 text-gray-300'
            }`}>
              <div className="text-[10px] opacity-50 mb-1 uppercase tracking-wider">{msg.role}</div>
              {msg.text}
            </div>
          </div>
        ))}
        {isThinking && (
          <div className="flex justify-start">
            <div className="bg-gray-800/50 border border-gray-700 rounded-lg p-4 flex gap-2 items-center">
              <div className="w-2 h-2 bg-neon-green rounded-full animate-bounce"></div>
              <div className="w-2 h-2 bg-neon-green rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
              <div className="w-2 h-2 bg-neon-green rounded-full animate-bounce" style={{ animationDelay: '0.4s' }}></div>
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      <form onSubmit={handleSend} className="p-4 bg-terminal-bg border-t border-terminal-border">
        <div className="relative">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask about liquidity gaps, M&A strategies..."
            className="w-full bg-black/50 border border-gray-700 rounded-md py-3 px-4 pr-12 text-white font-mono focus:outline-none focus:border-neon-green transition-colors"
          />
          <button 
            type="submit"
            className="absolute right-2 top-2 p-1.5 text-gray-400 hover:text-neon-green transition-colors"
          >
             <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
              </svg>
          </button>
        </div>
      </form>
    </div>
  );
};

export default ChatInterface;