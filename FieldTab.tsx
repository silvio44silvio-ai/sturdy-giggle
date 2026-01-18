
import React, { useState } from 'react';
import { 
  MessageSquareWarning, ClipboardCheck, FileText, Plus, Search, 
  Clock, CheckCircle2, AlertTriangle, Camera, User, RefreshCw 
} from 'lucide-react';

type SubTab = 'issues' | 'checklists' | 'rfis';

const FieldTab: React.FC = () => {
  const [activeSub, setActiveSub] = useState<SubTab>('issues');

  return (
    <div className="flex flex-col h-full bg-slate-950">
      <div className="p-4 bg-slate-900/50 border-b border-slate-800 grid grid-cols-3 gap-1">
        <button onClick={() => setActiveSub('issues')} className={`p-2 rounded-xl text-[9px] font-black uppercase flex flex-col items-center gap-1 ${activeSub === 'issues' ? 'bg-cyan-600 text-white' : 'text-slate-500'}`}>
           <MessageSquareWarning className="w-4 h-4" /> Issues
        </button>
        <button onClick={() => setActiveSub('checklists')} className={`p-2 rounded-xl text-[9px] font-black uppercase flex flex-col items-center gap-1 ${activeSub === 'checklists' ? 'bg-cyan-600 text-white' : 'text-slate-500'}`}>
           <ClipboardCheck className="w-4 h-4" /> Checklist
        </button>
        <button onClick={() => setActiveSub('rfis')} className={`p-2 rounded-xl text-[9px] font-black uppercase flex flex-col items-center gap-1 ${activeSub === 'rfis' ? 'bg-cyan-600 text-white' : 'text-slate-500'}`}>
           <FileText className="w-4 h-4" /> RFIs
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-4 pb-20">
        {activeSub === 'issues' && (
          <div className="space-y-3">
            <div className="flex justify-between items-center px-1">
               <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Abertas no Canteiro</span>
               <button className="bg-cyan-600 p-2 rounded-lg text-white"><Plus className="w-4 h-4"/></button>
            </div>
            
            <IssueCard 
              id="IS-204" title="Falta de Proteção Periférica - Pav 12" 
              priority="Alta" status="Aberto" date="Há 2h" responsible="Eng. Ricardo" 
            />
            <IssueCard 
              id="IS-201" title="Vazamento Hidráulico - Prumada B" 
              priority="Média" status="Aberto" date="Há 1 dia" responsible="Mestre João" 
            />
          </div>
        )}

        {activeSub === 'checklists' && (
          <div className="space-y-3">
             <div className="bg-slate-900 p-4 rounded-2xl border border-slate-800 flex items-center justify-between">
                <div>
                   <p className="text-xs font-black text-white uppercase">Diário de Obra Digital</p>
                   <p className="text-[9px] text-slate-500 font-bold uppercase">Sincronizado via MasterCloud</p>
                </div>
                <RefreshCw className="w-4 h-4 text-green-500" />
             </div>
             
             <ChecklistRow title="Inspeção de Armadura - Laje N10" progress={85} />
             <ChecklistRow title="Segurança do Trabalho (Semanal)" progress={20} />
             <ChecklistRow title="Recebimento de Concreto" progress={0} />
          </div>
        )}

        {activeSub === 'rfis' && (
          <div className="flex flex-col items-center justify-center h-full text-center opacity-40">
             <FileText className="w-12 h-12 mb-2" />
             <p className="text-xs font-black uppercase">Nenhuma RFI pendente</p>
          </div>
        )}
      </div>
    </div>
  );
};

const IssueCard = ({ id, title, priority, status, date, responsible }: any) => (
  <div className="bg-slate-900 border border-slate-800 p-4 rounded-2xl space-y-3">
    <div className="flex justify-between items-start">
       <span className="text-[8px] font-black text-cyan-500 bg-cyan-500/10 px-2 py-0.5 rounded uppercase">{id}</span>
       <span className={`text-[8px] font-black uppercase ${priority === 'Alta' ? 'text-red-500' : 'text-amber-500'}`}>{priority}</span>
    </div>
    <p className="text-xs font-bold text-white uppercase leading-tight">{title}</p>
    <div className="flex items-center justify-between pt-2 border-t border-slate-800/50">
       <div className="flex items-center gap-2">
          <User className="w-3 h-3 text-slate-500" />
          <span className="text-[9px] font-bold text-slate-400 uppercase">{responsible}</span>
       </div>
       <span className="text-[9px] font-bold text-slate-600 uppercase">{date}</span>
    </div>
  </div>
);

const ChecklistRow = ({ title, progress }: any) => (
  <div className="bg-slate-900/50 border border-slate-800 p-4 rounded-2xl">
     <div className="flex justify-between items-center mb-2">
        <span className="text-[10px] font-black text-white uppercase">{title}</span>
        <span className="text-[10px] font-lcd text-cyan-400">{progress}%</span>
     </div>
     <div className="w-full h-1 bg-slate-950 rounded-full overflow-hidden">
        <div className="h-full bg-cyan-500 transition-all" style={{ width: `${progress}%` }} />
     </div>
  </div>
);

export default FieldTab;
