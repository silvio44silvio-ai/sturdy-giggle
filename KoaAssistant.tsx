
import React, { useState, useRef, useEffect } from 'react';
import { MessageSquare, Sparkles, X, Send, Radio, Bot, Zap, Info, ShieldCheck, Waves } from 'lucide-react';
import { GoogleGenAI } from "@google/genai";

interface KoaAssistantProps {
  onClose: () => void;
}

export const KoaAssistant: React.FC<KoaAssistantProps> = ({ onClose }) => {
  const [messages, setMessages] = useState<{role: 'user' | 'koa', text: string}[]>([
    { role: 'koa', text: 'Aloha, Operativo! Eu sou KOA, seu Mestre Navegador Virtual. Como posso ajudar na sua missão hoje? Posso explicar nossa telemetria, rotas ou protocolos de segurança.' }
  ]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
  }, [messages, isTyping]);

  const handleKoaResponse = async (userText: string) => {
    setIsTyping(true);
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      const prompt = `
        Você é KOA, o assistente técnico e mestre navegador do aplicativo BussulVa'a Elite. 
        Sua missão é explicar como o app funciona tecnicamente para remadores de elite.
        
        INFORMAÇÕES TÉCNICAS DO APP:
        - SPM (Strokes Per Minute): Cadência medida pelo acelerômetro. Ideal entre 55-65 para OC6 e 70-80 para OC1.
        - DPS (Distance Per Stroke): Eficiência do deslize. Quanto maior, mais técnica a remada.
        - RADAR TÁTICO: Integração de GPS com IA para rotas Diretas, Costeiras ou por Canais de Corrente.
        - SEGURANÇA GEMINI: Analisa ventos (>25 nós é perigoso), balneabilidade e riscos de tsunami.
        - METRÔNOMO (Tactical Pacer): Ajuda a manter o ritmo constante (cadência).
        
        REGRAS DE RESPOSTA:
        1. Use termos havaianos: "Aloha", "Mahalo" (obrigado), "Imua" (avante), "Hoe" (remar).
        2. Seja técnico, mas motivador (espírito de Ohana).
        3. Responda de forma concisa em português.
        
        PERGUNTA DO USUÁRIO: "${userText}"
      `;

      const response = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: prompt
      });

      setMessages(prev => [...prev, { role: 'koa', text: response.text || "Perdão, tive um erro na frequência de rádio. Imua!" }]);
    } catch (error) {
      setMessages(prev => [...prev, { role: 'koa', text: "Conexão instável em alto mar. Tente novamente, guerreiro." }]);
    } finally {
      setIsTyping(false);
    }
  };

  const sendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim()) return;
    const userMsg = input;
    setMessages(prev => [...prev, { role: 'user', text: userMsg }]);
    setInput('');
    handleKoaResponse(userMsg);
  };

  return (
    <div className="fixed inset-0 z-[5000] bg-black/80 backdrop-blur-xl flex items-center justify-center p-4 animate-in fade-in duration-300">
      <div className="w-full max-w-md bg-slate-900 border border-cyan-500/30 rounded-[2.5rem] shadow-[0_0_40px_rgba(34,211,238,0.2)] flex flex-col h-[80vh] overflow-hidden">
        
        {/* HEADER KOA */}
        <div className="p-6 bg-gradient-to-r from-cyan-600 to-cyan-800 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-white/20 rounded-full flex flex-col items-center justify-center border border-white/30 animate-pulse">
              <Bot size={20} className="text-white" />
              <span className="text-[7px] font-black text-white/60 -mt-0.5 uppercase tracking-tighter leading-none">KOA</span>
            </div>
            <div>
              <h3 className="logo-font text-sm font-black italic text-white uppercase tracking-tighter">KOA NAVIGATOR</h3>
              <div className="flex items-center gap-2">
                <span className="w-1.5 h-1.5 bg-emerald-400 rounded-full animate-pulse" />
                <span className="text-[8px] font-black text-white/60 uppercase tracking-widest">Sistemas Ativos</span>
              </div>
            </div>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-white/10 rounded-xl text-white transition-colors">
            <X size={20} />
          </button>
        </div>

        {/* CHAT AREA */}
        <div ref={scrollRef} className="flex-1 overflow-y-auto p-6 space-y-6 scrollbar-hide">
          {messages.map((m, i) => (
            <div key={i} className={`flex ${m.role === 'koa' ? 'justify-start' : 'justify-end'}`}>
              <div className={`
                max-w-[85%] p-4 rounded-2xl text-[11px] font-medium leading-relaxed
                ${m.role === 'koa' 
                  ? 'bg-slate-800 border border-white/5 text-slate-200 rounded-tl-none shadow-lg' 
                  : 'bg-cyan-600 text-white rounded-tr-none shadow-xl shadow-cyan-600/10'}
              `}>
                {m.role === 'koa' && <div className="text-[7px] font-black text-cyan-400 uppercase mb-1 tracking-widest">Koa_Briefing</div>}
                {m.text}
              </div>
            </div>
          ))}
          {isTyping && (
            <div className="flex justify-start">
              <div className="bg-slate-800 p-4 rounded-2xl rounded-tl-none flex gap-1">
                <span className="w-1 h-1 bg-cyan-400 rounded-full animate-bounce" style={{animationDelay: '0s'}} />
                <span className="w-1 h-1 bg-cyan-400 rounded-full animate-bounce" style={{animationDelay: '0.2s'}} />
                <span className="w-1 h-1 bg-cyan-400 rounded-full animate-bounce" style={{animationDelay: '0.4s'}} />
              </div>
            </div>
          )}
        </div>

        {/* TECH INFO TAGS (SUGESTÕES) */}
        <div className="px-6 py-2 flex gap-2 overflow-x-auto scrollbar-hide shrink-0">
          {[
            {label: 'O que é SPM?', icon: Zap},
            {label: 'Radar Tático', icon: Radio},
            {label: 'Segurança', icon: ShieldCheck},
            {label: 'O que é DPS?', icon: Waves}
          ].map((tag, i) => (
            <button 
              key={i}
              onClick={() => { setInput(tag.label); }}
              className="flex items-center gap-2 px-4 py-2 bg-white/5 border border-white/10 rounded-full text-[8px] font-black text-white/40 uppercase whitespace-nowrap hover:bg-white/10 hover:text-white transition-all"
            >
              <tag.icon size={10} />
              {tag.label}
            </button>
          ))}
        </div>

        {/* INPUT AREA */}
        <div className="p-6 bg-slate-950 border-t border-white/10 shrink-0">
          <form onSubmit={sendMessage} className="relative">
            <input 
              type="text"
              placeholder="PERGUNTE AO KOA..."
              value={input}
              onChange={(e) => setInput(e.target.value)}
              className="w-full bg-slate-900 border border-white/10 rounded-2xl py-4 pl-6 pr-14 text-[10px] font-bold text-white uppercase tracking-widest outline-none focus:border-cyan-500 transition-all"
            />
            <button type="submit" className="absolute right-2 top-1/2 -translate-y-1/2 w-10 h-10 bg-cyan-500 rounded-xl flex items-center justify-center text-white shadow-lg active:scale-90 transition-all">
              <Send size={16} />
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};
