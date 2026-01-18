
import React, { useState, useEffect } from 'react';
import { Palette, Sun, Ruler, Camera, Pipette, Info, CheckCircle2, Lightbulb, Accessibility, Trash2 } from 'lucide-react';

type DesignTool = 'lux' | 'colors' | 'ergonomics';

const DesignTab: React.FC = () => {
  const [activeTool, setActiveTool] = useState<DesignTool>('lux');
  const [luxValue, setLuxValue] = useState(0);
  const [capturedColors, setCapturedColors] = useState<string[]>(['#0ea5e9', '#f43f5e', '#10b981']);

  // Simulação de Luxômetro
  useEffect(() => {
    if (activeTool !== 'lux') return;
    const interval = setInterval(() => {
      setLuxValue(Math.floor(Math.random() * 500) + 200);
    }, 1000);
    return () => clearInterval(interval);
  }, [activeTool]);

  const addColor = () => {
    const randomColor = '#' + Math.floor(Math.random()*16777215).toString(16);
    setCapturedColors([randomColor, ...capturedColors].slice(0, 8));
  };

  return (
    <div className="flex flex-col h-full bg-slate-950">
      <div className="p-4 bg-slate-900/50 border-b border-slate-800 grid grid-cols-3 gap-1">
        <button onClick={() => setActiveTool('lux')} className={`p-2 rounded-xl text-[9px] font-black uppercase flex flex-col items-center gap-1 ${activeTool === 'lux' ? 'bg-pink-600 text-white' : 'text-slate-500'}`}>
           <Sun className="w-4 h-4" /> Luxômetro
        </button>
        <button onClick={() => setActiveTool('colors')} className={`p-2 rounded-xl text-[9px] font-black uppercase flex flex-col items-center gap-1 ${activeTool === 'colors' ? 'bg-pink-600 text-white' : 'text-slate-500'}`}>
           <Pipette className="w-4 h-4" /> Cores
        </button>
        <button onClick={() => setActiveTool('ergonomics')} className={`p-2 rounded-xl text-[9px] font-black uppercase flex flex-col items-center gap-1 ${activeTool === 'ergonomics' ? 'bg-pink-600 text-white' : 'text-slate-500'}`}>
           <Accessibility className="w-4 h-4" /> Padrões
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-6 space-y-6 pb-24">
        {activeTool === 'lux' && (
          <div className="space-y-8 animate-in zoom-in duration-300">
             <div className="text-center space-y-2">
                <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Nível de Iluminação</p>
                <div className="text-[100px] font-lcd text-white leading-none">{luxValue}</div>
                <p className="text-xs font-black text-pink-500 uppercase">LUX (Lumens/m²)</p>
             </div>

             <div className="bg-slate-900 border border-slate-800 p-6 rounded-[2.5rem] space-y-4">
                <div className="flex items-center gap-3">
                   <Lightbulb className="w-5 h-5 text-yellow-500" />
                   <h4 className="text-xs font-black text-white uppercase">Norma NBR 8995</h4>
                </div>
                <div className="space-y-3">
                   <LuxReference label="Escritórios" target="500 lx" current={luxValue} />
                   <LuxReference label="Cozinhas/Áreas Trabalho" target="300 lx" current={luxValue} />
                   <LuxReference label="Circulação/Corredores" target="100 lx" current={luxValue} />
                </div>
             </div>
          </div>
        )}

        {activeTool === 'colors' && (
          <div className="space-y-6 animate-in fade-in duration-500">
             <div className="aspect-video bg-slate-900 rounded-[2rem] border-2 border-dashed border-slate-700 flex flex-col items-center justify-center relative overflow-hidden group">
                <Camera className="w-10 h-10 text-slate-700 mb-2 group-hover:text-pink-500 transition-colors" />
                <p className="text-[10px] font-black text-slate-500 uppercase">Mirar para Capturar Material</p>
                <button onClick={addColor} className="mt-4 bg-pink-600 p-3 rounded-full text-white shadow-lg active:scale-95"><Pipette className="w-5 h-5" /></button>
             </div>

             <div className="space-y-3">
                <h4 className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-2">Paleta do Projeto</h4>
                <div className="grid grid-cols-4 gap-3">
                   {capturedColors.map((color, i) => (
                     <div key={i} className="space-y-2 group">
                        <div className="aspect-square rounded-2xl shadow-xl border border-white/10" style={{ backgroundColor: color }} />
                        <p className="text-[8px] font-lcd text-slate-500 text-center uppercase">{color}</p>
                     </div>
                   ))}
                </div>
                <button onClick={() => setCapturedColors([])} className="flex items-center gap-2 text-[9px] font-black text-red-500 uppercase ml-auto pt-2"><Trash2 className="w-3 h-3" /> Limpar Paleta</button>
             </div>
          </div>
        )}

        {activeTool === 'ergonomics' && (
          <div className="space-y-4 animate-in slide-in-from-right duration-500">
             <div className="bg-slate-900/50 p-4 rounded-2xl border border-slate-800 flex items-center gap-3">
                <Info className="w-5 h-5 text-cyan-500" />
                <p className="text-[10px] text-slate-500 font-bold uppercase leading-tight">Consulta rápida de medidas padrão para marcação em obra.</p>
             </div>

             <ErgoItem title="Interruptores" value="110 cm" desc="Eixo do dispositivo" />
             <ErgoItem title="Tomadas Baixas" value="30 cm" desc="Eixo do dispositivo" />
             <ErgoItem title="Bancada Cozinha" value="90 - 94 cm" desc="Acabado" />
             <ErgoItem title="Bancada Banheiro" value="85 - 90 cm" desc="Acabado" />
             <ErgoItem title="Largura Mínima Corredor" value="90 cm" desc="Residencial" />
          </div>
        )}
      </div>
    </div>
  );
};

const LuxReference = ({ label, target, current }: any) => {
  const targetVal = parseInt(target);
  const isOk = current >= targetVal;
  return (
    <div className="flex justify-between items-center p-3 bg-slate-950 rounded-xl border border-slate-800">
       <div>
          <p className="text-[10px] font-black text-white uppercase">{label}</p>
          <p className="text-[9px] text-slate-500 font-bold uppercase">Recomendado: {target}</p>
       </div>
       <CheckCircle2 className={`w-5 h-5 ${isOk ? 'text-green-500' : 'text-slate-800'}`} />
    </div>
  );
};

const ErgoItem = ({ title, value, desc }: any) => (
  <div className="bg-slate-900 border border-slate-800 p-4 rounded-2xl flex justify-between items-center">
     <div>
        <h5 className="text-xs font-black text-white uppercase">{title}</h5>
        <p className="text-[9px] text-slate-500 font-bold uppercase">{desc}</p>
     </div>
     <div className="text-right">
        <span className="text-xl font-lcd text-cyan-400">{value}</span>
     </div>
  </div>
);

export default DesignTab;
