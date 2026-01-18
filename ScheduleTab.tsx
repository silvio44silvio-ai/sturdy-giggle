
import React from 'react';
import { CalendarRange, ArrowRight, AlertCircle, CheckCircle2, Clock } from 'lucide-react';

const ScheduleTab: React.FC = () => {
  return (
    <div className="flex flex-col h-full bg-slate-950 p-4 space-y-6">
      <div className="flex items-center justify-between">
         <div className="flex items-center gap-2">
            <CalendarRange className="w-5 h-5 text-purple-400" />
            <h3 className="text-[10px] font-black text-white uppercase tracking-widest">Cronograma Executivo</h3>
         </div>
         <span className="text-[8px] font-black bg-red-500/20 text-red-500 px-3 py-1 rounded-full uppercase">Alerta de Atraso</span>
      </div>

      <div className="bg-slate-900 rounded-3xl p-6 border border-slate-800 space-y-6">
         <div className="flex justify-between items-end">
            <div>
               <p className="text-[9px] font-black text-slate-500 uppercase">Progresso Geral</p>
               <p className="text-4xl font-lcd font-bold text-white">42.8%</p>
            </div>
            <div className="text-right">
               <p className="text-[9px] font-black text-slate-500 uppercase">Fim Previsto</p>
               <p className="text-sm font-bold text-slate-300">Out/2025</p>
            </div>
         </div>
         <div className="w-full h-3 bg-slate-950 rounded-full overflow-hidden border border-slate-800">
            <div className="h-full bg-gradient-to-right from-purple-500 to-cyan-500" style={{ width: '42.8%' }} />
         </div>
      </div>

      <div className="space-y-4 overflow-y-auto pb-20">
         <h4 className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-2">Marcos Críticos</h4>
         
         <TaskItem 
           title="Estrutura Pavimento 15" status="delayed" 
           info="Atraso: 2 dias" color="red" progress={65} 
         />
         <TaskItem 
           title="Alvenaria de Vedação - Bloco A" status="active" 
           info="No prazo" color="cyan" progress={30} 
         />
         <TaskItem 
           title="Instalações Hidrossanitárias" status="active" 
           info="Inicia em 5 dias" color="purple" progress={0} 
         />
         <TaskItem 
           title="Concretagem Radier - Bloco B" status="done" 
           info="Finalizado em 12/05" color="green" progress={100} 
         />
      </div>
    </div>
  );
};

const TaskItem = ({ title, status, info, color, progress }: any) => {
  const colorClass = color === 'red' ? 'text-red-500' : color === 'green' ? 'text-green-500' : color === 'purple' ? 'text-purple-400' : 'text-cyan-400';
  const borderClass = color === 'red' ? 'border-red-500/20' : 'border-slate-800';

  return (
    <div className={`bg-slate-900/40 border ${borderClass} p-4 rounded-2xl space-y-3`}>
       <div className="flex justify-between items-center">
          <p className="text-xs font-bold text-white uppercase">{title}</p>
          {status === 'delayed' && <AlertCircle className="w-4 h-4 text-red-500 animate-pulse" />}
          {status === 'done' && <CheckCircle2 className="w-4 h-4 text-green-500" />}
       </div>
       <div className="flex justify-between items-center text-[9px] font-black uppercase">
          <span className={colorClass}>{info}</span>
          <span className="text-slate-500">{progress}%</span>
       </div>
       <div className="w-full h-1 bg-slate-950 rounded-full overflow-hidden">
          <div className={`h-full bg-current ${colorClass}`} style={{ width: `${progress}%` }} />
       </div>
    </div>
  );
};

export default ScheduleTab;
