
import React, { useState, useEffect, useRef } from 'react';
import { 
  Menu, X, Search, Loader2, Play, Pause, 
  LocateFixed, Sparkles, Navigation, ShieldAlert,
  Activity, Layers, Car, Waves, Share2, Save, Check,
  ChevronRight, MapPin, Lock, ShieldCheck, Wind, Droplets, AlertTriangle,
  MessageSquare, Mic, MicOff, Zap, Ruler, Timer, Flame, Map as MapIcon,
  Navigation2, Bot
} from 'lucide-react';
import { searchAddress, autocompleteAddress, LocationResult, RouteOption } from './services/navigationService';
import { Telemetry, SafetyAnalysis, UserProfile, MapStyle } from './types';
import Sidebar from './components/Sidebar';
import MapComponent from './components/MapComponent';
import { TrainingSummary } from './components/TrainingSummary';
import { LoginScreen } from './components/LoginScreen';
import { KoaAssistant } from './components/KoaAssistant';

type SessionStatus = 'IDLE' | 'ACTIVE' | 'PAUSED';

const App: React.FC = () => {
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(false);
  const [status, setStatus] = useState<SessionStatus>('IDLE');
  const [showSummary, setShowSummary] = useState(false);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isKoaOpen, setIsKoaOpen] = useState(false);
  const [sidebarTab, setSidebarTab] = useState<'missao' | 'map' | 'comms' | 'pros' | 'gestao'>('missao');
  const [mapStyle, setMapStyle] = useState<MapStyle>('TACTICAL');
  const [followMode, setFollowMode] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [targetLocation, setTargetLocation] = useState<LocationResult | null>(null);
  const [tempTarget, setTempTarget] = useState<LocationResult | null>(null);
  const [selectedRoute, setSelectedRoute] = useState<RouteOption | null>(null);
  const [isVoiceActive, setIsVoiceActive] = useState(false);
  
  const [userProfile, setUserProfile] = useState<UserProfile>({
    name: 'Remador Elite',
    role: 'MERCHANT',
    sunlightMode: false,
    tsunamiAlertEnabled: true,
    alertsConfig: { tsunami: true, wind: true, currents: true, beachQuality: true }
  });
  
  const [userLocation, setUserLocation] = useState<{lat: number; lng: number} | null>(null);
  const [telemetry, setTelemetry] = useState<Telemetry>({ 
    speed: 0, distance: 0, spm: 62, dps: 2.4, heading: 0, calories: 0, totalStrokes: 0, 
    gpsAccuracy: 0, isEstimated: false, isNavigatingHome: false, isGhostActive: false, mobLocation: null, time: 0,
    distanceToHome: 0, bearingToHome: 0
  });

  const watchId = useRef<number | null>(null);
  const recognitionRef = useRef<any>(null);

  const triggerHaptic = (type: 'light' | 'heavy' | 'success') => {
    if (!navigator.vibrate) return;
    if (type === 'light') navigator.vibrate(15);
    else if (type === 'heavy') navigator.vibrate([50, 30, 50]);
    else if (type === 'success') navigator.vibrate([20, 10, 20]);
  };

  useEffect(() => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (SpeechRecognition && isAuthenticated) {
      recognitionRef.current = new SpeechRecognition();
      recognitionRef.current.continuous = true;
      recognitionRef.current.lang = 'pt-BR';
      recognitionRef.current.interimResults = false;

      recognitionRef.current.onresult = (event: any) => {
        const command = event.results[event.results.length - 1][0].transcript.toLowerCase();
        if (command.includes("remar") || command.includes("iniciar")) {
          setStatus('ACTIVE');
          triggerHaptic('success');
        } else if (command.includes("pausar")) {
          setStatus('PAUSED');
          triggerHaptic('heavy');
        } else if (command.includes("ajuda") || command.includes("koa")) {
          setIsKoaOpen(true);
          triggerHaptic('light');
        }
      };
      recognitionRef.current.start();
      setIsVoiceActive(true);
    }
    return () => recognitionRef.current?.stop();
  }, [isAuthenticated]);

  useEffect(() => {
    if (isAuthenticated && "geolocation" in navigator) {
      watchId.current = navigator.geolocation.watchPosition(
        (p) => {
          const newLoc = { lat: p.coords.latitude, lng: p.coords.longitude };
          setUserLocation(newLoc);
          setTelemetry(prev => ({ 
            ...prev, 
            speed: (p.coords.speed || 0) * 3.6, 
            heading: p.coords.heading || 0,
            gpsAccuracy: p.coords.accuracy 
          }));
        },
        null, 
        { enableHighAccuracy: true, timeout: 5000, maximumAge: 0 }
      );
    }
    return () => { if (watchId.current) navigator.geolocation.clearWatch(watchId.current); };
  }, [isAuthenticated]);

  const handleSearch = async (query: string) => {
    setIsSearching(true);
    try {
      const result = await searchAddress(query, userLocation?.lat, userLocation?.lng);
      if (result) { 
        setTempTarget(result); 
        setSelectedRoute(result.routes[0]);
        setFollowMode(false);
        triggerHaptic('success');
      }
    } finally { setIsSearching(false); }
  };

  if (!isAuthenticated) return <LoginScreen onLoginSuccess={() => setIsAuthenticated(true)} />;

  return (
    <div className="relative h-screen w-screen bg-slate-100 overflow-hidden select-none">
      
      {/* MAPA BASE */}
      <div className="absolute inset-0 z-[1]">
        <MapComponent 
          userLocation={userLocation} 
          mapStyle={mapStyle} 
          speed={telemetry.speed}
          followMode={followMode} 
          setFollowMode={setFollowMode}
          targetLocation={targetLocation || tempTarget} 
          selectedRoute={selectedRoute}
          waypoints={[]} 
          onAddWaypoint={() => {}}
          heading={telemetry.heading}
          sunlightMode={userProfile.sunlightMode}
        />
      </div>

      {/* HUD PRINCIPAL */}
      <div className="absolute inset-0 hud-overlay flex flex-col justify-between p-4 pb-[env(safe-area-inset-bottom, 1rem)]">
        
        {/* BUSCA (TOP) */}
        <div className="w-full max-w-lg mx-auto space-y-3">
          <div className="flex items-center gap-2">
            <div className="flex-1 relative">
              <input 
                type="text"
                placeholder="REPRESA, ILHA, CLUBE..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onFocus={() => { setTempTarget(null); setFollowMode(false); }}
                onKeyDown={(e) => e.key === 'Enter' && handleSearch(searchQuery)}
                className="w-full py-4 pl-12 pr-6 rounded-3xl bg-white/95 backdrop-blur-md shadow-2xl border border-slate-200 text-slate-800 text-[10px] font-black tracking-widest uppercase outline-none focus:ring-4 ring-cyan-500/20"
              />
              <div className="absolute left-4 top-1/2 -translate-y-1/2 text-cyan-600">
                {isSearching ? <Loader2 size={18} className="animate-spin" /> : <Search size={18} />}
              </div>
            </div>
            {/* BOTÃO DO AGENTE KOA (FLOATING) COM NOME */}
            <button 
              onClick={() => { setIsKoaOpen(true); triggerHaptic('light'); }}
              className={`w-14 h-14 rounded-2xl flex flex-col items-center justify-center transition-all bg-slate-900 text-cyan-400 border-2 border-cyan-500/50 shadow-[0_0_15px_rgba(34,211,238,0.3)] mic-active gap-0.5`}
            >
              <Bot size={20} />
              <span className="text-[8px] font-black tracking-tighter leading-none">KOA</span>
            </button>
          </div>

          {tempTarget && (
            <div className="bg-white rounded-3xl p-4 shadow-2xl border border-slate-100 animate-in slide-in-from-top-4">
               <div className="flex items-center justify-between mb-3">
                 <h4 className="text-[9px] font-black text-cyan-600 uppercase tracking-widest">Rotas Sugeridas</h4>
                 <button onClick={() => setTempTarget(null)}><X size={16} className="text-slate-300"/></button>
               </div>
               <div className="space-y-2 mb-4">
                 {tempTarget.routes.map(r => (
                   <button 
                    key={r.id} 
                    onClick={() => { setSelectedRoute(r); triggerHaptic('light'); }}
                    className={`w-full p-4 rounded-2xl border-2 flex justify-between items-center transition-all ${selectedRoute?.id === r.id ? 'border-cyan-500 bg-cyan-50 text-cyan-700' : 'border-slate-50 bg-slate-50 text-slate-400'}`}
                   >
                     <div className="text-left">
                       <p className="text-[9px] font-black uppercase">{r.name}</p>
                       <p className="text-[8px] font-bold opacity-60">{r.distance.toFixed(1)} KM</p>
                     </div>
                     {selectedRoute?.id === r.id && <Check size={16} />}
                   </button>
                 ))}
               </div>
               <button 
                onClick={() => { setTargetLocation(tempTarget); setTempTarget(null); setFollowMode(true); triggerHaptic('success'); }} 
                className="w-full py-4 bg-cyan-600 text-white rounded-2xl font-black text-[10px] uppercase shadow-xl shadow-cyan-600/30"
               >
                 INICIAR NAVEGAÇÃO
               </button>
            </div>
          )}
        </div>

        {/* HUD INFERIOR */}
        <div className="w-full space-y-4">
          <div className="flex justify-between items-end">
            <div className="p-6 bg-white/95 backdrop-blur-md border border-slate-200 rounded-[2.5rem] shadow-2xl text-center min-w-[140px]">
              <p className="text-[8px] font-black text-slate-400 uppercase tracking-widest mb-1">VELOCIDADE</p>
              <p className="text-6xl font-black italic logo-font text-slate-900 leading-none">{telemetry.speed.toFixed(1)}</p>
              <p className="text-[8px] font-bold text-cyan-600 uppercase mt-1">KM/H</p>
            </div>

            <div className="flex flex-col gap-3">
              <button 
                onClick={() => { setFollowMode(true); triggerHaptic('light'); }}
                className={`w-16 h-16 rounded-full flex items-center justify-center shadow-2xl border-4 transition-all ${followMode ? 'bg-cyan-600 border-white text-white' : 'bg-white border-slate-100 text-slate-400'}`}
              >
                <LocateFixed size={28} />
              </button>
              <button 
                onClick={() => { setIsSidebarOpen(true); triggerHaptic('light'); }} 
                className="w-16 h-16 bg-slate-900 border-4 border-white text-white rounded-full flex items-center justify-center shadow-2xl"
              >
                <Menu size={28} />
              </button>
            </div>
          </div>

          <div className="grid grid-cols-4 gap-3">
             <button onClick={() => { setSidebarTab('missao'); setIsSidebarOpen(true); }} className="h-22 bg-white rounded-3xl flex flex-col items-center justify-center gap-1 shadow-lg border border-slate-100">
                <Activity size={24} className="text-cyan-600" />
                <span className="text-[8px] font-black text-slate-400 uppercase">HUB</span>
             </button>
             <button onClick={() => { setMapStyle(mapStyle === 'TACTICAL' ? 'HYBRID' : 'TACTICAL'); triggerHaptic('light'); }} className="h-22 bg-white rounded-3xl flex flex-col items-center justify-center gap-1 shadow-lg border border-slate-100">
                <MapIcon size={24} className="text-emerald-600" />
                <span className="text-[8px] font-black text-slate-400 uppercase">RADAR</span>
             </button>
             <button 
              onClick={() => { 
                const newStatus = status === 'ACTIVE' ? 'PAUSED' : 'ACTIVE';
                setStatus(newStatus); 
                triggerHaptic(newStatus === 'ACTIVE' ? 'success' : 'heavy');
              }}
              className={`h-22 rounded-3xl flex flex-col items-center justify-center gap-1 shadow-xl transition-all ${status === 'ACTIVE' ? 'bg-slate-800 text-white' : 'bg-cyan-600 text-white'}`}
             >
                {status === 'ACTIVE' ? <Pause size={28} fill="white" /> : <Play size={28} fill="white" className="ml-1" />}
                <span className="text-[8px] font-black uppercase">{status === 'ACTIVE' ? 'PAUSAR' : 'REMAR'}</span>
             </button>
             <button onClick={() => { alert("SOS!"); triggerHaptic('heavy'); }} className="h-22 bg-red-600 rounded-3xl flex flex-col items-center justify-center gap-1 shadow-xl animate-pulse">
                <ShieldAlert size={24} className="text-white" />
                <span className="text-[8px] font-black text-white uppercase">SOS</span>
             </button>
          </div>
        </div>
      </div>

      {/* COMPONENTES FLUTUANTES (KOA / SIDEBAR) */}
      {isKoaOpen && <KoaAssistant onClose={() => setIsKoaOpen(false)} />}

      <div className={`fixed inset-y-0 right-0 z-[3000] w-full md:w-[450px] transform transition-transform duration-500 ease-out ${isSidebarOpen ? 'translate-x-0' : 'translate-x-full'}`}>
        <Sidebar 
          userProfile={userProfile} setUserProfile={setUserProfile}
          sessionStatus={status} initialTab={sidebarTab}
          onToggleTimer={() => setStatus(status === 'ACTIVE' ? 'PAUSED' : 'ACTIVE')}
          onStopTimer={() => { setShowSummary(true); setStatus('IDLE'); }}
          telemetry={telemetry} analysis={null} userLocation={userLocation}
          onStartNav={(type) => { setMapStyle(type); setIsSidebarOpen(false); }}
          onClose={() => setIsSidebarOpen(false)}
        />
      </div>

      {showSummary && (
        <TrainingSummary 
          telemetry={telemetry} mode="WATER" env="SEA" target={0} 
          onClose={() => setShowSummary(false)} onShareChat={() => {}} eliteTime={0} 
          arrivedAtDestination={!!targetLocation} destinationName={targetLocation?.name}
        />
      )}
    </div>
  );
};

export default App;
