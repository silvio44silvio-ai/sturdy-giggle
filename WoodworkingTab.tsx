
import React, { useState, useMemo, useEffect, useRef } from 'react';
import { 
  Scissors, Layers, Plus, Trash2, LayoutGrid, Info, CheckCircle2, 
  AlertTriangle, Ruler, Box, Eye, Droplets, Thermometer, Wind, Zap, RefreshCw 
} from 'lucide-react';

interface Piece {
  id: string;
  name: string;
  width: number;
  height: number;
  quantity: number;
  color: string;
}

type WoodTool = 'cut' | 'moisture';

const COLORS = [
  'bg-cyan-500', 'bg-amber-500', 'bg-emerald-500', 
  'bg-rose-500', 'bg-violet-500', 'bg-blue-500', 'bg-orange-500'
];

const WOOD_SPECIES = [
  { name: 'Pinus / Macios', base: 8, range: 4 },
  { name: 'MDF / MDP', base: 6, range: 2 },
  { name: 'Carvalho / Duros', base: 12, range: 5 },
  { name: 'Cedro / Tropical', base: 10, range: 4 }
];

const WoodworkingTab: React.FC = () => {
  const [activeTool, setActiveTool] = useState<WoodTool>('cut');
  
  // Plano de Corte State
  const [sheetWidth, setSheetWidth] = useState(2750);
  const [sheetHeight, setSheetHeight] = useState(1840);
  const [kerf, setKerf] = useState(4);
  const [showMap, setShowMap] = useState(false);
  const [pieces, setPieces] = useState<Piece[]>([]);
  const [newPiece, setNewPiece] = useState({ name: '', w: 0, h: 0, q: 1 });

  // Umidade State
  const [moisture, setMoisture] = useState(12.4);
  const [isCalibrating, setIsCalibrating] = useState(false);
  const [selectedSpecies, setSelectedSpecies] = useState(WOOD_SPECIES[0]);

  // Simulação de leitura de umidade
  useEffect(() => {
    if (activeTool !== 'moisture' || isCalibrating) return;
    const interval = setInterval(() => {
      setMoisture(prev => {
        const noise = (Math.random() - 0.5) * 0.2;
        return Math.max(0, Math.min(40, prev + noise));
      });
    }, 800);
    return () => clearInterval(interval);
  }, [activeTool, isCalibrating]);

  const calibrate = () => {
    setIsCalibrating(true);
    setTimeout(() => {
      setMoisture(selectedSpecies.base + (Math.random() * selectedSpecies.range));
      setIsCalibrating(false);
    }, 1500);
  };

  const getMoistureStatus = () => {
    if (moisture < 10) return { label: 'Seco / Ideal', color: 'text-emerald-500', bg: 'bg-emerald-500/10' };
    if (moisture < 16) return { label: 'Estável', color: 'text-amber-500', bg: 'bg-amber-500/10' };
    return { label: 'Crítico / Úmido', color: 'text-rose-500', bg: 'bg-rose-500/10' };
  };

  const addPiece = () => {
    if (newPiece.w <= 0 || newPiece.h <= 0) return;
    const colorIndex = pieces.length % COLORS.length;
    setPieces([...pieces, { 
      id: Date.now().toString(), 
      name: newPiece.name || `Peça ${pieces.length + 1}`,
      width: newPiece.w,
      height: newPiece.h,
      quantity: newPiece.q,
      color: COLORS[colorIndex]
    }]);
    setNewPiece({ name: '', w: 0, h: 0, q: 1 });
  };

  const removePiece = (id: string) => {
    setPieces(pieces.filter(p => p.id !== id));
  };

  const stats = useMemo(() => {
    const sheetArea = sheetWidth * sheetHeight;
    const usedArea = pieces.reduce((acc, p) => acc + (p.width * p.height * p.quantity), 0);
    const efficiency = sheetArea > 0 ? (usedArea / sheetArea) * 100 : 0;
    const wasteArea = sheetArea > 0 ? sheetArea - usedArea : 0;
    const numSheets = Math.ceil(usedArea / (sheetArea * 0.9));

    return { sheetArea, usedArea, wasteArea, efficiency, numSheets };
  }, [pieces, sheetWidth, sheetHeight]);

  const visualPieces = useMemo(() => {
    const list: any[] = [];
    pieces.forEach(p => {
      for(let i=0; i<p.quantity; i++) {
        list.push(p);
      }
    });
    return list;
  }, [pieces]);

  const status = getMoistureStatus();

  return (
    <div className="flex flex-col h-full bg-slate-950 overflow-y-auto custom-scrollbar pb-32">
      {/* Seletor de Ferramenta Topo */}
      <div className="p-4 grid grid-cols-2 gap-2 bg-slate-900/30 border-b border-slate-900">
         <button 
           onClick={() => setActiveTool('cut')}
           className={`p-3 rounded-2xl text-[9px] font-black uppercase flex items-center justify-center gap-2 border transition-all ${activeTool === 'cut' ? 'bg-amber-600 border-amber-400 text-white shadow-lg shadow-amber-900/20' : 'bg-slate-900 border-slate-800 text-slate-500'}`}
         >
            <Scissors className="w-4 h-4" /> Plano de Corte
         </button>
         <button 
           onClick={() => setActiveTool('moisture')}
           className={`p-3 rounded-2xl text-[9px] font-black uppercase flex items-center justify-center gap-2 border transition-all ${activeTool === 'moisture' ? 'bg-amber-600 border-amber-400 text-white shadow-lg shadow-amber-900/20' : 'bg-slate-900 border-slate-800 text-slate-500'}`}
         >
            <Droplets className="w-4 h-4" /> Umidade de Fibra
         </button>
      </div>

      <div className="p-6 space-y-6">
        {activeTool === 'cut' ? (
          <>
            <div className="flex items-center justify-between">
               <div className="flex items-center gap-2">
                  <Layers className="w-5 h-5 text-amber-500" />
                  <h2 className="text-sm font-black text-white uppercase tracking-widest">Otimizador de Chapas</h2>
               </div>
               <button 
                 onClick={() => setShowMap(!showMap)}
                 className={`text-[9px] font-black px-4 py-2 rounded-full border transition-all uppercase flex items-center gap-2 ${showMap ? 'bg-amber-500 border-amber-400 text-slate-950' : 'text-amber-500 border-amber-500/30 bg-amber-500/10'}`}
               >
                  <Eye className="w-3 h-3" /> {showMap ? 'Ver Lista' : 'Ver Mapa'}
               </button>
            </div>

            {showMap ? (
              <section className="space-y-4 animate-in fade-in duration-500">
                 <div className="relative w-full aspect-[2.75/1.84] bg-slate-900 border-2 border-slate-800 rounded-xl overflow-hidden flex flex-wrap content-start p-1 gap-1">
                    {visualPieces.length === 0 ? (
                      <div className="absolute inset-0 flex flex-col items-center justify-center opacity-20">
                         <LayoutGrid className="w-12 h-12 text-slate-500 mb-2" />
                         <p className="text-[10px] font-black text-slate-500 uppercase">Chapa Vazia</p>
                      </div>
                    ) : (
                      visualPieces.map((p, idx) => (
                        <div 
                          key={idx}
                          className={`${p.color} border border-white/20 rounded-sm flex items-center justify-center overflow-hidden group relative`}
                          style={{ 
                            width: `${(p.width / sheetWidth) * 98}%`,
                            height: `${(p.height / sheetHeight) * 98}%`,
                            minWidth: '20px', minHeight: '20px'
                          }}
                        >
                           <span className="text-[6px] font-black text-white uppercase opacity-0 group-hover:opacity-100 transition-opacity truncate px-1">{p.name}</span>
                        </div>
                      ))
                    )}
                 </div>
              </section>
            ) : (
              <>
                <section className="bg-slate-900 p-6 rounded-[2.5rem] border border-slate-800 space-y-4">
                   <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-1">
                         <label className="text-[9px] font-black text-slate-500 uppercase ml-1">Comprimento (mm)</label>
                         <input type="number" value={sheetWidth} onChange={e => setSheetWidth(Number(e.target.value))} className="w-full bg-slate-950 border border-slate-800 p-3 rounded-xl font-lcd text-amber-500 text-lg outline-none focus:border-amber-500" />
                      </div>
                      <div className="space-y-1">
                         <label className="text-[9px] font-black text-slate-500 uppercase ml-1">Largura (mm)</label>
                         <input type="number" value={sheetHeight} onChange={e => setSheetHeight(Number(e.target.value))} className="w-full bg-slate-950 border border-slate-800 p-3 rounded-xl font-lcd text-amber-500 text-lg outline-none focus:border-amber-500" />
                      </div>
                   </div>
                </section>

                <section className="bg-slate-900 p-6 rounded-[2.5rem] border border-slate-800 space-y-4">
                   <input placeholder="Peça (ex: Porta Superior)" className="w-full bg-slate-950 border border-slate-800 p-3 rounded-xl text-xs text-white uppercase font-bold outline-none focus:border-cyan-500" value={newPiece.name} onChange={e => setNewPiece({...newPiece, name: e.target.value})} />
                   <div className="grid grid-cols-3 gap-2">
                      <input type="number" placeholder="Comp." className="w-full bg-slate-950 border border-slate-800 p-3 rounded-xl font-lcd text-white text-center" value={newPiece.w || ''} onChange={e => setNewPiece({...newPiece, w: Number(e.target.value)})} />
                      <input type="number" placeholder="Larg." className="w-full bg-slate-950 border border-slate-800 p-3 rounded-xl font-lcd text-white text-center" value={newPiece.h || ''} onChange={e => setNewPiece({...newPiece, h: Number(e.target.value)})} />
                      <input type="number" placeholder="Qtd." className="w-full bg-slate-950 border border-slate-800 p-3 rounded-xl font-lcd text-cyan-400 text-center" value={newPiece.q} onChange={e => setNewPiece({...newPiece, q: Number(e.target.value)})} />
                   </div>
                   <button onClick={addPiece} className="w-full bg-amber-600 p-4 rounded-xl text-xs font-black text-white uppercase tracking-widest active:scale-95 transition-all">Adicionar Peça</button>
                </section>

                {pieces.length > 0 && (
                  <div className="space-y-2">
                    {pieces.map(p => (
                      <div key={p.id} className="bg-slate-900 border border-slate-800 p-4 rounded-2xl flex justify-between items-center group">
                         <div className="flex items-center gap-3">
                            <div className={`w-2 h-8 rounded-full ${p.color}`} />
                            <div>
                               <p className="text-[10px] font-black text-white uppercase">{p.name}</p>
                               <p className="text-[9px] font-lcd text-slate-500">{p.width} x {p.height} mm <span className="text-amber-500 ml-2">x{p.quantity} un</span></p>
                            </div>
                         </div>
                         <button onClick={() => removePiece(p.id)} className="p-2 text-slate-700 hover:text-red-500 transition-colors"><Trash2 className="w-4 h-4" /></button>
                      </div>
                    ))}
                  </div>
                )}
              </>
            )}
            {pieces.length > 0 && (
              <section className="bg-slate-900 p-6 rounded-[2.5rem] border border-slate-800 space-y-6">
                 <div className="flex justify-between items-end">
                    <div>
                       <p className="text-[9px] font-black text-slate-500 uppercase">Eficiência</p>
                       <p className="text-4xl font-lcd font-bold text-amber-500">{stats.efficiency.toFixed(1)}%</p>
                    </div>
                    <div className="text-right">
                       <p className="text-[9px] font-black text-slate-500 uppercase">Sheets</p>
                       <p className="text-xl font-lcd text-white">{stats.numSheets}</p>
                    </div>
                 </div>
                 <div className="w-full h-2 bg-slate-950 rounded-full overflow-hidden">
                    <div className="h-full bg-amber-500 transition-all" style={{ width: `${stats.efficiency}%` }} />
                 </div>
              </section>
            )}
          </>
        ) : (
          /* FERRAMENTA DE UMIDADE */
          <div className="space-y-8 animate-in slide-in-from-right duration-500">
             <div className="text-center space-y-4">
                <div className="inline-flex items-center gap-2 bg-slate-900 px-4 py-2 rounded-full border border-slate-800">
                   <Thermometer className="w-3 h-3 text-amber-500" />
                   <span className="text-[9px] font-black text-slate-300 uppercase tracking-widest">Digital Hygrometer V2.0</span>
                </div>
                
                <div className="relative py-12">
                   {/* Animação de Onda de Sensor */}
                   <div className="absolute inset-0 flex items-center justify-center">
                      <div className={`w-48 h-48 border-2 border-amber-500/20 rounded-full animate-ping ${isCalibrating ? 'opacity-100' : 'opacity-0'}`} />
                      <div className={`w-32 h-32 border border-amber-500/10 rounded-full animate-pulse ${isCalibrating ? 'opacity-100' : 'opacity-0'}`} />
                   </div>

                   <div className={`text-[120px] font-lcd font-bold leading-none tracking-tighter transition-all duration-300 ${isCalibrating ? 'opacity-20 blur-sm' : 'text-white'}`}>
                      {moisture.toFixed(1)}<span className="text-4xl text-amber-600">%</span>
                   </div>
                </div>

                <div className={`inline-block px-6 py-2 rounded-full border-2 font-black text-[10px] uppercase tracking-widest transition-all ${status.bg} ${status.color} border-current`}>
                   {isCalibrating ? 'Lendo Fibras...' : status.label}
                </div>
             </div>

             {/* Configurações do Sensor */}
             <div className="bg-slate-900 p-6 rounded-[2.5rem] border border-slate-800 space-y-6">
                <div className="space-y-3">
                   <label className="text-[9px] font-black text-slate-500 uppercase ml-2 flex items-center gap-2">
                      <Box className="w-3 h-3"/> Espécie da Madeira
                   </label>
                   <div className="grid grid-cols-2 gap-2">
                      {WOOD_SPECIES.map(spec => (
                        <button 
                          key={spec.name}
                          onClick={() => setSelectedSpecies(spec)}
                          className={`p-3 rounded-xl text-[8px] font-black uppercase border transition-all ${selectedSpecies.name === spec.name ? 'bg-amber-600 border-amber-400 text-white' : 'bg-slate-950 border-slate-800 text-slate-500'}`}
                        >
                           {spec.name}
                        </button>
                      ))}
                   </div>
                </div>

                <div className="h-px bg-slate-800" />

                <div className="grid grid-cols-2 gap-4">
                   <div className="flex items-center gap-3">
                      <Wind className="w-5 h-5 text-cyan-500/50" />
                      <div>
                         <p className="text-[8px] font-black text-slate-500 uppercase">Temperatura</p>
                         <p className="text-xs font-lcd text-white">24.5 °C</p>
                      </div>
                   </div>
                   <div className="flex items-center gap-3">
                      <Zap className="w-5 h-5 text-yellow-500/50" />
                      <div>
                         <p className="text-[8px] font-black text-slate-500 uppercase">Sensor</p>
                         <p className="text-xs font-lcd text-white">Indutivo</p>
                      </div>
                   </div>
                </div>

                <button 
                  onClick={calibrate}
                  disabled={isCalibrating}
                  className="w-full bg-slate-800 hover:bg-slate-750 p-5 rounded-2xl flex items-center justify-center gap-3 border border-slate-700 transition-all active:scale-95 group"
                >
                   <RefreshCw className={`w-4 h-4 text-amber-500 ${isCalibrating ? 'animate-spin' : 'group-hover:rotate-180 transition-transform'}`} />
                   <span className="text-[10px] font-black text-white uppercase tracking-[0.2em]">Recalibrar Sensor</span>
                </button>
             </div>

             {/* Dicas Técnicas */}
             <div className="bg-amber-500/5 border border-amber-500/20 p-5 rounded-[2rem] flex items-start gap-4">
                <Info className="w-6 h-6 text-amber-500 shrink-0" />
                <div className="space-y-1">
                   <p className="text-[10px] font-black text-amber-500 uppercase">Dica do Especialista</p>
                   <p className="text-[9px] text-slate-400 font-bold uppercase leading-relaxed">
                      Para marcenaria fina, a umidade ideal deve estar entre 6% e 12%. Acima disso, há alto risco de empenamento e rachaduras após a colagem.
                   </p>
                </div>
             </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default WoodworkingTab;
