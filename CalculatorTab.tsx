
import React, { useState, useMemo } from 'react';
import { Calculator, Hammer, Ruler, Layers, Share2, ArrowRightLeft } from 'lucide-react';
import { Language } from '../App';

type Mode = 'sci' | 'mats' | 'units';

const CALC_TRANS = {
  pt: { sci: "Científica", mats: "Materiais", units: "Conversor", area: "Área (m²)", thick: "Espessura (m)", concrete: "Concreto", brick: "Tijolos" },
  en: { sci: "Scientific", mats: "Materials", units: "Converter", area: "Area (sq ft)", thick: "Depth (ft)", concrete: "Concrete", brick: "Bricks" },
  es: { sci: "Científica", mats: "Materiales", units: "Conversor", area: "Área (m²)", thick: "Espesor (m)", concrete: "Hormigón", brick: "Ladrillos" },
  de: { sci: "Wissensch.", mats: "Materialien", units: "Konverter", area: "Fläche (m²)", thick: "Dicke (m)", concrete: "Beton", brick: "Ziegel" },
  fr: { sci: "Scientif.", mats: "Matériaux", units: "Convertir", area: "Surface (m²)", thick: "Épaisseur (m)", concrete: "Béton", brick: "Briques" },
  zh: { sci: "科学计算", mats: "材料计算", units: "单位转换", area: "面积 (m²)", thick: "厚度 (m)", concrete: "混凝土", brick: "砖块" }
};

interface CalcProps { language: Language }

const CalculatorTab: React.FC<CalcProps> = ({ language }) => {
  const t = useMemo(() => CALC_TRANS[language], [language]);
  const [mode, setMode] = useState<Mode>('sci');
  const [display, setDisplay] = useState('0');
  const [valIn, setValIn] = useState('1');
  const [unitType, setUnitType] = useState<'m_to_in' | 'in_to_cm' | 'cm_to_mm' | 'ft_to_m'>('m_to_in');

  const convertUnits = () => {
    const v = parseFloat(valIn) || 0;
    if (unitType === 'm_to_in') return (v * 39.37).toFixed(2) + ' "';
    if (unitType === 'in_to_cm') return (v * 2.54).toFixed(2) + ' cm';
    if (unitType === 'ft_to_m') return (v * 0.3048).toFixed(2) + ' m';
    return (v * 10).toFixed(0) + ' mm';
  };

  const [area, setArea] = useState('10');
  const [thickness, setThickness] = useState('0.10');

  return (
    <div className="p-4 space-y-4">
      <div className="grid grid-cols-3 gap-2 p-1 bg-slate-900 rounded-2xl border border-slate-800">
        {[
          { id: 'sci', label: t.sci, icon: <Calculator className="w-4 h-4"/> },
          { id: 'mats', label: t.mats, icon: <Hammer className="w-4 h-4"/> },
          { id: 'units', label: t.units, icon: <Ruler className="w-4 h-4"/> }
        ].map(m => (
          <button 
            key={m.id}
            onClick={() => setMode(m.id as Mode)}
            className={`flex flex-col items-center py-2 rounded-xl transition-all ${mode === m.id ? 'bg-cyan-600 text-white' : 'text-slate-500'}`}
          >
            {m.icon}
            <span className="text-[9px] font-bold mt-1 uppercase">{m.label}</span>
          </button>
        ))}
      </div>

      {mode === 'sci' && (
        <div className="space-y-4 animate-in fade-in">
          <div className="bg-slate-950 p-6 rounded-3xl border-2 border-slate-800 text-right shadow-inner">
            <div className="text-4xl font-lcd text-cyan-400 truncate">{display}</div>
          </div>
          <div className="grid grid-cols-4 gap-2">
            {['C', '(', ')', '/'].map(b => <button key={b} onClick={() => setDisplay(b==='C'?'0':display+b)} className="p-4 bg-slate-800 rounded-2xl font-black text-cyan-400 active:scale-95">{b}</button>)}
            {['7', '8', '9', '*'].map(b => <button key={b} onClick={() => setDisplay(display==='0'?b:display+b)} className="p-4 bg-slate-900 rounded-2xl font-bold text-white active:scale-95">{b}</button>)}
            {['4', '5', '6', '-'].map(b => <button key={b} onClick={() => setDisplay(display==='0'?b:display+b)} className="p-4 bg-slate-900 rounded-2xl font-bold text-white active:scale-95">{b}</button>)}
            {['1', '2', '3', '+'].map(b => <button key={b} onClick={() => setDisplay(display==='0'?b:display+b)} className="p-4 bg-slate-900 rounded-2xl font-bold text-white active:scale-95">{b}</button>)}
          </div>
        </div>
      )}

      {mode === 'units' && (
        <div className="space-y-6 animate-in slide-in-from-right-4">
           <div className="bg-slate-900 p-6 rounded-[2rem] border border-slate-800 space-y-6">
              <select 
                className="w-full bg-slate-950 border border-slate-800 p-4 rounded-2xl text-xs text-white"
                value={unitType}
                onChange={(e) => setUnitType(e.target.value as any)}
              >
                 <option value="m_to_in">m ➔ in</option>
                 <option value="in_to_cm">in ➔ cm</option>
                 <option value="ft_to_m">ft ➔ m</option>
              </select>
              <div className="flex items-center gap-4">
                 <input type="number" value={valIn} onChange={e => setValIn(e.target.value)} className="w-1/2 bg-slate-950 border border-slate-800 p-4 rounded-2xl font-lcd text-white text-2xl"/>
                 <div className="p-4 bg-slate-800 rounded-full"><ArrowRightLeft className="w-5 h-5 text-cyan-400" /></div>
                 <div className="w-1/2 bg-slate-950 p-4 rounded-2xl font-lcd text-cyan-400 text-2xl truncate">{convertUnits()}</div>
              </div>
           </div>
        </div>
      )}

      {mode === 'mats' && (
        <div className="space-y-4 animate-in slide-in-from-bottom-2">
           <div className="bg-slate-900 p-5 rounded-3xl border border-slate-800 space-y-4">
             <div>
                <label className="text-[10px] font-black text-slate-500 uppercase block mb-1">{t.area}</label>
                <input type="number" value={area} onChange={(e) => setArea(e.target.value)} className="w-full bg-slate-950 border border-slate-800 p-3 rounded-xl text-2xl font-lcd text-cyan-400 outline-none"/>
             </div>
             <div>
                <label className="text-[10px] font-black text-slate-500 uppercase block mb-1">{t.thick}</label>
                <input type="number" step="0.01" value={thickness} onChange={(e) => setThickness(e.target.value)} className="w-full bg-slate-950 border border-slate-800 p-3 rounded-xl text-2xl font-lcd text-white outline-none"/>
             </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
             <div className="glass-panel p-4 rounded-2xl border border-slate-800">
                <div className="text-[10px] font-black text-slate-500 uppercase mb-1">{t.concrete}</div>
                <div className="text-3xl font-lcd text-white">{(parseFloat(area) * parseFloat(thickness)).toFixed(2)}<span className="text-sm ml-1 text-slate-600">{language==='en'?'ft³':'m³'}</span></div>
             </div>
             <div className="glass-panel p-4 rounded-2xl border border-slate-800">
                <div className="text-[10px] font-black text-slate-500 uppercase mb-1">{t.brick}</div>
                <div className="text-3xl font-lcd text-orange-400">{(parseFloat(area) * 25).toFixed(0)}</div>
             </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default CalculatorTab;
