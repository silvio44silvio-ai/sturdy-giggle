
import React, { useState, useEffect } from 'react';
import { UserProfile, Telemetry, MapStyle, SafetyAnalysis, AlertConfig, IntensityZone, TrainingMode } from '../types';
import { 
  Activity, MapPin, Search, X, ShoppingBag, Home, Play, Pause, 
  Waves, Map as MapIcon, Compass, Anchor, ShieldCheck, Zap, Sliders, Info,
  MessageSquare, Sparkles, LayoutDashboard, ShieldAlert, Wind, Droplets, AlertTriangle,
  Book, Camera, CheckCircle2, Dumbbell
} from 'lucide-react';
import { TacticalComms } from './TacticalComms';
import { ProfessionalSearch } from './ProfessionalSearch';
import { ShopDisplay } from './ShopDisplay';
import { ManagementSystem } from './ManagementSystem';
import { Metronome } from './Metronome';
import { MusicControl } from './MusicControl';
import { AITechnique } from './AITechnique';
import { VaaDictionary } from './VaaDictionary';
import { IntensitySettings } from './IntensitySettings';

interface SidebarProps {
  analysis: SafetyAnalysis | null;
  userLocation: { lat: number; lng: number } | null;
  userProfile: UserProfile;
  setUserProfile: React.Dispatch<React.SetStateAction<UserProfile>>;
  sessionStatus: 'IDLE' | 'ACTIVE' | 'PAUSED';
  onToggleTimer: () => void;
  onStopTimer: () => void;
  telemetry: Telemetry;
  onStartNav: (style: MapStyle) => void;
  onClose?: () => void;
  initialTab?: 'missao' | 'map' | 'comms' | 'pros' | 'gestao';
}

const DEFAULT_ZONES: IntensityZone[] = [
  { id: 1, label: 'Resistência (Z2)', speedKmh: 9.5, spm: 58, color: 'text-emerald-400' },
  { id: 2, label: 'Limiar (Z4)', speedKmh: 11.2, spm: 64, color: 'text-yellow-400' },
  { id: 3, label: 'Sprint (Z5)', speedKmh: 13.5, spm: 72, color: 'text-red-500' },
];

const Sidebar: React.FC<SidebarProps> = ({ 
  userProfile, setUserProfile, onToggleTimer, onStopTimer, sessionStatus, telemetry, userLocation, analysis,
  onStartNav, onClose, initialTab = 'missao'
}) => {
  const [activeTab, setActiveTab] = useState<'missao' | 'map' | 'comms' | 'pros' | 'gestao'>(initialTab);
  const [zones, setZones] = useState<IntensityZone[]>(DEFAULT_ZONES);
  const [activeZoneId, setActiveZoneId] = useState(1);
  const [trainingMode, setTrainingMode] = useState<TrainingMode>('WATER');
  
  useEffect(() => {
    setActiveTab(initialTab);
  }, [initialTab]);

  const showManagement = userProfile.role === 'MERCHANT' || userProfile.role === 'PRO';

  const toggleAlert = (key: keyof AlertConfig) => {
    setUserProfile(prev => ({
      ...prev,
      alertsConfig: { ...prev.alertsConfig, [key]: !prev.alertsConfig[key] }
    }));
  };

  return (
    <div className="relative w-full h-full flex flex-col bg-slate-950 border-l border-white/10 shadow-2xl overflow-hidden">
      
      {/* HEADER FIXO */}
      <div className="px-8 py-10 flex items-center justify-between shrink-0 bg-slate-950/50 backdrop-blur-md z-10">
          <div className="flex items-center gap-3">
            <div className="w-2.5 h-2.5 bg-emerald-500 rounded-full animate-pulse" />
            <span className="text-[10px] font-black uppercase tracking-[0.3em] text-white/40">Unit: {userProfile.name.replace(' ', '_')}</span>
          </div>
          <button onClick={onClose} className="w-12 h-12 bg-slate-900 border border-white/10 rounded-2xl flex items-center justify-center text-white active:scale-90">
            <X size={24} />
          </button>
      </div>

      <div className="px-8 mb-4 shrink-0">
         <h1 className="logo-font text-3xl italic font-black text-white tracking-tighter">BUSSULVA'A</h1>
         <p className="text-[8px] font-bold text-cyan-400/60 uppercase tracking-[0.5em] ml-1">Elite Tactical System</p>
      </div>

      {/* SELETOR PRÓ-AVANÇO: ÁGUA VS SOLO */}
      <div className="px-8 mb-6 flex gap-2 shrink-0">
         <button 
           onClick={() => setTrainingMode('WATER')}
           className={`flex-1 py-3 rounded-2xl border flex items-center justify-center gap-2 transition-all ${trainingMode === 'WATER' ? 'bg-cyan-500 border-cyan-400 text-white shadow-lg' : 'bg-slate-900 border-white/5 text-slate-500'}`}
         >
           <Waves size={16} />
           <span className="text-[9px] font-black uppercase">Na Água</span>
         </button>
         <button 
           onClick={() => setTrainingMode('DRY')}
           className={`flex-1 py-3 rounded-2xl border flex items-center justify-center gap-2 transition-all ${trainingMode === 'DRY' ? 'bg-orange-500 border-orange-400 text-white shadow-lg' : 'bg-slate-900 border-white/5 text-slate-500'}`}
         >
           <Dumbbell size={16} />
           <span className="text-[9px] font-black uppercase">No Solo</span>
         </button>
      </div>

      {/* NAVEGAÇÃO POR ABAS */}
      <div className={`grid ${showManagement ? 'grid-cols-5' : 'grid-cols-4'} px-6 gap-2 mb-8 shrink-0`}>
        {[
          {id: 'missao', label: 'HUB', icon: Activity}, 
          {id: 'map', label: 'RADAR', icon: MapIcon}, 
          {id: 'comms', label: 'COMMS', icon: MessageSquare}, 
          {id: 'pros', label: 'PROS', icon: Anchor}, 
          ...(showManagement ? [{id: 'gestao', label: 'DECK', icon: LayoutDashboard}] : [])
        ].map((tab) => (
          <button 
            key={tab.id} 
            onClick={() => setActiveTab(tab.id as any)} 
            className={`flex flex-col items-center justify-center py-4 rounded-2xl transition-all border ${activeTab === tab.id ? 'bg-cyan-500/20 border-cyan-400 text-white' : 'bg-slate-900/40 border-white/5 text-slate-500'}`}
          >
            <tab.icon size={18} className={activeTab === tab.id ? 'text-cyan-400' : 'opacity-30'} />
            <span className="text-[7px] font-black uppercase tracking-widest mt-2">{tab.label}</span>
          </button>
        ))}
      </div>

      {/* CONTEÚDO SCROLLABLE */}
      <div className="flex-1 overflow-y-auto px-8 pb-32 space-y-8 scrollbar-hide">
        
        {activeTab === 'missao' && (
          <div className="space-y-8 animate-in fade-in">
             {trainingMode === 'DRY' && (
                <div className="p-6 bg-orange-500/10 border border-orange-500/20 rounded-[2.5rem]">
                   <h4 className="text-[10px] font-black text-orange-400 uppercase tracking-widest mb-2 flex items-center gap-2">
                     <ShieldCheck size={14} /> Treinamento em Solo Ativo
                   </h4>
                   <p className="text-[9px] text-white/60 leading-relaxed uppercase font-bold">
                     Módulo Pró-Avanço: O sistema agora ignora telemetria de maré e foca em biomecânica de ergômetro e fortalecimento tático.
                   </p>
                </div>
             )}

             <div className="relative p-10 rounded-[3.5rem] bg-slate-900/40 border border-white/5 flex flex-col items-center justify-center text-center shadow-inner group">
                <p className="text-[9px] font-black text-cyan-400 uppercase tracking-[0.4em] mb-4">{trainingMode === 'WATER' ? 'Water_Telemetry' : 'Dry_Telemetry'}</p>
                <h3 className="text-8xl font-black italic logo-font text-white tracking-tighter">
                  {telemetry.speed.toFixed(1)}
                </h3>
                <p className="text-[10px] font-bold text-white/20 uppercase tracking-[0.5em] mt-2">KMH_ELITE</p>
             </div>

             <div className="grid grid-cols-2 gap-4">
                <div className="p-6 rounded-[2rem] bg-slate-900 border border-white/5 flex flex-col items-center gap-2">
                   <Zap size={20} className="text-yellow-400" />
                   <p className="text-2xl font-black italic text-white">{telemetry.spm || 60}</p>
                   <p className="text-[7px] font-bold text-white/30 uppercase tracking-widest">SPM</p>
                </div>
                <div className="p-6 rounded-[2rem] bg-slate-900 border border-white/5 flex flex-col items-center gap-2">
                   <ShieldCheck size={20} className="text-emerald-400" />
                   <p className="text-2xl font-black italic text-white">{analysis?.score || 98}%</p>
                   <p className="text-[7px] font-bold text-white/30 uppercase tracking-widest">SAFETY</p>
                </div>
             </div>

             <Metronome spm={telemetry.spm || 60} />
             <MusicControl spm={telemetry.spm || 60} />

             <IntensitySettings zones={zones} onUpdateZones={setZones} activeZoneId={activeZoneId} onSelectZone={setActiveZoneId} />
          </div>
        )}

        {activeTab === 'map' && (
           <div className="space-y-8 animate-in fade-in">
              <div className="grid grid-cols-1 gap-3">
                <button onClick={() => onStartNav('TACTICAL')} className="flex items-center justify-between p-6 bg-slate-900 border border-cyan-500/20 rounded-[2.5rem] hover:border-cyan-500">
                  <div className="flex items-center gap-4">
                    <Compass size={24} className="text-cyan-400" />
                    <span className="text-xs font-black text-white uppercase tracking-widest">Radar Tático</span>
                  </div>
                </button>
              </div>
              <AITechnique />
           </div>
        )}

        {activeTab === 'comms' && <TacticalComms />}

        {activeTab === 'pros' && (
          <div className="space-y-8">
            <div className="p-6 bg-gradient-to-br from-cyan-500/10 to-transparent border border-cyan-500/20 rounded-[2.5rem] space-y-4">
              <h3 className="text-[10px] font-black text-cyan-400 uppercase tracking-widest flex items-center gap-2">
                <Sparkles size={14} /> Laboratório Pró-Avanço
              </h3>
              <p className="text-[9px] text-white/40 uppercase font-black leading-tight">
                Acesse ferramentas avançadas para evolução de carreira e técnica.
              </p>
              <div className="grid grid-cols-2 gap-2">
                 <button onClick={() => setTrainingMode('DRY')} className="p-4 bg-slate-900 rounded-2xl border border-white/5 text-[8px] font-black text-white uppercase hover:bg-orange-500/20 transition-all">Análise de Solo</button>
                 <button onClick={() => setActiveTab('map')} className="p-4 bg-slate-900 rounded-2xl border border-white/5 text-[8px] font-black text-white uppercase hover:bg-cyan-500/20 transition-all">IA de Remada</button>
              </div>
            </div>

            <ProfessionalSearch userLocation={userLocation} />
            <VaaDictionary />
          </div>
        )}

        {activeTab === 'gestao' && <ManagementSystem />}
      </div>

      {/* BOTÃO DE AÇÃO PRINCIPAL */}
      <div className="p-8 border-t border-white/5 bg-slate-950/80 backdrop-blur-xl shrink-0">
        <button 
          onClick={onToggleTimer}
          className={`w-full py-7 rounded-[2.5rem] font-black uppercase text-[13px] tracking-[0.2em] flex items-center justify-center gap-4 transition-all active:scale-95 border-b-4 ${sessionStatus === 'ACTIVE' ? 'bg-slate-800 border-slate-900 text-white' : 'bg-gradient-to-r from-cyan-500 to-cyan-600 border-cyan-800 text-white'}`}
        >
          {sessionStatus === 'ACTIVE' ? <Pause size={22} fill="white" /> : <Play size={22} fill="white" />}
          {sessionStatus === 'IDLE' ? 'Iniciar Missão' : (sessionStatus === 'ACTIVE' ? 'Pausar' : 'Retomar')}
        </button>
      </div>
    </div>
  );
};

export default Sidebar;
