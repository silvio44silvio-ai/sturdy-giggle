
import React, { useState } from 'react';
import { 
  Users, Calendar, ShieldCheck, Search, Filter, 
  MoreVertical, CheckCircle2, AlertCircle, Clock, 
  Plus, UserPlus, Download, TrendingUp, Anchor
} from 'lucide-react';
import { Student, StaffMember } from '../types';

const MOCK_STUDENTS: Student[] = [
  { id: '1', name: 'Ricardo Almirante', status: 'ACTIVE', plan: 'ANUAL', nextPayment: '12/06/2025', lastAttendance: 'Ontem', category: 'OC6 Elite' },
  { id: '2', name: 'Juliana Maré', status: 'PENDING', plan: 'MENSAL', nextPayment: '01/05/2025', lastAttendance: 'Há 3 dias', category: 'OC1 Iniciante' },
  { id: '3', name: 'Carlos Corrente', status: 'OVERDUE', plan: 'TRIMESTRAL', nextPayment: '15/04/2025', lastAttendance: 'Há 2 semanas', category: 'V1 Pro' },
  { id: '4', name: 'Fernanda Vento', status: 'ACTIVE', plan: 'MENSAL', nextPayment: '20/05/2025', lastAttendance: 'Hoje', category: 'Surfski' },
];

const MOCK_STAFF: StaffMember[] = [
  { id: 's1', name: 'Mestre Kadu', role: 'Head Coach', status: 'ON_DUTY', contact: '(21) 9988-1122' },
  { id: 's2', name: 'Beto Resgate', role: 'Safety / Jet Ski', status: 'OFF_DUTY', contact: '(21) 9977-3344' },
];

export const ManagementSystem: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'ALUNOS' | 'FREQUENCIA' | 'STAFF'>('ALUNOS');
  const [searchTerm, setSearchTerm] = useState('');

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'ACTIVE': return 'text-emerald-400 bg-emerald-400/10 border-emerald-400/20';
      case 'PENDING': return 'text-yellow-400 bg-yellow-400/10 border-yellow-400/20';
      case 'OVERDUE': return 'text-red-400 bg-red-400/10 border-red-400/20';
      case 'ON_DUTY': return 'text-cyan-400 bg-cyan-400/10 border-cyan-400/20';
      default: return 'text-slate-400 bg-slate-400/10 border-slate-400/20';
    }
  };

  return (
    <div className="flex flex-col h-full space-y-6 animate-in fade-in duration-500 pb-10">
      {/* HEADER DE GESTÃO */}
      <div className="px-2 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Anchor size={20} className="text-cyan-400" />
          <h3 className="text-[10px] font-black text-white uppercase tracking-[0.3em]">Deck de Comando</h3>
        </div>
        <div className="flex gap-2">
          <button className="p-2 bg-slate-900 border border-white/10 rounded-xl text-white/40 hover:text-white transition-all">
            <Download size={16} />
          </button>
          <button className="px-4 py-2 bg-cyan-500 rounded-xl text-[9px] font-black text-white uppercase flex items-center gap-2 shadow-lg shadow-cyan-500/20 active:scale-95 transition-all">
            <Plus size={14} /> NOVO
          </button>
        </div>
      </div>

      {/* TABS DE GESTÃO */}
      <div className="flex p-1 bg-slate-900/80 rounded-2xl border border-white/5 mx-2">
        {['ALUNOS', 'FREQUENCIA', 'STAFF'].map((tab) => (
          <button 
            key={tab}
            onClick={() => setActiveTab(tab as any)}
            className={`flex-1 py-3 rounded-xl text-[9px] font-black uppercase transition-all ${activeTab === tab ? 'bg-slate-800 text-cyan-400 shadow-inner' : 'text-slate-500 hover:text-slate-300'}`}
          >
            {tab}
          </button>
        ))}
      </div>

      {/* CONTEÚDO */}
      <div className="px-2 space-y-4">
        {/* BUSCA RÁPIDA */}
        <div className="relative">
          <Search size={14} className="absolute left-4 top-1/2 -translate-y-1/2 text-white/20" />
          <input 
            type="text"
            placeholder="FILTRAR POR NOME OU CATEGORIA..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full bg-slate-900/40 border border-white/5 rounded-2xl py-3 pl-10 pr-4 text-[9px] font-black tracking-widest text-white focus:border-cyan-500/30 outline-none transition-all"
          />
        </div>

        {activeTab === 'ALUNOS' && (
          <div className="space-y-3">
            {MOCK_STUDENTS.map(student => (
              <div key={student.id} className="p-5 bg-slate-900/60 border border-white/5 rounded-[2rem] hover:border-white/10 transition-all group">
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <h4 className="logo-font text-[11px] font-black italic text-white uppercase tracking-tighter mb-1">{student.name}</h4>
                    <p className="text-[8px] font-black text-white/30 uppercase tracking-widest">{student.category}</p>
                  </div>
                  <div className={`px-2.5 py-1 rounded-full border text-[7px] font-black uppercase tracking-widest ${getStatusColor(student.status)}`}>
                    {student.status}
                  </div>
                </div>
                
                <div className="grid grid-cols-2 gap-4 border-t border-white/5 pt-4">
                  <div>
                    <p className="text-[7px] font-bold text-white/20 uppercase mb-1">Próximo Pgto</p>
                    <p className="text-[9px] font-black text-white/80">{student.nextPayment}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-[7px] font-bold text-white/20 uppercase mb-1">Última Remada</p>
                    <p className="text-[9px] font-black text-white/80">{student.lastAttendance}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {activeTab === 'FREQUENCIA' && (
          <div className="space-y-3">
            <div className="p-4 bg-cyan-500/5 border border-cyan-500/10 rounded-2xl flex items-center justify-between mb-2">
              <div className="flex items-center gap-2">
                <Clock size={14} className="text-cyan-400" />
                <span className="text-[9px] font-black text-white uppercase tracking-widest">Sessão de Hoje: 06:00h</span>
              </div>
              <span className="text-[9px] font-black text-cyan-400 uppercase">12 PRESENTES</span>
            </div>
            
            {MOCK_STUDENTS.map(student => (
              <div key={student.id} className="flex items-center justify-between p-4 bg-slate-900/40 border border-white/5 rounded-2xl">
                 <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-slate-800 flex items-center justify-center text-[10px] font-black text-white">
                      {student.name.charAt(0)}
                    </div>
                    <span className="text-[10px] font-black text-white/80 uppercase">{student.name}</span>
                 </div>
                 <button className={`w-8 h-8 rounded-xl border flex items-center justify-center transition-all ${student.lastAttendance === 'Hoje' ? 'bg-emerald-500 border-emerald-400 text-white' : 'bg-slate-800 border-white/10 text-white/20'}`}>
                    <CheckCircle2 size={16} />
                 </button>
              </div>
            ))}
          </div>
        )}

        {activeTab === 'STAFF' && (
          <div className="space-y-3">
            {MOCK_STAFF.map(staff => (
              <div key={staff.id} className="p-5 bg-slate-900/60 border border-white/5 rounded-[2.5rem] flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-2xl bg-slate-800 flex items-center justify-center">
                    <ShieldCheck size={20} className="text-cyan-400" />
                  </div>
                  <div>
                    <h4 className="text-[11px] font-black text-white uppercase mb-1">{staff.name}</h4>
                    <p className="text-[8px] font-bold text-white/30 uppercase tracking-widest">{staff.role}</p>
                  </div>
                </div>
                <div className="flex flex-col items-end gap-2">
                   <div className={`px-2 py-0.5 rounded-full border text-[6px] font-black uppercase tracking-widest ${getStatusColor(staff.status)}`}>
                     {staff.status === 'ON_DUTY' ? 'EM SERVIÇO' : 'OFFLINE'}
                   </div>
                   <button className="text-[8px] font-black text-cyan-400 uppercase tracking-tighter">CONTATAR</button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* ANALYTICS RÁPIDO */}
      <div className="mx-2 p-6 bg-gradient-to-br from-slate-900 to-slate-950 border border-white/5 rounded-[2.5rem] shadow-2xl overflow-hidden relative group">
        <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-30 transition-opacity">
          <TrendingUp size={60} />
        </div>
        <p className="text-[8px] font-black text-cyan-400 uppercase tracking-[0.3em] mb-4">Métricas Operacionais</p>
        <div className="grid grid-cols-2 gap-6">
          <div>
            <p className="text-2xl font-black italic text-white logo-font">R$ 12.4k</p>
            <p className="text-[7px] font-bold text-white/30 uppercase tracking-widest">Receita Mensal</p>
          </div>
          <div className="text-right">
            <p className="text-2xl font-black italic text-emerald-400 logo-font">+15%</p>
            <p className="text-[7px] font-bold text-white/30 uppercase tracking-widest">Retenção de Alunos</p>
          </div>
        </div>
      </div>
    </div>
  );
};
