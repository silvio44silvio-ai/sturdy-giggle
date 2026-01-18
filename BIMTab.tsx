
import React, { useState } from 'react';
import { Box, Layers, Maximize2, Move, Ghost, Info, Building2, HardHat } from 'lucide-react';

const BIMTab: React.FC = () => {
  const [discipline, setDiscipline] = useState<'arch' | 'struct' | 'mep'>('arch');
  const [floor, setFloor] = useState(1);
  const [ghostMode, setGhostMode] = useState(false);

  return (
    <div className="flex flex-col h-full bg-slate-950">
      <div className="p-4 border-b border-slate-800 flex justify-between items-center bg-slate-900/50">
        <div className="flex items-center gap-2">
          <Box className="w-5 h-5 text-cyan-500" />
          <h3 className="text-[10px] font-black text-white uppercase tracking-widest">Visualizador Revit/Navis</h3>
        </div>
        <div className="flex gap-2">
          <button className="p-2 bg-slate-800 rounded-lg text-slate-400"><Maximize2 className="w-4 h-4"/></button>
          <button onClick={() => setGhostMode(!ghostMode)} className={`p-2 rounded-lg ${ghostMode ? 'bg-cyan-600 text-white' : 'bg-slate-800 text-slate-400'}`}><Ghost className="w-4 h-4"/></button>
        </div>
      </div>

      <div className="flex-1 relative bg-slate-900 overflow-hidden flex items-center justify-center">
        {/* Simulação de Modelo 3D com Linhas de Planta */}
        <div className={`w-full h-full relative transition-all duration-700 ${ghostMode ? 'opacity-30' : 'opacity-100'}`}>
          <div className="absolute inset-0 border-[20px] border-slate-800/20 m-8 rounded-lg shadow-2xl bg-slate-800/10 backdrop-blur-sm overflow-hidden">
             {/* Grid Técnico */}
             <div className="absolute inset-0 opacity-10" style={{backgroundImage: 'linear-gradient(#06b6d4 1px, transparent 1px), linear-gradient(90deg, #06b6d4 1px, transparent 1px)', backgroundSize: '40px 40px'}} />
             
             {/* Simulação de Desenho conforme disciplina */}
             <svg className="w-full h-full p-8 text-cyan-500/80" viewBox="0 0 400 600">
                {discipline === 'arch' && (
                  <g className="animate-in fade-in duration-500">
                    <rect x="50" y="50" width="300" height="500" fill="none" stroke="currentColor" strokeWidth="4" />
                    <line x1="200" y1="50" x2="200" y2="550" stroke="currentColor" strokeWidth="2" strokeDasharray="10 5" />
                    <rect x="70" y="70" width="100" height="150" fill="none" stroke="currentColor" strokeWidth="2" />
                    <circle cx="200" cy="300" r="40" fill="none" stroke="currentColor" strokeWidth="2" />
                  </g>
                )}
                {discipline === 'struct' && (
                  <g className="text-amber-500/80 animate-in zoom-in duration-500">
                    <rect x="60" y="60" width="280" height="480" fill="none" stroke="currentColor" strokeWidth="8" strokeDasharray="5" />
                    {[100, 200, 300, 400, 500].map(y => <line key={y} x1="60" y1={y} x2="340" y2={y} stroke="currentColor" strokeWidth="2" />)}
                    {[100, 200, 300].map(x => <line key={x} x1={x} y1="60" x2={x} y2="540" stroke="currentColor" strokeWidth="2" />)}
                  </g>
                )}
                {discipline === 'mep' && (
                  <g className="text-blue-400 animate-in slide-in-from-top duration-500">
                    <path d="M50 50 L150 150 L150 400 L350 400" fill="none" stroke="currentColor" strokeWidth="12" className="opacity-50" />
                    <path d="M350 550 L350 300 L100 300" fill="none" stroke="red" strokeWidth="8" />
                  </g>
                )}
             </svg>
          </div>
        </div>

        {/* HUD de Informação BIM */}
        <div className="absolute top-4 left-4 bg-slate-950/80 p-3 rounded-2xl border border-slate-800 backdrop-blur-md">
           <div className="flex items-center gap-2 mb-1">
              <Building2 className="w-3 h-3 text-cyan-400" />
              <span className="text-[9px] font-black text-white uppercase">Pavimento {floor}</span>
           </div>
           <p className="text-[8px] text-slate-500 font-bold uppercase">Área: 1.240,40 m²</p>
        </div>

        {/* Controles Laterais */}
        <div className="absolute right-4 top-1/2 -translate-y-1/2 flex flex-col gap-2">
           {[1, 2, 3, 4, 5].map(f => (
             <button key={f} onClick={() => setFloor(f)} className={`w-10 h-10 rounded-xl font-lcd text-xs transition-all ${floor === f ? 'bg-cyan-600 text-white' : 'bg-slate-950/80 text-slate-500 border border-slate-800'}`}>{f}</button>
           ))}
        </div>
      </div>

      <div className="p-4 bg-slate-900 border-t border-slate-800 grid grid-cols-3 gap-2">
        <button onClick={() => setDiscipline('arch')} className={`p-3 rounded-xl flex flex-col items-center gap-1 transition-all ${discipline === 'arch' ? 'bg-slate-800 text-cyan-400 border border-cyan-500/30' : 'text-slate-500'}`}>
          <Layers className="w-4 h-4" />
          <span className="text-[8px] font-black uppercase">Arquitetura</span>
        </button>
        <button onClick={() => setDiscipline('struct')} className={`p-3 rounded-xl flex flex-col items-center gap-1 transition-all ${discipline === 'struct' ? 'bg-slate-800 text-amber-500 border border-amber-500/30' : 'text-slate-500'}`}>
          <HardHat className="w-4 h-4" />
          <span className="text-[8px] font-black uppercase">Estrutura</span>
        </button>
        <button onClick={() => setDiscipline('mep')} className={`p-3 rounded-xl flex flex-col items-center gap-1 transition-all ${discipline === 'mep' ? 'bg-slate-800 text-blue-400 border border-blue-400/30' : 'text-slate-500'}`}>
          <Ghost className="w-4 h-4" />
          <span className="text-[8px] font-black uppercase">MEP / Hidro</span>
        </button>
      </div>
    </div>
  );
};

export default BIMTab;
