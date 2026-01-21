
import React, { useState, useRef, useEffect } from 'react';
import { geminiService } from '../services/geminiService';
import { ChatMessage, DonationDetails } from '../types';
import { sanitizeInput } from '../utils/security';
import { supabaseService } from '../services/supabaseService';

const Chatbot: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([
    { role: 'ai', text: 'Namaste! I am the **Roti Bank Assistant**. How can I help you support our mission today?' }
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [donationDetails, setDonationDetails] = useState<DonationDetails | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    supabaseService.getDonationDetails()
      .then(setDonationDetails)
      .catch(err => console.error("Failed to fetch donation details for chat:", err));
  }, []);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isLoading]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || isLoading) return;

    const cleanInput = sanitizeInput(input);
    if (!cleanInput) return;

    setInput('');
    setMessages(prev => [...prev, { role: 'user', text: cleanInput }]);
    setIsLoading(true);

    const response = await geminiService.generateChatResponse(cleanInput);
    setMessages(prev => [...prev, { role: 'ai', text: response }]);
    setIsLoading(false);
  };

  const renderMessage = (text: string) => {
    const showQR = text.includes('[SHOW_QR]');
    const cleanText = text.replace('[SHOW_QR]', '').trim();
    const parts = cleanText.split(/(\*\*.*?\*\*)/g);
    
    return (
      <div className="space-y-4">
        <div className="leading-relaxed">
          {parts.map((part, i) => {
            if (part.startsWith('**') && part.endsWith('**')) {
              return <strong key={i} className="font-extrabold text-emerald-900 bg-emerald-50 px-1 rounded-md">{part.slice(2, -2)}</strong>;
            }
            return <span key={i} className="font-normal text-slate-700">{part}</span>;
          })}
        </div>
        {showQR && (
          <div className="mt-6 p-4 bg-white rounded-3xl border-2 border-emerald-100 shadow-xl flex flex-col items-center">
            <img 
              src={donationDetails?.qrUrl || "QR.png.jpg"} 
              alt="Donation QR Code" 
              className="w-48 h-48 object-contain rounded-xl border border-slate-50 mb-3"
            />
            <p className="text-[10px] text-slate-400 font-bold uppercase">Scan with any UPI App</p>
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="fixed bottom-6 right-6 z-[100]">
      {isOpen ? (
        <div className="bg-white w-[350px] sm:w-[420px] h-[650px] rounded-[3rem] shadow-2xl flex flex-col overflow-hidden border border-slate-100 animate-in fade-in slide-in-from-bottom-4 duration-300">
          <div className="bg-emerald-600 p-8 text-white flex justify-between items-center shadow-lg">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center border border-white/30">
                <i className="fas fa-robot text-xl"></i>
              </div>
              <div>
                <h3 className="font-black text-lg leading-none">Roti Bank AI</h3>
                <p className="text-[9px] text-emerald-100 uppercase tracking-widest font-black">Support Assistant</p>
              </div>
            </div>
            <button onClick={() => setIsOpen(false)} className="hover:bg-white/10 p-2 rounded-lg"><i className="fas fa-times"></i></button>
          </div>

          <div ref={scrollRef} className="flex-1 overflow-y-auto p-6 space-y-6 bg-slate-50/30">
            {messages.map((msg, i) => (
              <div key={i} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                <div className={`max-w-[85%] p-4 rounded-[1.5rem] text-sm shadow-sm ${msg.role === 'user' ? 'bg-emerald-600 text-white rounded-br-none' : 'bg-white text-slate-700 rounded-bl-none border border-slate-100'}`}>
                  {renderMessage(msg.text)}
                </div>
              </div>
            ))}
            {isLoading && <div className="text-xs text-slate-400 font-bold italic">Assistant is typing...</div>}
          </div>

          <form onSubmit={handleSubmit} className="p-6 bg-white border-t border-slate-100">
            <div className="relative">
              <input 
                type="text" 
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Ask about donations..." 
                className="w-full bg-slate-50 border-2 border-slate-100 rounded-2xl px-5 py-3 pr-12 text-sm outline-none focus:border-emerald-500 transition-all"
              />
              <button type="submit" className="absolute right-2 top-2 w-8 h-8 bg-emerald-600 text-white rounded-lg flex items-center justify-center"><i className="fas fa-paper-plane text-xs"></i></button>
            </div>
          </form>
        </div>
      ) : (
        <button 
          onClick={() => setIsOpen(true)}
          className="bg-emerald-600 hover:bg-emerald-700 text-white w-16 h-16 rounded-2xl flex items-center justify-center shadow-2xl transition-all transform hover:scale-110 relative border-4 border-white"
        >
          <span className="absolute -top-1 -right-1 flex h-4 w-4">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-4 w-4 bg-red-500 border-2 border-white"></span>
          </span>
          <i className="fas fa-comment-dots text-2xl"></i>
        </button>
      )}
    </div>
  );
};

export default Chatbot;
