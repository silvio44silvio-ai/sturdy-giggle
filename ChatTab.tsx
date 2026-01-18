
import React, { useState, useEffect, useRef, useMemo } from 'react';
import { 
  Send, Users, Bot, User, Image as ImageIcon, Search, 
  X, Check, RefreshCw, Hash, ChevronLeft, MoreVertical, 
  Plus, Radio, Circle, HardHat, Zap, Droplets, LayoutGrid 
} from 'lucide-react';
import { GoogleGenAI } from "@google/genai";
import { Language } from '../App';

interface Group {
  id: string;
  name: string;
  type: 'channel' | 'direct' | 'ai';
  icon: React.ReactNode;
  members?: number;
  lastMessage?: string;
  online?: boolean;
}

interface Message { 
  id: string; 
  groupId: string;
  text?: string; 
  image?: string; 
  sender: 'me' | 'ai' | 'other'; 
  senderName: string; 
  timestamp: Date; 
}

const CHAT_TRANS = {
  pt: { 
    aiName: "MasterScan AI", 
    placeholder: "Mensagem...", 
    team: "Central de Comunicação", 
    active: "Conectado à Rede Obra", 
    prompt: "Você é um assistente técnico de engenharia civil da MasterScan. Responda de forma curta e profissional em Português.",
    groups: "Grupos de Obra",
    directs: "Contatos Diretos",
    createGroup: "Novo Canal",
    online: "Online",
    typing: "Processando...",
    error: "Erro na conexão com a IA. Verifique sua chave API."
  },
  en: { 
    aiName: "MasterScan AI", 
    placeholder: "Message...", 
    team: "Communication Hub", 
    active: "Connected to Site Network", 
    prompt: "You are a civil engineering technical assistant from MasterScan. Answer concisely and professionally in English.",
    groups: "Work Groups",
    directs: "Direct Contacts",
    createGroup: "New Channel",
    online: "Online",
    typing: "Processing...",
    error: "AI Connection error. Check your API Key."
  }
};

interface ChatProps { language: Language }

const ChatTab: React.FC<ChatProps> = ({ language }) => {
  const t = useMemo(() => CHAT_TRANS[language] || CHAT_TRANS.en, [language]);
  
  const [activeGroupId, setActiveGroupId] = useState<string>('ai');
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [messages, setMessages] = useState<Message[]>([
    { id: '1', groupId: 'ai', text: 'MasterScan AI Online. Como posso auxiliar na engenharia hoje?', sender: 'ai', senderName: 'AI Bot', timestamp: new Date() }
  ]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  const groups: Group[] = [
    { id: 'ai', name: 'MasterScan AI', type: 'ai', icon: <Bot className="w-4 h-4 text-cyan-400" />, online: true },
    { id: 'obra-geral', name: 'Obra Central', type: 'channel', icon: <Hash className="w-4 h-4 text-slate-400" />, members: 12 },
    { id: 'eletrica', name: 'Equipe Elétrica', type: 'channel', icon: <Zap className="w-4 h-4 text-yellow-500" />, members: 4 },
    { id: 'mestre', name: 'Mestre João', type: 'direct', icon: <HardHat className="w-4 h-4 text-orange-400" />, online: true },
  ];

  const activeGroup = useMemo(() => groups.find(g => g.id === activeGroupId) || groups[0], [activeGroupId]);

  useEffect(() => {
    if (scrollRef.current) scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
  }, [messages, isTyping, activeGroupId]);

  const filteredMessages = useMemo(() => 
    messages.filter(m => m.groupId === activeGroupId), 
  [messages, activeGroupId]);

  const sendMessage = async () => {
    if (!input.trim() || isTyping) return;
    
    const userText = input.trim();
    const myMsg: Message = { 
      id: Date.now().toString(), 
      groupId: activeGroupId,
      text: userText, 
      sender: 'me', 
      senderName: 'Você', 
      timestamp: new Date() 
    };
    
    setMessages(prev => [...prev, myMsg]);
    setInput('');

    if (activeGroupId === 'ai') {
      setIsTyping(true);
      try {
        const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });
        const response = await ai.models.generateContent({
          model: 'gemini-3-flash-preview',
          contents: userText,
          config: { 
            systemInstruction: t.prompt,
            temperature: 0.7,
            topP: 0.8,
            topK: 40
          }
        });

        const aiText = response.text || "Não consegui processar sua dúvida técnica no momento.";

        setMessages(prev => [...prev, { 
          id: (Date.now() + 1).toString(), 
          groupId: 'ai',
          text: aiText, 
          sender: 'ai', 
          senderName: t.aiName, 
          timestamp: new Date() 
        }]);
      } catch (e) { 
        console.error("Gemini Error:", e);
        setMessages(prev => [...prev, { 
          id: (Date.now() + 1).toString(), 
          groupId: 'ai',
          text: t.error, 
          sender: 'ai', 
          senderName: 'System', 
          timestamp: new Date() 
        }]);
      } finally { 
        setIsTyping(false); 
      }
    }
  };

  return (
    <div className="flex h-full bg-slate-950 overflow-hidden">
      {/* Sidebar de Grupos */}
      <aside className={`${isSidebarOpen ? 'w-64' : 'w-0'} transition-all duration-300 border-r border-slate-800 bg-slate-900 flex flex-col overflow-hidden z-20`}>
        <div className="p-4 border-b border-slate-800 flex justify-between items-center bg-slate-950">
          <h2 className="text-[10px] font-black text-white uppercase tracking-widest">{t.team}</h2>
          <button className="p-1 text-slate-500"><Plus className="w-4 h-4"/></button>
        </div>
        
        <div className="flex-1 overflow-y-auto p-2 space-y-6 custom-scrollbar">
          <div className="space-y-1">
            <span className="text-[8px] font-black text-slate-600 uppercase px-3 mb-2 block tracking-widest">{t.groups}</span>
            {groups.filter(g => g.type !== 'direct').map(g => (
              <button 
                key={g.id}
                onClick={() => { setActiveGroupId(g.id); if (window.innerWidth < 640) setIsSidebarOpen(false); }}
                className={`w-full flex items-center gap-3 p-3 rounded-xl transition-all ${activeGroupId === g.id ? 'bg-cyan-600/10 border border-cyan-500/30 text-white' : 'text-slate-500 hover:bg-slate-800'}`}
              >
                <div className={`p-2 rounded-lg bg-slate-950 border border-slate-800 ${activeGroupId === g.id ? 'text-cyan-400' : ''}`}>
                  {g.icon}
                </div>
                <div className="text-left overflow-hidden">
                   <p className={`text-[10px] font-black uppercase truncate ${activeGroupId === g.id ? 'text-white' : 'text-slate-400'}`}>{g.name}</p>
                   {g.members && <p className="text-[7px] font-bold text-slate-600 uppercase">{g.members} Participantes</p>}
                </div>
              </button>
            ))}
          </div>
          <div className="space-y-1">
            <span className="text-[8px] font-black text-slate-600 uppercase px-3 mb-2 block tracking-widest">{t.directs}</span>
            {groups.filter(g => g.type === 'direct').map(g => (
              <button 
                key={g.id}
                onClick={() => { setActiveGroupId(g.id); if (window.innerWidth < 640) setIsSidebarOpen(false); }}
                className={`w-full flex items-center gap-3 p-3 rounded-xl transition-all ${activeGroupId === g.id ? 'bg-cyan-600/10 border border-cyan-500/30 text-white' : 'text-slate-500 hover:bg-slate-800'}`}
              >
                <div className="relative">
                  <div className="p-2 rounded-full bg-slate-950 border border-slate-800">
                    <User className="w-4 h-4" />
                  </div>
                  {g.online && <div className="absolute -bottom-0.5 -right-0.5 w-2 h-2 bg-green-500 rounded-full border-2 border-slate-900" />}
                </div>
                <div className="text-left">
                   <p className={`text-[10px] font-black uppercase truncate ${activeGroupId === g.id ? 'text-white' : 'text-slate-400'}`}>{g.name}</p>
                   <p className="text-[7px] font-bold text-slate-600 uppercase">{g.online ? t.online : 'Offline'}</p>
                </div>
              </button>
            ))}
          </div>
        </div>
      </aside>

      {/* Área do Chat */}
      <div className="flex-1 flex flex-col h-full relative">
        <header className="p-4 bg-slate-900/80 border-b border-slate-800 flex justify-between items-center backdrop-blur-md sticky top-0 z-10">
          <div className="flex items-center gap-3">
            <button onClick={() => setIsSidebarOpen(!isSidebarOpen)} className="p-2 bg-slate-800 rounded-xl text-slate-400 hover:text-white transition-colors">
              <LayoutGrid className="w-5 h-5" />
            </button>
            <div className="flex items-center gap-3">
              <div className="p-2 bg-slate-950 rounded-xl border border-slate-800">
                {activeGroup.icon}
              </div>
              <div>
                <h3 className="text-xs font-black uppercase text-white tracking-widest">{activeGroup.name}</h3>
                <div className="flex items-center gap-2">
                  <div className="w-1.5 h-1.5 bg-green-500 rounded-full animate-pulse" />
                  <span className="text-[8px] font-bold text-slate-500 uppercase tracking-widest">{t.active}</span>
                </div>
              </div>
            </div>
          </div>
        </header>

        <div ref={scrollRef} className="flex-1 overflow-y-auto p-6 space-y-6 custom-scrollbar pb-32">
          {filteredMessages.map((msg, index) => {
            const isMe = msg.sender === 'me';
            const showName = index === 0 || filteredMessages[index-1].sender !== msg.sender;
            
            return (
              <div key={msg.id} className={`flex flex-col ${isMe ? 'items-end' : 'items-start'} animate-in slide-in-from-bottom-2 duration-300`}>
                {showName && (
                  <span className={`text-[8px] font-black text-slate-600 uppercase mb-1.5 px-1 ${isMe ? 'text-right' : ''}`}>
                    {msg.senderName} • {msg.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </span>
                )}
                <div className={`max-w-[85%] p-4 rounded-3xl text-xs leading-relaxed shadow-xl border ${
                  isMe 
                    ? 'bg-cyan-600 border-cyan-500 text-white rounded-tr-none' 
                    : msg.sender === 'ai'
                    ? 'bg-slate-900 border-cyan-900/30 text-cyan-50 rounded-tl-none'
                    : 'bg-slate-800 border-slate-700 text-slate-200 rounded-tl-none'
                }`}>
                  {msg.text}
                </div>
              </div>
            );
          })}
          {isTyping && (
            <div className="flex items-center gap-2">
              <div className="flex gap-1">
                <div className="w-1.5 h-1.5 bg-cyan-500 rounded-full animate-bounce [animation-delay:-0.3s]" />
                <div className="w-1.5 h-1.5 bg-cyan-500 rounded-full animate-bounce [animation-delay:-0.15s]" />
                <div className="w-1.5 h-1.5 bg-cyan-500 rounded-full animate-bounce" />
              </div>
              <span className="text-[8px] font-black text-cyan-500 uppercase tracking-widest">{t.typing}</span>
            </div>
          )}
        </div>

        <div className="p-6 bg-gradient-to-t from-slate-950 via-slate-950 to-transparent absolute bottom-0 inset-x-0">
          <div className="flex items-center gap-3 bg-slate-900/80 backdrop-blur-md p-2 pl-4 rounded-[2rem] border border-slate-800 shadow-2xl">
            <button className="p-2 text-slate-500 hover:text-cyan-400 transition-colors"><Plus className="w-5 h-5"/></button>
            <input 
              type="text" 
              placeholder={t.placeholder} 
              className="flex-1 bg-transparent outline-none text-xs p-2 text-white placeholder:text-slate-600" 
              value={input} 
              onChange={e => setInput(e.target.value)} 
              onKeyDown={e => e.key === 'Enter' && sendMessage()} 
            />
            <button 
              onClick={sendMessage} 
              disabled={isTyping}
              className={`p-3 rounded-2xl transition-all shadow-lg ${input.trim() && !isTyping ? 'bg-cyan-600 text-white scale-110' : 'bg-slate-800 text-slate-500'}`}
            >
              <Send className="w-5 h-5" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ChatTab;
