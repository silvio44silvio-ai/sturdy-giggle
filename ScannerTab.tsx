
import React, { useState, useEffect, useRef, useMemo } from 'react';
import { Magnet, Waves, Zap, Radio, Activity, Target, Droplets, Clock, Trash2, Crosshair, AlertTriangle, BatteryLow, Layers } from 'lucide-react';
import { Language, AccessibilitySettings } from '../App';

type ScannerMode = 'metal' | 'copper' | 'steel' | 'water_vibe' | 'electric' | 'concrete';

interface ScanLog {
  id: string;
  mode: ScannerMode;
  intensity: number;
  timestamp: Date;
}

const SCAN_TRANS = {
  pt: { 
    metals: "Metais", 
    copper: "Cobre", 
    steel: "Aço Carbono", 
    water: "Micro Vibração H2O", 
    electric: "Fios Elétricos",
    concrete: "Concreto Estrutural",
    title: "Scanner de Precisão", 
    scanning: "MATERIAL DETECTADO!",
    info: "Sensor Ativo",
    history: "Últimas Capturas",
    logBtn: "Registrar Sinal",
    dangerAlert: "PERIGO: REDE ELÉTRICA! NÃO FURE ESTE LOCAL.",
    depth: "Profundidade"
  },
  en: { 
    metals: "Metals", 
    copper: "Copper", 
    steel: "Carbon Steel", 
    water: "Micro Vibe H2O", 
    electric: "Live Wires",
    concrete: "Structural Concrete",
    title: "Precision Scanner", 
    scanning: "MATERIAL DETECTED!",
    info: "Active Sensor",
    history: "Last Captures",
    logBtn: "Log Signal",
    dangerAlert: "DANGER: LIVE WIRES! DO NOT DRILL HERE.",
    depth: "Depth"
  }
};

interface ScannerProps { 
  language: Language;
  acc: AccessibilitySettings;
}

const ScannerTab: React.FC<ScannerProps> = ({ language, acc }) => {
  const t = useMemo(() => SCAN_TRANS[language] || SCAN_TRANS.en, [language]);
  const [mode, setMode] = useState<ScannerMode>('metal');
  const [intensity, setIntensity] = useState(0);
  const [history, setHistory] = useState<ScanLog[]>([]);
  const audioCtxRef = useRef<AudioContext | null>(null);

  // Inicializa áudio no primeiro toque para evitar bloqueio do navegador
  const initAudio = () => {
    if (!audioCtxRef.current && !acc.batterySaver) {
      audioCtxRef.current = new (window.AudioContext || (window as any).webkitAudioContext)();
    }
    if (audioCtxRef.current?.state === 'suspended') {
      audioCtxRef.current.resume();
    }
  };

  useEffect(() => {
    const intervalTime = acc.batterySaver ? 800 : 150;

    const interval = setInterval(() => {
      const baseValue = Math.random() * 100;
      let noise = 0;
      
      if (mode === 'water_vibe') noise = Math.sin(Date.now() / 100) * 12;
      else if (mode === 'electric') noise = (Math.sin(Date.now() / 50) * 18);
      
      const smoothIntensity = Math.max(0, Math.min(100, (baseValue * 0.2) + (intensity * 0.8) + noise));
      setIntensity(smoothIntensity);

      if (smoothIntensity > 45 && !acc.batterySaver) {
        // Haptic
        if (acc.hapticFeedback && "vibrate" in navigator) {
          navigator.vibrate(smoothIntensity > 80 ? 80 : 30);
        }

        // Audio
        if (acc.audioFeedback && audioCtxRef.current) {
          const ctx = audioCtxRef.current;
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          
          osc.type = mode === 'electric' ? 'sawtooth' : 'sine';
          osc.frequency.setValueAtTime(400 + (smoothIntensity * 3), ctx.currentTime);
          
          gain.gain.setValueAtTime(0.02, ctx.currentTime);
          gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.1);
          
          osc.connect(gain);
          gain.connect(ctx.destination);
          osc.start();
          osc.stop(ctx.currentTime + 0.1);
        }
      }
    }, intervalTime);

    return () => clearInterval(interval);
  }, [mode, acc, intensity]);

  const addLog = () => {
    initAudio(); // Garante ativação do áudio no clique
    const newLog: ScanLog = {
      id: Date.now().toString(),
      mode,
      intensity,
      timestamp: new Date()
    };
    setHistory(prev => [newLog, ...prev].slice(0, 3));
  };

  const simulatedDepth = useMemo(() => {
    if (intensity < 10) return null;
    return ((100 - intensity) / 6 + 3).toFixed(1);
  }, [intensity]);

  const getModeColor = () => {
    if (intensity < 25) return 'border-slate-800 text-slate-500';
    if (acc.batterySaver) return 'border-white text-white';
    switch(mode) {
      case 'copper': return 'border-orange-500 text-orange-500 shadow-[0_0_20px_rgba(249,115,22,0.2)]';
      case 'steel': return 'border-blue-400 text-blue-400 shadow-[0_0_20px_rgba(96,165,250,0.2)]';
      case 'water_vibe': return 'border-cyan-400 text-cyan-400 shadow-[0_0_20px_rgba(34,211,238,0.3)]';
      case 'electric': return 'border-yellow-400 text-yellow-400 shadow-[0_0_20px_rgba(250,204,21,0.3)]';
      default: return 'border-red-500 text-red-500 shadow-[0_0_20px_rgba(239,68,68,0.2)]';
    }
  };

  return (
    <div onTouchStart={initAudio} className={`p-4 space-y-4 h-full flex flex-col transition-colors duration-500 ${acc.batterySaver ? 'bg-black' : 'bg-slate-950 scanline-effect'} overflow-y-auto custom-scrollbar pb-32`}>
      <div className="flex justify-between items-center px-1">
         <div className="flex items-center gap-2">
            <div className={`w-3 h-3 rounded-full ${intensity > 75 ? 'bg-red-500 animate-pulse' : 'bg-cyan-500'}`} />
            <span className="text-[11px] font-black text-slate-500 uppercase tracking-widest">{t.title}</span>
         </div>
         {acc.batterySaver && (
            <div className="flex items-center gap-1 bg-amber-600/10 border border-amber-600/30 px-2 py-0.5 rounded-full">
              <BatteryLow className="w-3 h-3 text-amber-500" />
              <span className="text-[8px] font-black text-amber-500 uppercase">ECO</span>
            </div>
         )}
      </div>

      <div className={`grid grid-cols-3 gap-1.5 p-1 ${acc.batterySaver ? 'bg-slate-950' : 'bg-slate-900/50'} rounded-2xl border border-slate-800`}>
        {[
          { id: 'metal', icon: <Magnet className="w-4 h-4"/>, label: t.metals },
          { id: 'copper', icon: <Target className="w-4 h-4 text-orange-400"/>, label: t.copper },
          { id: 'steel', icon: <Activity className="w-4 h-4 text-blue-400"/>, label: t.steel },
          { id: 'electric', icon: <Zap className="w-4 h-4 text-yellow-400"/>, label: "Fios" },
          { id: 'concrete', icon: <Layers className="w-4 h-4 text-slate-400"/>, label: "Concreto" },
          { id: 'water_vibe', icon: <Waves className="w-4 h-4 text-cyan-400"/>, label: "H2O" }
        ].map(m => (
          <button 
            key={m.id}
            onClick={() => setMode(m.id as ScannerMode)}
            className={`flex flex-col items-center py-4 rounded-xl border transition-all ${mode === m.id ? 'bg-slate-800 border-slate-600 text-white shadow-xl scale-105' : 'bg-transparent border-transparent text-slate-500 opacity-60'}`}
          >
            {m.icon}
            <span className="text-[8px] font-black mt-2 uppercase text-center leading-tight px-1">{m.label}</span>
          </button>
        ))}
      </div>

      <div className={`relative flex-none aspect-square max-h-[320px] mx-auto w-full rounded-[4rem] border-8 flex items-center justify-center transition-all duration-300 ${acc.batterySaver ? 'bg-black border-slate-700' : 'bg-slate-950'} ${getModeColor()}`}>
        <div className="text-center z-10 flex flex-col items-center">
          <div className="flex items-baseline gap-2">
            <div className={`${acc.highVisibility ? 'text-[100px]' : 'text-8xl'} font-lcd font-bold leading-none text-white tracking-tighter`}>
              {intensity.toFixed(0)}
            </div>
            {(mode === 'metal' || mode === 'copper') && simulatedDepth && (
               <div className="flex flex-col items-start">
                  <span className="text-[10px] font-black text-cyan-400 uppercase leading-none mb-1">{t.depth}</span>
                  <span className="text-2xl font-lcd text-white leading-none">{simulatedDepth}<span className="text-[10px] ml-1 opacity-60">cm</span></span>
               </div>
            )}
          </div>
          <p className="text-[9px] font-black text-slate-500 uppercase tracking-[0.3em] mt-2">{t.info}</p>
          <button 
            onClick={addLog}
            className="mt-4 px-6 py-2.5 bg-white text-slate-900 rounded-full font-black text-[9px] uppercase shadow-2xl active:scale-95 flex items-center gap-2"
          >
            <Crosshair className="w-3 h-3" /> {t.logBtn}
          </button>
        </div>
      </div>

      <section className="bg-slate-900 border border-slate-800 rounded-3xl p-5 space-y-4">
         <div className="flex justify-between items-center px-1">
            <div className="flex items-center gap-2">
               <Clock className="w-3 h-3 text-slate-600" />
               <h4 className="text-[9px] font-black text-slate-600 uppercase tracking-widest">{t.history}</h4>
            </div>
         </div>
         <div className="space-y-2">
            {history.length === 0 ? (
              <p className="text-[8px] font-black text-slate-800 uppercase text-center py-4">Nenhum sinal registrado</p>
            ) : (
              history.map(log => (
                <div key={log.id} className="bg-slate-950 p-3 rounded-xl border border-slate-800 flex justify-between items-center">
                   <div className="flex items-center gap-3">
                      <p className="text-[9px] font-black text-white uppercase">{SCAN_TRANS[language][log.mode]}</p>
                   </div>
                   <p className="text-sm font-lcd font-bold text-cyan-500">{log.intensity.toFixed(0)}%</p>
                </div>
              ))
            )}
         </div>
      </section>
    </div>
  );
};

export default ScannerTab;
