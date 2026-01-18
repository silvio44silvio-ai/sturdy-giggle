
import React, { useState, useEffect, useRef, useMemo } from 'react';
import { 
  Ruler, CornerUpRight, Target, ArrowDown, Save, Camera, 
  Crosshair, X, RefreshCw, SendHorizontal, ShieldCheck, 
  Zap, Box, Anchor, Compass, Info, Maximize, Scan 
} from 'lucide-react';
import { Language } from '../App';

type Tool = 'dist' | 'level' | 'plumb' | 'photo' | 'square' | 'laser';

const MEASURE_TRANS = {
  pt: { dist: 'Trena', laser: 'Laser', level: 'Nível', plumb: 'Prumo', square: 'Esq.', photo: 'Foto', accuracy: 'Precisão', height: 'Altura Dispositivo', tilt: 'Inclinação', squareOk: '90° DETECTADO', squareAdjust: 'AJUSTE PARA 90°' },
  en: { dist: 'Tape', laser: 'Laser', level: 'Level', plumb: 'Plumb', square: 'Square', photo: 'Photo', accuracy: 'Accuracy', height: 'Device Height', tilt: 'Tilt Angle', squareOk: '90° DETECTED', squareAdjust: 'ADJUST TO 90°' },
  es: { dist: 'Cinta', laser: 'Láser', level: 'Nivel', plumb: 'Plomada', square: 'Esc.', photo: 'Foto', accuracy: 'Precisión', height: 'Altura Dispositivo', tilt: 'Inclinación', squareOk: '90° DETECTADO', squareAdjust: 'AJUSTE A 90°' },
  de: { dist: 'Band', laser: 'Laser', level: 'Wasserwaage', plumb: 'Lot', square: 'Winkel', photo: 'Foto', accuracy: 'Präzision', height: 'Gerätehöhe', tilt: 'Neigung', squareOk: '90° ERKANNT', squareAdjust: 'AUF 90° EINSTELLEN' },
  fr: { dist: 'Mètre', laser: 'Laser', level: 'Niveau', plumb: 'Plomb', square: 'Équerre', photo: 'Photo', accuracy: 'Précision', height: 'Hauteur Appareil', tilt: 'Inclinaison', squareOk: '90° DÉTECTÉ', squareAdjust: 'AJUSTER À 90°' },
  zh: { dist: '卷尺', laser: '激光', level: '水平仪', plumb: '铅垂线', square: '方矩', photo: '照片', accuracy: '精度', height: '设备高度', tilt: '倾斜角度', squareOk: '检测到 90°', squareAdjust: '调整至 90°' }
};

interface MeasureProps { language: Language }

const MeasureTab: React.FC<MeasureProps> = ({ language }) => {
  const t = useMemo(() => MEASURE_TRANS[language], [language]);
  const [tool, setTool] = useState<Tool>('dist');
  const [angleX, setAngleX] = useState(0);
  const [angleY, setAngleY] = useState(0);
  const [phoneHeight, setPhoneHeight] = useState(1.6);
  const [dist, setDist] = useState(0);
  const [history, setHistory] = useState<number[]>([]);
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const handleOrientation = (e: DeviceOrientationEvent) => {
      setAngleX(e.beta || 0);
      setAngleY(e.gamma || 0);
      if (tool === 'dist') {
        const tilt = Math.max(0.1, Math.abs(e.beta || 0));
        const rad = (90 - tilt) * (Math.PI / 180);
        setDist(phoneHeight * Math.tan(rad));
      }
    };
    window.addEventListener('deviceorientation', handleOrientation);
    return () => window.removeEventListener('deviceorientation', handleOrientation);
  }, [tool, phoneHeight]);

  const isLevel = Math.abs(angleX) < 1 && Math.abs(angleY) < 1;
  const isSquare = Math.abs(angleX % 90) < 1.5;

  return (
    <div className="p-4 space-y-4 h-full flex flex-col bg-slate-950 overflow-hidden">
      <div className="grid grid-cols-6 gap-1 p-1 bg-slate-900/50 rounded-2xl border border-slate-800">
        {[
          { id: 'dist', label: t.dist, icon: <Ruler className="w-3.5 h-3.5"/> },
          { id: 'laser', label: t.laser, icon: <Scan className="w-3.5 h-3.5"/> },
          { id: 'level', label: t.level, icon: <CornerUpRight className="w-3.5 h-3.5"/> },
          { id: 'plumb', label: t.plumb, icon: <ArrowDown className="w-3.5 h-3.5"/> },
          { id: 'square', label: t.square, icon: <Box className="w-3.5 h-3.5"/> },
          { id: 'photo', label: t.photo, icon: <Camera className="w-3.5 h-3.5"/> }
        ].map(btn => (
          <button key={btn.id} onClick={() => setTool(btn.id as Tool)} className={`flex flex-col items-center py-2.5 rounded-xl transition-all border ${tool === btn.id ? 'bg-cyan-600 border-cyan-400 text-white shadow-lg' : 'bg-transparent border-transparent text-slate-500'}`}>
            {btn.icon}
            <span className="text-[7px] font-black mt-1 uppercase">{btn.label}</span>
          </button>
        ))}
      </div>

      <div className="flex-1 relative flex flex-col overflow-hidden bg-slate-900 rounded-[3rem] border-4 border-slate-800 shadow-2xl items-center justify-center">
        {tool === 'dist' && (
          <div className="text-center animate-in zoom-in duration-300">
             <Crosshair className="w-24 h-24 mb-4 mx-auto text-cyan-500 opacity-50" />
             <div className="text-[120px] font-lcd font-bold leading-none tracking-tighter text-white">
                {dist.toFixed(1)}<span className="text-3xl text-cyan-600 ml-1">{language === 'en' ? 'ft' : 'm'}</span>
             </div>
             <div className="mt-4 bg-slate-950 p-4 rounded-2xl inline-block border border-slate-800">
                <span className="text-[10px] font-black text-slate-500 block uppercase mb-1">{t.height}</span>
                <input type="range" min="0.5" max="2.5" step="0.01" value={phoneHeight} onChange={e => setPhoneHeight(parseFloat(e.target.value))} className="w-48 h-2 bg-slate-800 rounded-lg appearance-none accent-cyan-500" />
             </div>
          </div>
        )}

        {tool === 'level' && (
          <div className="relative w-64 h-64 rounded-full border-8 border-slate-800 bg-slate-950 flex items-center justify-center">
             <div className={`w-12 h-12 rounded-full transition-all duration-75 border-4 border-white/20 shadow-2xl ${isLevel ? 'bg-green-500' : 'bg-cyan-600'}`} style={{ transform: `translate(${angleY * 2}px, ${angleX * 2}px)` }} />
             <div className="absolute bottom-[-60px] text-3xl font-lcd text-white">{angleX.toFixed(1)}° | {angleY.toFixed(1)}°</div>
          </div>
        )}

        {tool === 'square' && (
           <div className="text-center">
              <div className="relative w-48 h-48 border-4 border-slate-700 bg-slate-950 mb-6 flex items-center justify-center overflow-hidden">
                 <div className={`w-full h-1 bg-cyan-500 absolute transition-all ${isSquare ? 'bg-green-500 shadow-[0_0_15px_#22c55e]' : ''}`} style={{ transform: `rotate(${angleX}deg)` }} />
                 <div className={`h-full w-1 bg-cyan-500 absolute transition-all ${isSquare ? 'bg-green-500 shadow-[0_0_15px_#22c55e]' : ''}`} style={{ transform: `rotate(${angleY}deg)` }} />
              </div>
              <div className={`text-5xl font-lcd ${isSquare ? 'text-green-500' : 'text-slate-300'}`}>{Math.abs(angleX).toFixed(1)}°</div>
              <p className="text-[8px] font-black text-slate-500 uppercase mt-2">{isSquare ? t.squareOk : t.squareAdjust}</p>
           </div>
        )}

        {(tool === 'laser' || tool === 'photo') && (
          <div className="absolute inset-0 bg-black flex items-center justify-center">
            <Scan className="w-12 h-12 text-cyan-500 animate-pulse" />
            <p className="text-[10px] font-black text-slate-500 mt-4 uppercase">Camera Sensor Mockup</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default MeasureTab;
