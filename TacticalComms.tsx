
import React, { useState, useEffect, useRef } from 'react';
import { 
  MessageSquare, Users, Send, Hash, Shield, Sparkles, 
  ArrowLeft, Info, Search, Radio, Loader2
} from 'lucide-react';
import { Squad, Message } from '../types';
import { GoogleGenAI } from "@google/genai";

const MOCK_SQUADS: Squad[] = [
  { id: '1', name: 'RIO VA\'A ELITE', description: 'Treinos táticos no Posto 6 e Arpoador.', memberCount: 124, onlineCount: 8, lastMessage: 'Condições ótimas para amanhã.', category: 'PRO' },
  { id: '2', name: 'LAGOA PERFORMANCE', description: 'Foco em cadência e técnica em água doce.', memberCount: 86, onlineCount: 3, lastMessage: 'SPM médio subiu para 64.', category: 'TRAINING' },
  { id: '3', name: 'SWELL HUNTERS', description: 'Expedições em mar aberto e travessias.', memberCount: 42, onlineCount: 5, lastMessage: 'Alerta de vento sul detectado.', category: 'PRO' }
];

export const TacticalComms: React.FC = () => {
  const [activeSquad, setActiveSquad] = useState<Squad | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [isSummarizing, setIsSummarizing] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (activeSquad) {
      setMessages([
        { id: 'm1', sender: 'Capitão Igor', text: 'Operativos, swell de 1.5m confirmado para amanhã no canal.', timestamp: '14:20' },
        { id: 'm2', sender: 'Dra. Marina', text: 'Entendido. Verificando telemetria de vento agora.', timestamp: '14:22' },
        { id: 'm3', sender: 'Sargento Va\'a', text: 'Canoas OC6 revisadas. Prontas para o lançamento.', timestamp: '14:25' }
      ]);
    }
  }, [activeSquad]);

  useEffect(() => {
    if (scrollRef.current) scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
  }, [messages]);

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim()) return;
    const newMessage: Message = {
      id: Date.now().toString(),
      sender: 'Você (Elite)',
      text: input,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };
    setMessages([...messages, newMessage]);
    setInput('');
  };

  const getAIBSummary = async () => {
    if (!activeSquad) return;
    setIsSummarizing(true);
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      const prompt = `Resuma o briefing tático deste esquadrão de remo baseado nas mensagens: ${messages.map(m => m.sender + ': ' + m.text).join(' | ')}. Forneça 3 pontos táticos rápidos em português.`;
      const response = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: prompt
      });
      const aiMessage: Message = {
        id: 'ai-' + Date.now(),
        sender: 'BUSSULVA\'A IA',
        text: response.text || "Sem dados suficientes para briefing.",
        timestamp: 'AGORA',
        isAI: true
      };
      setMessages([...messages, aiMessage]);
    } catch (e) {
      console.error(e);
    } finally {
      setIsSummarizing(false);
    }
  };

  if (activeSquad) {
    return (
      <div className="flex flex-col h-full bg-slate-950 animate-in slide-in-from-right duration-500">
        {/* HEADER DO SQUAD */}
        <div className="p-6 border-b border-white/10 flex items-center justify-between bg-slate-900/50 backdrop-blur-xl shrink-0">
          <div className="flex items-center gap-4">
            <button onClick={() => setActiveSquad(null)} className="p-2 bg-slate-800 rounded-xl text-white">
              <ArrowLeft size={18} />
            </button>
            <div>
              <h3 className="logo-font text-xs font-black italic text-white uppercase tracking-tighter">{activeSquad.name}</h3>
              <div className="flex items-center gap-2 mt-0.5">
                <div className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-pulse" />
                <span className="text-[8px] font-black text-white/40 uppercase tracking-widest">{activeSquad.onlineCount} OPERATIVOS ATIVOS</span>
              </div>
            </div>
          </div>
          <button 
            onClick={getAIBSummary}
            disabled={isSummarizing}
            className="p-3 bg-cyan-500/10 border border-cyan-500/30 rounded-2xl text-cyan-400 hover:bg-cyan-500 hover:text-white transition-all active:scale-90"
          >
            {isSummarizing ? <Loader2 size={18} className="animate-spin" /> : <Sparkles size={18} />}
          </button>
        </div>

        {/* ÁREA DE MENSAGENS */}
        <div ref={scrollRef} className="flex-1 overflow-y-auto p-6 space-y-6 scrollbar-hide bg-[url('https://www.transparenttextures.com/patterns/carbon-fibre.png')]">
          {messages.map((m) => (
            <div key={m.id} className={`flex flex-col ${m.sender.includes('Você') ? 'items-end' : 'items-start'} ${m.isAI ? 'items-center' : ''}`}>
              {!m.isAI && <span className="text-[7px] font-black text-white/30 uppercase tracking-[0.2em] mb-1 px-2">{m.sender} • {m.timestamp}</span>}
              <div className={`
                max-w-[85%] p-4 rounded-[1.5rem] text-[11px] leading-relaxed shadow-xl
                ${m.isAI 
                  ? 'bg-gradient-to-br from-cyan-600 to-cyan-800 border-2 border-cyan-400 text-white italic font-bold text-center' 
                  : m.sender.includes('Você') 
                    ? 'bg-cyan-500 text-white rounded-tr-none border border-cyan-400' 
                    : 'bg-slate-900/80 backdrop-blur-md text-white/80 rounded-tl-none border border-white/5'}
              `}>
                {m.isAI && <div className="flex justify-center mb-2"><Radio size={14} className="animate-pulse" /></div>}
                {m.text}
              </div>
            </div>
          ))}
        </div>

        {/* INPUT DE COMANDO */}
        <div className="p-6 bg-slate-950 border-t border-white/10 shrink-0">
          <form onSubmit={handleSendMessage} className="relative">
            <input 
              type="text"
              placeholder="TRANSMITIR COMANDO..."
              value={input}
              onChange={(e) => setInput(e.target.value)}
              className="w-full bg-slate-900 border border-white/10 rounded-[2rem] py-5 pl-8 pr-16 text-[10px] font-black text-white tracking-[0.1em] focus:border-cyan-500 focus:outline-none transition-all"
            />
            <button type="submit" className="absolute right-3 top-1/2 -translate-y-1/2 w-12 h-12 bg-cyan-500 rounded-full flex items-center justify-center text-white shadow-lg active:scale-90 transition-all">
              <Send size={18} />
            </button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full space-y-6 animate-in fade-in duration-500">
      <div className="px-2 space-y-4">
        <div className="flex items-center justify-between">
           <div className="flex items-center gap-3">
             <MessageSquare size={18} className="text-cyan-400" />
             <h3 className="text-[10px] font-black text-white uppercase tracking-[0.3em]">Canais de Esquadrão</h3>
           </div>
           <button className="p-2 bg-slate-900 border border-white/10 rounded-xl text-cyan-400">
             <Search size={16} />
           </button>
        </div>

        <div className="grid gap-4">
          {MOCK_SQUADS.map((squad) => (
            <button 
              key={squad.id}
              onClick={() => setActiveSquad(squad)}
              className="w-full p-6 bg-slate-900/40 border border-white/5 rounded-[2.5rem] hover:border-cyan-500/30 transition-all text-left group overflow-hidden relative"
            >
              <div className="absolute inset-0 bg-cyan-500/5 opacity-0 group-hover:opacity-100 transition-opacity" />
              <div className="flex justify-between items-start mb-3 relative z-10">
                <div>
                  <h4 className="logo-font text-xs font-black italic text-white group-hover:text-cyan-400 transition-colors uppercase tracking-tighter">{squad.name}</h4>
                  <p className="text-[8px] font-black text-white/30 uppercase mt-1 tracking-widest">{squad.category} // OPS</p>
                </div>
                <div className="px-2 py-1 bg-white/5 rounded-lg border border-white/10 flex items-center gap-1.5">
                   <Users size={10} className="text-cyan-400" />
                   <span className="text-[8px] font-black text-white/60">{squad.memberCount}</span>
                </div>
              </div>
              <p className="text-[10px] text-white/50 leading-relaxed mb-4 italic line-clamp-1 relative z-10">"{squad.lastMessage || squad.description}"</p>
              <div className="flex items-center justify-between relative z-10">
                <div className="flex items-center gap-1.5 text-[7px] font-black text-cyan-400/60 uppercase tracking-widest">
                  <Radio size={10} className="animate-pulse" /> SINAL ESTÁVEL
                </div>
                <span className="text-[7px] font-black text-white/20 uppercase tracking-[0.2em]">Sintonizar Canal</span>
              </div>
            </button>
          ))}
        </div>
      </div>

      <div className="mx-2 p-6 bg-cyan-500/5 border border-cyan-500/10 rounded-[2rem] flex items-start gap-4">
        <Shield size={24} className="text-cyan-500 shrink-0 mt-1" />
        <div>
          <p className="text-[10px] font-black text-cyan-500 uppercase tracking-widest mb-1">Comunicação Encriptada</p>
          <p className="text-[9px] leading-relaxed text-cyan-500/60 font-bold uppercase">
            Seus comandos de voz e texto são processados em canais seguros. A IA BussulVa'a monitora briefings para segurança náutica.
          </p>
        </div>
      </div>
    </div>
  );
};
