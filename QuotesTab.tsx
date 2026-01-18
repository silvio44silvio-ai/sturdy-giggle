
import React, { useState, useRef, useEffect } from 'react';
import { FileText, User, MapPin, CreditCard, Tool, DollarSign, PlusCircle, Share2, Trash2, CheckCircle, Image as ImageIcon, FileType, MessageCircle, X, Edit3, Import, Briefcase, Calendar, Clock, HardHat } from 'lucide-react';

type ExecutionMode = 'hora' | 'diaria' | 'empreita';

interface QuoteData {
  clientName: string;
  location: string;
  professionalName: string;
  profession: string;
  serviceType: string;
  customService?: string;
  executionMode: ExecutionMode;
  startDate: string;
  endDate: string;
  quantity: number;
  unitPrice: number;
}

const QuotesTab: React.FC = () => {
  const [formData, setFormData] = useState<QuoteData>({
    clientName: '',
    location: '',
    professionalName: '',
    profession: 'Pedreiro',
    serviceType: 'Reboco',
    customService: '',
    executionMode: 'empreita',
    startDate: new Date().toISOString().split('T')[0],
    endDate: '',
    quantity: 1,
    unitPrice: 0,
  });

  const [savedQuotes, setSavedQuotes] = useState<(QuoteData & { id: number; total: number; finalService: string })[]>([]);
  const [viewingQuote, setViewingQuote] = useState<number | null>(null);
  const [showExportOptions, setShowExportOptions] = useState(false);
  const [hasBufferValue, setHasBufferValue] = useState(false);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const checkBuffer = () => {
      const val = localStorage.getItem('omnitool_last_measure');
      setHasBufferValue(!!val);
    };
    checkBuffer();
    const interval = setInterval(checkBuffer, 2000);
    return () => clearInterval(interval);
  }, []);

  const importLastMeasure = () => {
    const val = localStorage.getItem('omnitool_last_measure');
    if (val) {
      setFormData({ ...formData, quantity: parseFloat(val) });
      localStorage.removeItem('omnitool_last_measure');
      setHasBufferValue(false);
    }
  };

  const professions = ['Pedreiro', 'Eletricista', 'Encanador', 'Pintor', 'Gesseiro', 'Azulejista', 'Engenheiro', 'Mestre de Obra', 'Outro'];
  const serviceOptions = ['Reboco', 'Alvenaria', 'Elétrica', 'Hidráulica', 'Pintura', 'Piso/Revestimento', 'Telhado', 'Outro (Digitar...)'];

  const handleSave = () => {
    if (!formData.clientName || !formData.professionalName) {
      alert("Preencha o nome do cliente e do profissional.");
      return;
    }
    
    const finalServiceName = formData.serviceType === 'Outro (Digitar...)' 
      ? (formData.customService || 'Serviço Personalizado') 
      : formData.serviceType;

    const newQuote = {
      ...formData,
      id: Date.now(),
      finalService: finalServiceName,
      total: formData.quantity * formData.unitPrice
    };
    
    setSavedQuotes([newQuote, ...savedQuotes]);
    setViewingQuote(newQuote.id);
  };

  const shareAsText = async (quote: QuoteData & { id: number; total: number; finalService: string }) => {
    const text = `PROPOSTA TÉCNICA - MasterScan PRO\n\nPROFISSIONAL: ${quote.professionalName} (${quote.profession})\nCLIENTE: ${quote.clientName}\nSERVIÇO: ${quote.finalService}\nCONTRATO: ${quote.executionMode.toUpperCase()}\nVALOR: R$ ${quote.total.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}\nINÍCIO: ${quote.startDate}\nFIM PREVISTO: ${quote.endDate}\n\nGerado via MasterScan PRO`;
    if (navigator.share) await navigator.share({ title: 'Orçamento Profissional', text });
  };

  const exportAsImage = (quote: QuoteData & { id: number; total: number; finalService: string }) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    canvas.width = 700;
    canvas.height = 950;
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    
    // Header
    ctx.fillStyle = '#0f172a';
    ctx.font = 'bold 32px Inter, sans-serif';
    ctx.fillText('PLANILHA DE ORÇAMENTO', 50, 80);
    ctx.fillStyle = '#64748b';
    ctx.font = '14px Inter, sans-serif';
    ctx.fillText('MASTERSCAN PRO - GESTÃO TÉCNICA DE OBRAS', 50, 110);
    
    // Divider
    ctx.strokeStyle = '#e2e8f0';
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(50, 140); ctx.lineTo(650, 140); ctx.stroke();

    // Professional Section
    ctx.fillStyle = '#f8fafc';
    ctx.roundRect?.(50, 160, 600, 120, 15); ctx.fill();
    ctx.fillStyle = '#0f172a';
    ctx.font = 'bold 12px Inter, sans-serif'; ctx.fillText('DADOS DO PROFISSIONAL', 70, 190);
    ctx.font = 'bold 20px Inter, sans-serif'; ctx.fillText(quote.professionalName.toUpperCase(), 70, 225);
    ctx.fillStyle = '#0891b2';
    ctx.font = 'italic bold 16px Inter, sans-serif'; ctx.fillText(quote.profession, 70, 255);

    // Client Section
    ctx.fillStyle = '#0f172a';
    ctx.font = 'bold 12px Inter, sans-serif'; ctx.fillText('CLIENTE', 50, 320);
    ctx.font = '18px Inter, sans-serif'; ctx.fillText(quote.clientName, 50, 350);
    
    // Table Header
    ctx.fillStyle = '#1e293b';
    ctx.roundRect?.(50, 390, 600, 45, 8); ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 12px Inter, sans-serif';
    ctx.fillText('DESCRIÇÃO DO SERVIÇO', 70, 420);
    ctx.fillText('REGIME', 350, 420);
    ctx.fillText('QTD', 480, 420);
    ctx.fillText('TOTAL', 580, 420);

    // Row
    ctx.fillStyle = '#0f172a';
    ctx.font = '14px Inter, sans-serif';
    ctx.fillText(quote.finalService, 70, 475);
    ctx.fillText(quote.executionMode.toUpperCase(), 350, 475);
    ctx.fillText(quote.quantity.toString(), 480, 475);
    ctx.font = 'bold 14px Inter, sans-serif';
    ctx.fillText('R$ ' + quote.total.toFixed(2), 580, 475);

    // Cronograma
    ctx.fillStyle = '#f1f5f9';
    ctx.roundRect?.(50, 550, 600, 80, 12); ctx.fill();
    ctx.fillStyle = '#475569';
    ctx.font = 'bold 10px Inter, sans-serif'; ctx.fillText('DATA INÍCIO', 80, 580); ctx.fillText('TÉRMINO PREVISTO', 350, 580);
    ctx.fillStyle = '#0f172a';
    ctx.font = 'bold 16px Inter, sans-serif'; ctx.fillText(quote.startDate, 80, 610); ctx.fillText(quote.endDate || 'N/A', 350, 610);

    // Total final
    ctx.fillStyle = '#0f172a';
    ctx.font = 'bold 45px Orbitron, sans-serif';
    ctx.fillText('R$ ' + quote.total.toLocaleString('pt-BR', { minimumFractionDigits: 2 }), 50, 850);
    ctx.font = 'bold 14px Inter, sans-serif';
    ctx.fillStyle = '#94a3b8';
    ctx.fillText('VALOR TOTAL DA PROPOSTA', 50, 790);

    const dataUrl = canvas.toDataURL('image/png');
    const link = document.createElement('a');
    link.download = `Orcamento_${quote.clientName}.png`;
    link.href = dataUrl;
    link.click();
    setShowExportOptions(false);
  };

  const activeQuote = savedQuotes.find(q => q.id === viewingQuote);

  return (
    <div className="p-4 space-y-6">
      <canvas ref={canvasRef} className="hidden" />

      {showExportOptions && activeQuote && (
        <div className="fixed inset-0 z-[100] flex items-end justify-center bg-black/60 backdrop-blur-sm p-4 animate-in fade-in duration-300 no-print">
          <div className="w-full max-w-md bg-slate-900 rounded-t-[2.5rem] p-8 space-y-6 shadow-2xl border-t border-slate-800">
            <div className="flex justify-between items-center">
              <h3 className="text-sm font-black text-white uppercase tracking-[0.2em]">Exportar Orçamento</h3>
              <button onClick={() => setShowExportOptions(false)} className="p-2 text-slate-500 hover:text-white"><X className="w-5 h-5" /></button>
            </div>
            <div className="grid grid-cols-1 gap-3">
              <button onClick={() => shareAsText(activeQuote)} className="w-full flex items-center justify-between p-5 bg-slate-800 rounded-2xl border border-slate-700">
                <div className="flex items-center gap-4"><MessageCircle className="w-6 h-6 text-green-500"/><span className="text-xs font-black text-white uppercase">Resumo WhatsApp</span></div>
              </button>
              <button onClick={() => exportAsImage(activeQuote)} className="w-full flex items-center justify-between p-5 bg-slate-800 rounded-2xl border border-slate-700">
                <div className="flex items-center gap-4"><ImageIcon className="w-6 h-6 text-cyan-500"/><span className="text-xs font-black text-white uppercase">Planilha (PNG)</span></div>
              </button>
              <button onClick={() => window.print()} className="w-full flex items-center justify-between p-5 bg-slate-800 rounded-2xl border border-slate-700">
                <div className="flex items-center gap-4"><FileType className="w-6 h-6 text-red-500"/><span className="text-xs font-black text-white uppercase">Relatório (PDF)</span></div>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Form de Criação */}
      <div className="bg-slate-900/50 p-6 rounded-[2.5rem] border border-slate-800 space-y-6 no-print">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <PlusCircle className="w-5 h-5 text-cyan-500" />
            <h2 className="text-sm font-black text-slate-200 uppercase tracking-widest">Nova Proposta</h2>
          </div>
          {hasBufferValue && (
            <button onClick={importLastMeasure} className="flex items-center gap-2 bg-blue-600/20 text-blue-400 px-3 py-1.5 rounded-full text-[9px] font-black uppercase animate-pulse border border-blue-500/30">
              <Import className="w-3 h-3" /> Medida por Foto
            </button>
          )}
        </div>

        {/* Seção do Profissional */}
        <div className="space-y-3">
          <label className="text-[10px] font-black text-slate-500 uppercase flex items-center gap-2"><HardHat className="w-3 h-3"/> Dados do Executor</label>
          <div className="grid grid-cols-2 gap-2">
            <input placeholder="Nome Profissional" className="bg-slate-950 border border-slate-800 p-3 rounded-xl text-xs text-white outline-none focus:border-cyan-500" value={formData.professionalName} onChange={e => setFormData({...formData, professionalName: e.target.value})} />
            <select className="bg-slate-950 border border-slate-800 p-3 rounded-xl text-xs text-slate-300" value={formData.profession} onChange={e => setFormData({...formData, profession: e.target.value})}>
              {professions.map(p => <option key={p} value={p}>{p}</option>)}
            </select>
          </div>
        </div>

        {/* Seção do Cliente e Serviço */}
        <div className="space-y-3">
          <label className="text-[10px] font-black text-slate-500 uppercase flex items-center gap-2"><User className="w-3 h-3"/> Cliente e Serviço</label>
          <input placeholder="Nome do Cliente" className="w-full bg-slate-950 border border-slate-800 p-3 rounded-xl text-xs text-white outline-none" value={formData.clientName} onChange={e => setFormData({...formData, clientName: e.target.value})} />
          <select className="w-full bg-slate-950 border border-slate-800 p-3 rounded-xl text-xs text-slate-300" value={formData.serviceType} onChange={e => setFormData({...formData, serviceType: e.target.value})}>
            {serviceOptions.map(opt => <option key={opt} value={opt}>{opt}</option>)}
          </select>
          {formData.serviceType.includes('Outro') && (
            <input placeholder="Descreva o serviço..." className="w-full bg-slate-950 border border-cyan-500/30 p-3 rounded-xl text-xs text-white italic outline-none" value={formData.customService} onChange={e => setFormData({...formData, customService: e.target.value})} />
          )}
        </div>

        {/* Execução e Cronograma */}
        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-2">
            <label className="text-[10px] font-black text-slate-500 uppercase">Modalidade</label>
            <div className="grid grid-cols-1 gap-1">
              {['hora', 'diaria', 'empreita'].map((m) => (
                <button key={m} onClick={() => setFormData({...formData, executionMode: m as ExecutionMode})} className={`text-[9px] font-black uppercase p-2 rounded-lg border transition-all ${formData.executionMode === m ? 'bg-cyan-600 border-cyan-400 text-white' : 'bg-slate-950 border-slate-800 text-slate-600'}`}>
                  {m === 'diaria' ? 'Diária' : m === 'hora' ? 'Por Hora' : 'Empreita'}
                </button>
              ))}
            </div>
          </div>
          <div className="space-y-2">
            <label className="text-[10px] font-black text-slate-500 uppercase">Prazos</label>
            <div className="space-y-1">
               <div className="relative">
                 <Calendar className="absolute left-2 top-2.5 w-3 h-3 text-slate-600" />
                 <input type="date" className="w-full bg-slate-950 border border-slate-800 p-2 pl-7 rounded-lg text-[10px] text-white" value={formData.startDate} onChange={e => setFormData({...formData, startDate: e.target.value})} />
               </div>
               <div className="relative">
                 <Clock className="absolute left-2 top-2.5 w-3 h-3 text-slate-600" />
                 <input type="date" className="w-full bg-slate-950 border border-slate-800 p-2 pl-7 rounded-lg text-[10px] text-white" value={formData.endDate} onChange={e => setFormData({...formData, endDate: e.target.value})} />
               </div>
            </div>
          </div>
        </div>

        {/* Valores */}
        <div className="grid grid-cols-2 gap-3 pt-2">
            <div className="space-y-1">
              <label className="text-[9px] font-black text-slate-500 uppercase ml-1">Qtd / Horas / Dias</label>
              <input type="number" className="w-full bg-slate-950 border border-slate-800 p-3 rounded-xl font-lcd text-cyan-400 text-lg outline-none" value={formData.quantity || ''} onChange={e => setFormData({...formData, quantity: parseFloat(e.target.value) || 0})} />
            </div>
            <div className="space-y-1">
              <label className="text-[9px] font-black text-slate-500 uppercase ml-1">Valor Unitário (R$)</label>
              <input type="number" className="w-full bg-slate-950 border border-slate-800 p-3 rounded-xl font-lcd text-white text-lg outline-none" value={formData.unitPrice || ''} onChange={e => setFormData({...formData, unitPrice: parseFloat(e.target.value) || 0})} />
            </div>
        </div>

        <button onClick={handleSave} className="w-full bg-cyan-600 hover:bg-cyan-500 p-5 rounded-2xl font-black text-xs uppercase tracking-widest shadow-lg active:scale-95 transition-all">
          Gerar Planilha de Orçamento
        </button>
      </div>

      {/* Visualização da Proposta Ativa */}
      {activeQuote && (
        <div className="animate-in zoom-in-95 duration-300 printable-area">
           <div className="bg-white text-slate-900 p-8 rounded-t-[2rem] shadow-2xl relative overflow-hidden">
              <div className="flex justify-between items-start mb-6 border-b-2 border-slate-100 pb-4">
                 <div>
                    <h3 className="font-black text-xl uppercase leading-none">Proposta de Execução</h3>
                    <p className="text-[9px] font-bold text-slate-400 mt-1 uppercase">SISTEMA MASTERSCAN PRO V2.0</p>
                 </div>
                 <div className="text-right">
                    <p className="text-[9px] font-black text-slate-400 uppercase">Data Emissão</p>
                    <p className="text-xs font-bold">{new Date(activeQuote.id).toLocaleDateString()}</p>
                 </div>
              </div>

              <div className="grid grid-cols-2 gap-8 mb-8">
                 <div>
                    <span className="text-[9px] font-black uppercase text-cyan-600 block mb-1">Executor Responsável</span>
                    <p className="text-sm font-black uppercase">{activeQuote.professionalName}</p>
                    <p className="text-[10px] font-bold text-slate-500">{activeQuote.profession}</p>
                 </div>
                 <div>
                    <span className="text-[9px] font-black uppercase text-slate-400 block mb-1">Cliente / Local</span>
                    <p className="text-sm font-bold uppercase">{activeQuote.clientName}</p>
                 </div>
              </div>

              <div className="bg-slate-50 p-5 rounded-2xl border border-slate-200 mb-8">
                 <div className="flex justify-between items-center mb-4">
                    <span className="text-xs font-black uppercase text-slate-900">{activeQuote.finalService}</span>
                    <span className="bg-cyan-100 text-cyan-700 px-3 py-1 rounded-full text-[9px] font-black uppercase">{activeQuote.executionMode}</span>
                 </div>
                 <div className="grid grid-cols-2 gap-4 text-[10px] border-t pt-4">
                    <div>
                       <span className="text-slate-400 block uppercase font-bold">Início</span>
                       <span className="font-bold">{activeQuote.startDate}</span>
                    </div>
                    <div>
                       <span className="text-slate-400 block uppercase font-bold">Previsão Entrega</span>
                       <span className="font-bold">{activeQuote.endDate || 'A combinar'}</span>
                    </div>
                 </div>
              </div>

              <div className="flex justify-between items-end">
                 <div>
                    <span className="text-[10px] font-black text-slate-400 uppercase block">Total da Mão de Obra</span>
                    <span className="text-3xl font-black text-slate-900">R$ {activeQuote.total.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</span>
                 </div>
                 <CheckCircle className="w-8 h-8 text-green-500 opacity-20" />
              </div>
           </div>
           <div className="bg-slate-800 p-4 rounded-b-[2rem] flex gap-2 no-print">
              <button onClick={() => setShowExportOptions(true)} className="flex-1 flex items-center justify-center gap-2 bg-cyan-700 hover:bg-cyan-600 p-4 rounded-xl text-xs font-black uppercase tracking-widest text-white transition-all">
                <Share2 className="w-4 h-4" /> Exportar Planilha
              </button>
              <button onClick={() => setViewingQuote(null)} className="bg-slate-700 p-4 rounded-xl text-red-400"><Trash2 className="w-5 h-5" /></button>
           </div>
        </div>
      )}

      {/* Histórico */}
      <div className="space-y-3 no-print">
        <h3 className="text-[10px] font-black text-slate-500 uppercase tracking-widest px-2">Últimos Orçamentos</h3>
        <div className="space-y-2">
          {savedQuotes.filter(q => q.id !== viewingQuote).slice(0, 5).map(q => (
            <div key={q.id} className="bg-slate-900/40 p-4 rounded-2xl border border-slate-800 flex justify-between items-center cursor-pointer hover:bg-slate-800 transition-colors" onClick={() => setViewingQuote(q.id)}>
              <div className="flex items-center gap-3">
                 <div className="p-2 bg-slate-950 rounded-lg text-cyan-500"><HardHat className="w-4 h-4" /></div>
                 <div>
                    <h4 className="text-xs font-bold text-slate-200 uppercase">{q.clientName}</h4>
                    <p className="text-[9px] text-slate-500 font-black mt-0.5 uppercase tracking-tighter">{q.professionalName} • {q.finalService}</p>
                 </div>
              </div>
              <p className="text-xs font-lcd text-cyan-400">R$ {q.total.toLocaleString('pt-BR')}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default QuotesTab;
