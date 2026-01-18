
import React, { useState, useEffect, useRef, useMemo } from 'react';
import { 
  MapPin, Navigation, Search, MessageCircle, Store as StoreIcon, Zap, X, 
  CheckCircle2, Package, HardHat, Wifi, Filter, AlertCircle, Wrench,
  Locate, Layers, Compass, Mic, MicOff, Volume2, Briefcase, Info, 
  Hammer, Paintbrush, Lightbulb, Droplets, Star, ShieldCheck, Building2, UserCheck, BriefcaseBusiness, ShoppingCart, Plus, AlertTriangle, Tag, Radar
} from 'lucide-react';

declare const L: any;

interface Product {
  id: string;
  name: string;
  price: number;
  isOffer?: boolean;
}

interface Store {
  id: string;
  name: string;
  type: string;
  rating: number;
  latlng: [number, number];
  products: Product[];
}

interface MapsProps {
  initialView?: 'vagas' | 'talentos' | 'lojas';
}

const MapsTab: React.FC<MapsProps> = ({ initialView = 'vagas' }) => {
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<any>(null);
  const markersLayerRef = useRef<any>(null);

  const [viewMode, setViewMode] = useState<'vagas' | 'talentos' | 'lojas'>(initialView);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedItem, setSelectedItem] = useState<any>(null);
  const [cartCount, setCartCount] = useState(0);
  const [userCoords, setUserCoords] = useState<[number, number] | null>(null);

  useEffect(() => {
    setViewMode(initialView);
  }, [initialView]);

  // Data Mockups
  const professionals = useMemo(() => [
    { id: 'p1', name: 'Ricardo Silva', specialty: 'Pedreiro de Acabamento', experience: '12 anos', rating: 4.9, latlng: [-23.5550, -46.6350] as [number, number], available: true },
    { id: 'p2', name: 'Marcos Elétrica', specialty: 'Eletricista Industrial', experience: '8 anos', rating: 4.7, latlng: [-23.5480, -46.6300] as [number, number], available: true }
  ], []);

  const jobs = useMemo(() => [
    { id: 'j1', company: 'SJC Engenharia S.A', title: 'Mestre de Obra PRO', type: 'PRO', salaryRange: 'R$ 8k - 12k', latlng: [-23.5505, -46.6333] as [number, number], isPro: true, requirements: ['Engenharia Civil'], description: 'Gestão técnica.' }
  ], []);

  const stores = useMemo(() => [
    { id: 's1', name: 'Depósito Central SJC', type: 'Materiais', rating: 4.8, latlng: [-23.5450, -46.6400] as [number, number], products: [{ id: 'prd1', name: 'Cimento 50kg', price: 34.90, isOffer: true }] }
  ], []);

  useEffect(() => {
    if (!mapContainerRef.current) return;
    
    // Inicialização do Mapa
    if (!mapInstanceRef.current) {
      const map = L.map(mapContainerRef.current, {
        center: [-23.5505, -46.6333],
        zoom: 14,
        zoomControl: false,
        attributionControl: false
      });
      
      L.tileLayer('https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png').addTo(map);
      markersLayerRef.current = L.layerGroup().addTo(map);
      mapInstanceRef.current = map;
      
      map.locate({ setView: true, maxZoom: 14 });
      map.on('locationfound', (e: any) => setUserCoords([e.latlng.lat, e.latlng.lng]));
    }

    // Cleanup crucial para performance com 10k usuários
    return () => {
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove();
        mapInstanceRef.current = null;
      }
    };
  }, []);

  useEffect(() => {
    if (!mapInstanceRef.current || !markersLayerRef.current) return;
    const layer = markersLayerRef.current;
    layer.clearLayers();

    if (viewMode === 'vagas') {
      jobs.forEach(job => {
        const icon = L.divIcon({
          className: 'custom-marker',
          html: `<div class="w-10 h-10 bg-slate-950 border-2 ${job.isPro ? 'border-cyan-400 shadow-[0_0_15px_rgba(34,211,238,0.5)]' : 'border-slate-700'} rounded-lg rotate-45 flex items-center justify-center"><div class="-rotate-45 ${job.isPro ? 'text-cyan-400' : 'text-slate-400'}"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M3 21h18M3 7v14M13 7v14M3 7l5-4 5 4M13 7l5-4 5 4M18 7v14M8 11h2M8 15h2M14 11h2M14 15h2"/></svg></div></div>`,
          iconSize: [40, 40], iconAnchor: [20, 20]
        });
        L.marker(job.latlng, { icon }).addTo(layer).on('click', () => setSelectedItem({ ...job, context: 'vaga' }));
      });
    } else if (viewMode === 'talentos') {
      professionals.forEach(p => {
        const icon = L.divIcon({
          className: 'custom-marker',
          html: `<div class="w-10 h-10 bg-slate-950 border-2 border-green-500 rounded-full flex items-center justify-center shadow-lg shadow-green-500/20"><div class="text-green-500"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg></div></div>`,
          iconSize: [40, 40], iconAnchor: [20, 20]
        });
        L.marker(p.latlng, { icon }).addTo(layer).on('click', () => setSelectedItem({ ...p, context: 'talento' }));
      });
    } else if (viewMode === 'lojas') {
      stores.forEach(s => {
        const icon = L.divIcon({
          className: 'custom-marker',
          html: `<div class="w-10 h-10 bg-slate-950 border-2 border-orange-500 rounded-lg flex items-center justify-center shadow-lg shadow-orange-500/20"><div class="text-orange-500"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></svg></div></div>`,
          iconSize: [40, 40], iconAnchor: [20, 20]
        });
        L.marker(s.latlng, { icon }).addTo(layer).on('click', () => setSelectedItem({ ...s, context: 'loja' }));
      });
    }
  }, [viewMode, jobs, professionals, stores]);

  return (
    <div className="flex flex-col h-full bg-slate-950 overflow-hidden relative">
      <div className="p-4 bg-slate-900/95 border-b border-slate-800 space-y-3 z-[1000] backdrop-blur-md">
        <div className="flex items-center gap-2">
          <div className="flex-1 flex items-center gap-2 bg-slate-950 p-2.5 rounded-2xl border border-slate-800">
            <Search className="w-4 h-4 text-slate-500 ml-1" />
            <input 
              placeholder="BUSCAR OBRAS, LOJAS OU TALENTOS..."
              className="flex-1 bg-transparent border-none outline-none text-[10px] font-black uppercase text-white"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
          <button className="relative p-3 bg-cyan-600 rounded-xl text-white shadow-lg">
            <ShoppingCart className="w-4 h-4" />
            {cartCount > 0 && <span className="absolute -top-1 -right-1 bg-red-500 text-[8px] font-black w-4 h-4 flex items-center justify-center rounded-full">{cartCount}</span>}
          </button>
        </div>

        <div className="flex gap-2 p-1 bg-slate-950 rounded-2xl border border-slate-800 overflow-x-auto no-scrollbar">
           <button onClick={() => setViewMode('vagas')} className={`flex-none flex items-center justify-center gap-2 px-4 py-2 rounded-xl text-[9px] font-black uppercase transition-all whitespace-nowrap ${viewMode === 'vagas' ? 'bg-cyan-600 text-white' : 'text-slate-500'}`}>
              <Building2 className="w-3.5 h-3.5" /> Vagas PRO
           </button>
           <button onClick={() => setViewMode('talentos')} className={`flex-none flex items-center justify-center gap-2 px-4 py-2 rounded-xl text-[9px] font-black uppercase transition-all whitespace-nowrap ${viewMode === 'talentos' ? 'bg-green-600 text-white' : 'text-slate-500'}`}>
              <UserCheck className="w-3.5 h-3.5" /> Talentos
           </button>
           <button onClick={() => setViewMode('lojas')} className={`flex-none flex items-center justify-center gap-2 px-4 py-2 rounded-xl text-[9px] font-black uppercase transition-all whitespace-nowrap ${viewMode === 'lojas' ? 'bg-orange-600 text-white' : 'text-slate-500'}`}>
              <StoreIcon className="w-3.5 h-3.5" /> Lojas Materiais
           </button>
        </div>
      </div>

      <div className="flex-1 relative z-0">
        <div ref={mapContainerRef} className="w-full h-full min-h-[300px]" />
        <button 
            onClick={() => mapInstanceRef.current?.locate({ setView: true, maxZoom: 15 })}
            className="absolute bottom-6 right-6 z-[1000] p-4 bg-slate-900 border border-slate-800 text-cyan-500 rounded-full shadow-2xl active:scale-90 transition-all"
        >
            <Locate className="w-6 h-6" />
        </button>
      </div>

      {selectedItem && (
        <div className="absolute inset-x-0 bottom-0 z-[2000] p-4 animate-in slide-in-from-bottom duration-300">
           <div className={`bg-slate-950 border-t-4 ${selectedItem.context === 'vaga' ? 'border-cyan-500' : selectedItem.context === 'talento' ? 'border-green-500' : 'border-orange-500'} rounded-[2.5rem] p-6 shadow-2xl`}>
              <div className="flex justify-between items-start mb-4">
                 <div>
                    <h3 className="text-xl font-black text-white uppercase tracking-tighter">{selectedItem.title || selectedItem.name}</h3>
                    <span className="text-[10px] text-slate-500 font-bold uppercase">{selectedItem.company || selectedItem.specialty}</span>
                 </div>
                 <button onClick={() => setSelectedItem(null)} className="p-2 bg-slate-900 rounded-full text-slate-500"><X className="w-5 h-5" /></button>
              </div>
              <div className="grid grid-cols-2 gap-3 mt-4">
                 <button className={`p-4 rounded-xl flex items-center justify-center gap-2 font-black text-[10px] text-white uppercase tracking-widest shadow-xl transition-all ${selectedItem.context === 'vaga' ? 'bg-cyan-600' : selectedItem.context === 'talento' ? 'bg-green-600' : 'bg-orange-600'}`}>
                    <MessageCircle className="w-4 h-4" /> Contato
                 </button>
                 <button className="bg-slate-800 p-4 rounded-xl flex items-center justify-center gap-2 font-black text-[10px] text-slate-300 uppercase tracking-widest">
                    <Navigation className="w-4 h-4" /> Rota
                 </button>
              </div>
           </div>
        </div>
      )}
    </div>
  );
};

export default MapsTab;
