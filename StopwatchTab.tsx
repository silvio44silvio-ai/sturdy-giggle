
import React, { useState, useEffect, useRef, useMemo } from 'react';
import { Play, Pause, RotateCcw, Flag, Clock, Plus, Minus, History } from 'lucide-react';
import { Language } from '../App';

const TIME_TRANS = {
  pt: { start: "INICIAR", stop: "PARAR", lap: "VOLTA", timeCalc: "Calculadora de Tempo", add: "Somar", sub: "Subtrair", res: "Resultado" },
  en: { start: "START", stop: "STOP", lap: "LAP", timeCalc: "Time Calculator", add: "Add", sub: "Subtract", res: "Result" },
  es: { start: "INICIAR", stop: "PARAR", lap: "VUELTA", timeCalc: "Calculadora de Tiempo", add: "Sumar", sub: "Restar", res: "Resultado" },
  de: { start: "START", stop: "STOPP", lap: "RUNDE", timeCalc: "Zeitrechner", add: "Plus", sub: "Minus", res: "Ergebnis" },
  fr: { start: "DÉMARRER", stop: "ARRÊTER", lap: "TOUR", timeCalc: "Calcul de Temps", add: "Ajouter", sub: "Soustraire", res: "Résultat" },
  zh: { start: "开始", stop: "停止", lap: "计次", timeCalc: "时间计算器", add: "加", sub: "减", res: "结果" }
};

interface StopProps { language: Language }

const StopwatchTab: React.FC<StopProps> = ({ language }) => {
  const t = useMemo(() => TIME_TRANS[language], [language]);
  const [time, setTime] = useState(0);
  const [running, setRunning] = useState(false);
  const [laps, setLaps] = useState<number[]>([]);
  const timerRef = useRef<number | null>(null);

  // Time Calculator State
  const [h1, setH1] = useState('0');
  const [m1, setM1] = useState('0');
  const [h2, setH2] = useState('0');
  const [m2, setM2] = useState('0');
  const [calcResult, setCalcResult] = useState('00:00');

  useEffect(() => {
    if (running) {
      timerRef.current = window.setInterval(() => setTime(prev => prev + 10), 10);
    } else {
      if (timerRef.current) window.clearInterval(timerRef.current);
    }
    return () => { if (timerRef.current) window.clearInterval(timerRef.current); };
  }, [running]);

  const formatTime = (ms: number) => {
    const min = Math.floor(ms / 60000);
    const sec = Math.floor((ms % 60000) / 1000);
    const msec = Math.floor((ms % 1000) / 10);
    return `${min.toString().padStart(2, '0')}:${sec.toString().padStart(2, '0')}.${msec.toString().padStart(2, '0')}`;
  };

  const handleCalc = (op: 'add' | 'sub') => {
    const t1 = parseInt(h1) * 60 + parseInt(m1);
    const t2 = parseInt(h2) * 60 + parseInt(m2);
    const res = op === 'add' ? t1 + t2 : Math.max(0, t1 - t2);
    const rh = Math.floor(res / 60);
    const rm = res % 60;
    setCalcResult(`${rh.toString().padStart(2, '0')}:${rm.toString().padStart(2, '0')}`);
  };

  return (
    <div className="p-6 space-y-8 flex flex-col h-full items-center overflow-y-auto custom-scrollbar">
      <div className="relative mt-4">
        <div className={`absolute -inset-8 rounded-full border-2 border-cyan-500/20 ${running ? 'animate-pulse' : ''}`} />
        <div className="text-6xl font-lcd font-bold text-cyan-400 drop-shadow-[0_0_15px_rgba(34,211,238,0.3)]">
          {formatTime(time)}
        </div>
      </div>

      <div className="flex gap-4 w-full">
        <button onClick={() => setRunning(!running)} className={`flex-1 flex items-center justify-center gap-2 py-4 rounded-2xl font-bold transition-all shadow-lg active:scale-95 ${running ? 'bg-red-500' : 'bg-cyan-600'}`}>
          {running ? <Pause className="w-5 h-5"/> : <Play className="w-5 h-5"/>}
          {running ? t.stop : t.start}
        </button>
        <button onClick={() => setRunning(false) || setTime(0) || setLaps([])} className="bg-slate-800 p-4 rounded-2xl"><RotateCcw className="w-6 h-6 text-slate-300"/></button>
      </div>

      {/* Time Calculator Section */}
      <div className="w-full bg-slate-900/50 p-6 rounded-[2.5rem] border border-slate-800 space-y-4">
         <div className="flex items-center gap-2 mb-2">
            <Clock className="w-4 h-4 text-cyan-500" />
            <h3 className="text-[10px] font-black text-slate-300 uppercase tracking-widest">{t.timeCalc}</h3>
         </div>
         <div className="grid grid-cols-2 gap-4">
            <div className="flex gap-1">
               <input type="number" value={h1} onChange={e => setH1(e.target.value)} className="w-full bg-slate-950 border border-slate-800 p-2 rounded-lg font-lcd text-white text-center" />
               <span className="text-slate-600 self-center">:</span>
               <input type="number" value={m1} onChange={e => setM1(e.target.value)} className="w-full bg-slate-950 border border-slate-800 p-2 rounded-lg font-lcd text-white text-center" />
            </div>
            <div className="flex gap-1">
               <input type="number" value={h2} onChange={e => setH2(e.target.value)} className="w-full bg-slate-950 border border-slate-800 p-2 rounded-lg font-lcd text-white text-center" />
               <span className="text-slate-600 self-center">:</span>
               <input type="number" value={m2} onChange={e => setM2(e.target.value)} className="w-full bg-slate-950 border border-slate-800 p-2 rounded-lg font-lcd text-white text-center" />
            </div>
         </div>
         <div className="flex gap-2">
            <button onClick={() => handleCalc('add')} className="flex-1 bg-slate-800 py-2 rounded-xl text-[9px] font-black uppercase text-cyan-400 border border-cyan-900/30">+{t.add}</button>
            <button onClick={() => handleCalc('sub')} className="flex-1 bg-slate-800 py-2 rounded-xl text-[9px] font-black uppercase text-red-400 border border-red-900/30">-{t.sub}</button>
         </div>
         <div className="bg-slate-950 p-4 rounded-2xl border border-slate-800 flex justify-between items-center">
            <span className="text-[9px] font-black text-slate-600 uppercase">{t.res}</span>
            <span className="text-2xl font-lcd text-cyan-500">{calcResult}</span>
         </div>
      </div>
    </div>
  );
};

export default StopwatchTab;
