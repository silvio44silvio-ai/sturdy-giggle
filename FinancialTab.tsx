
import React, { useState, useMemo } from 'react';
import { 
  BarChart3, TrendingUp, DollarSign, PieChart, Info, ArrowUpCircle, 
  ArrowDownCircle, Plus, Calculator, FileSpreadsheet, ShieldCheck, 
  ChevronRight, AlertCircle, Percent, Target, Receipt, Briefcase
} from 'lucide-react';
import { Language } from '../App';

type FinancialMode = 'bdi' | 'dre' | 'dfc';

const FIN_TRANS = {
  pt: { 
    bdi: "Cálculo BDI", 
    dre: "DRE Obra", 
    dfc: "Fluxo Caixa", 
    title: "Controladoria PRO", 
    revenue: "Receita", 
    costs: "Custos", 
    profit: "Lucro", 
    expenses: "Despesas",
    sellPrice: "Preço de Venda Sugerido",
    directCost: "Custo Direto (Mat + MO)",
    contribution: "Margem de Contribuição",
    breakeven: "Ponto de Equilíbrio"
  },
  en: { 
    bdi: "BDI Calc", 
    dre: "P&L Report", 
    dfc: "Cash Flow", 
    title: "Controller PRO", 
    revenue: "Revenue", 
    costs: "Costs", 
    profit: "Profit", 
    expenses: "Expenses",
    sellPrice: "Suggested Sell Price",
    directCost: "Direct Cost (Mat + Lab)",
    contribution: "Contribution Margin",
    breakeven: "Break-even Point"
  }
};

interface FinancialProps { language: Language }

const FinancialTab: React.FC<FinancialProps> = ({ language }) => {
  const t = useMemo(() => FIN_TRANS[language] || FIN_TRANS.pt, [language]);
  const [mode, setMode] = useState<FinancialMode>('bdi');

  // BDI State
  const [bdiInputs, setBdiInputs] = useState({
    ac: 5, cf: 1.5, s: 1.0, g: 0.5, mi: 2.0, l: 10, t: 13.15,
    directCost: 100000 // Novo campo para cálculo de preço final
  });

  // BDI Calculation: BDI = [((1 + AC + S + G + CF) * (1 + L)) / (1 - T)] - 1
  const bdiResult = useMemo(() => {
    const { ac, cf, s, g, mi, l, t } = bdiInputs;
    const acDecimal = (ac + mi) / 100;
    const sDecimal = s / 100;
    const gDecimal = g / 100;
    const cfDecimal = cf / 100;
    const lDecimal = l / 100;
    const tDecimal = t / 100;

    const numerator = (1 + acDecimal + sDecimal + gDecimal + cfDecimal) * (1 + lDecimal);
    const denominator = 1 - tDecimal;
    return (numerator / denominator) - 1;
  }, [bdiInputs]);

  const sellPrice = bdiInputs.directCost * (1 + bdiResult);

  // DFC State
  const [transactions] = useState([
    { id: 1, desc: 'Aporte Investidor', val: 50000, type: 'in', date: '12/10' },
    { id: 2, desc: 'Compra de Cimento', val: 12400, type: 'out', date: '14/10' },
    { id: 3, desc: 'Folha de Pagamento', val: 8500, type: 'out', date: '15/10' },
  ]);

  return (
    <div className="p-4 space-y-4 h-full flex flex-col bg-slate-950 overflow-y-auto custom-scrollbar pb-24">
      <div className="flex items-center justify-between mb-2">
         <div className="flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-cyan-500" />
            <h2 className="text-sm font-black text-white uppercase tracking-widest">{t.title}</h2>
         </div>
         <span className="text-[9px] font-black text-slate-500 uppercase bg-slate-900 px-3 py-1 rounded-full border border-slate-800">Engenharia Financeira</span>
      </div>

      <div className="grid grid-cols-3 gap-2 p-1 bg-slate-900/50 rounded-2xl border border-slate-800">
        {[
          { id: 'bdi', label: t.bdi, icon: <Percent className="w-4 h-4"/> },
          { id: 'dre', label: t.dre, icon: <FileSpreadsheet className="w-4 h-4"/> },
          { id: 'dfc', label: t.dfc, icon: <TrendingUp className="w-4 h-4"/> }
        ].map(m => (
          <button 
            key={m.id}
            onClick={() => setMode(m.id as FinancialMode)}
            className={`flex flex-col items-center py-3 rounded-xl transition-all border ${mode === m.id ? 'bg-cyan-600 border-cyan-400 text-white shadow-lg' : 'bg-transparent border-transparent text-slate-500'}`}
          >
            {m.icon}
            <span className="text-[9px] font-black mt-1 uppercase">{m.label}</span>
          </button>
        ))}
      </div>

      {mode === 'bdi' && (
        <div className="space-y-4 animate-in slide-in-from-bottom duration-300">
          <div className="bg-slate-900 p-6 rounded-[2.5rem] border border-slate-800 space-y-4">
             <div className="flex justify-between items-center mb-2">
                <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Multiplicador BDI</span>
                <span className="text-[10px] font-black text-cyan-400">{(bdiResult * 100).toFixed(2)}%</span>
             </div>
             
             <div className="bg-slate-950 p-4 rounded-2xl border border-slate-800">
                <label className="text-[9px] font-black text-slate-500 uppercase block mb-2">{t.directCost}</label>
                <div className="flex items-center gap-2">
                   <span className="text-slate-500 font-lcd text-sm">R$</span>
                   <input 
                      type="number" 
                      value={bdiInputs.directCost} 
                      onChange={e => setBdiInputs({...bdiInputs, directCost: parseFloat(e.target.value) || 0})}
                      className="bg-transparent border-none outline-none text-2xl font-lcd text-white w-full"
                   />
                </div>
             </div>

             <div className="text-center py-4 border-y border-slate-800/50">
                <p className="text-[10px] text-slate-500 font-black uppercase mb-1">{t.sellPrice}</p>
                <span className="text-4xl font-lcd font-bold text-cyan-400">R$ {sellPrice.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</span>
             </div>

             <div className="grid grid-cols-2 gap-4 pt-2">
                <BDIInput label="Adm Central (%)" val={bdiInputs.ac} onChange={v => setBdiInputs({...bdiInputs, ac: v})} />
                <BDIInput label="Tributos (%)" val={bdiInputs.t} onChange={v => setBdiInputs({...bdiInputs, t: v})} />
                <BDIInput label="Lucro (%)" val={bdiInputs.l} onChange={v => setBdiInputs({...bdiInputs, l: v})} />
                <BDIInput label="Incerteza (%)" val={bdiInputs.mi} onChange={v => setBdiInputs({...bdiInputs, mi: v})} />
             </div>
          </div>
        </div>
      )}

      {mode === 'dre' && (
        <div className="space-y-4 animate-in fade-in duration-500">
           {/* Resumo de Indicadores Estratégicos */}
           <div className="grid grid-cols-2 gap-3">
              <div className="bg-slate-900 p-4 rounded-2xl border border-slate-800">
                 <span className="text-[8px] font-black text-slate-500 block uppercase mb-1">Ponto de Equilíbrio</span>
                 <span className="text-xs font-lcd text-white">R$ 180.000,00</span>
              </div>
              <div className="bg-slate-900 p-4 rounded-2xl border border-slate-800">
                 <span className="text-[8px] font-black text-slate-500 block uppercase mb-1">M. Contribuição</span>
                 <span className="text-xs font-lcd text-cyan-400">38%</span>
              </div>
           </div>

           <div className="bg-slate-900 p-6 rounded-[2.5rem] border border-slate-800 space-y-6">
              <div className="flex justify-between items-center">
                 <h3 className="text-xs font-black text-white uppercase tracking-widest">Performance Financeira</h3>
                 <span className="text-[9px] text-green-500 font-black">SITUAÇÃO: POSITIVA</span>
              </div>
              
              <div className="space-y-3">
                 <DRERow label="Receita Bruta" val="R$ 450.000" type="neutral" />
                 <DRERow label="(-) Custos Variáveis (Mat+MO)" val="R$ 280.000" type="out" />
                 <div className="bg-slate-950 p-3 rounded-xl border border-slate-800 flex justify-between">
                    <span className="text-[9px] font-black text-cyan-500 uppercase">{t.contribution}</span>
                    <span className="text-xs font-lcd text-cyan-400">R$ 170.000</span>
                 </div>
                 <DRERow label="(-) Despesas Fixas (Adm)" val="R$ 45.000" type="out" />
                 <div className="h-px bg-slate-800" />
                 <div className="bg-green-500/10 p-4 rounded-2xl border border-green-500/30 flex justify-between items-center">
                    <span className="text-xs font-black text-green-400 uppercase">Resultado Líquido</span>
                    <span className="text-xl font-lcd font-bold text-green-400">R$ 125.000</span>
                 </div>
              </div>
           </div>

           <div className="bg-slate-900/40 p-4 rounded-2xl border border-slate-800 flex items-center gap-4">
              <Target className="w-8 h-8 text-cyan-500 opacity-30" />
              <div>
                 <p className="text-[10px] font-black text-white uppercase">Alerta de Margem</p>
                 <p className="text-[9px] text-slate-500 font-bold uppercase">Sua margem está 5% acima da média do setor (SINDUSCON).</p>
              </div>
           </div>
        </div>
      )}

      {mode === 'dfc' && (
        <div className="space-y-4 animate-in slide-in-from-right duration-300">
           <div className="flex gap-3">
              <div className="flex-1 bg-slate-900 p-4 rounded-2xl border border-slate-800">
                 <span className="text-[9px] font-black text-slate-500 block uppercase">Entradas</span>
                 <span className="text-lg font-lcd text-green-400">R$ 50k</span>
              </div>
              <div className="flex-1 bg-slate-900 p-4 rounded-2xl border border-slate-800">
                 <span className="text-[9px] font-black text-slate-500 block uppercase">Saídas</span>
                 <span className="text-lg font-lcd text-red-400">R$ 20.9k</span>
              </div>
           </div>

           <div className="bg-slate-900 p-2 rounded-3xl border border-slate-800">
              <div className="p-4 border-b border-slate-800">
                 <span className="text-[9px] font-black text-slate-500 uppercase">Histórico de Fluxo</span>
              </div>
              {transactions.map(t => (
                <div key={t.id} className="flex items-center justify-between p-4 border-b border-slate-800 last:border-0">
                   <div className="flex items-center gap-3">
                      <div className={`p-2 rounded-xl ${t.type === 'in' ? 'bg-green-500/10 text-green-500' : 'bg-red-500/10 text-red-500'}`}>
                         {t.type === 'in' ? <ArrowUpCircle className="w-4 h-4"/> : <ArrowDownCircle className="w-4 h-4"/>}
                      </div>
                      <div>
                         <p className="text-xs font-bold text-white uppercase">{t.desc}</p>
                         <p className="text-[9px] font-black text-slate-500 uppercase">{t.date}</p>
                      </div>
                   </div>
                   <span className={`text-sm font-lcd font-bold ${t.type === 'in' ? 'text-green-400' : 'text-slate-300'}`}>
                      {t.type === 'in' ? '+' : '-'} R$ {t.val.toLocaleString('pt-BR')}
                   </span>
                </div>
              ))}
           </div>
           
           <button className="w-full bg-slate-900 border border-slate-800 p-4 rounded-2xl flex items-center justify-center gap-2 text-[10px] font-black text-slate-400 uppercase tracking-widest active:scale-95 transition-all">
              <Plus className="w-4 h-4" /> Lançar Movimentação
           </button>
        </div>
      )}
    </div>
  );
};

const BDIInput = ({ label, val, onChange }: { label: string, val: number, onChange: (v: number) => void }) => (
  <div className="space-y-1">
    <label className="text-[9px] font-black text-slate-500 uppercase">{label}</label>
    <input 
      type="number" 
      value={val} 
      onChange={e => onChange(parseFloat(e.target.value) || 0)}
      className="w-full bg-slate-950 border border-slate-800 p-2.5 rounded-xl text-xs font-bold text-white outline-none focus:border-cyan-500"
    />
  </div>
);

const DRERow = ({ label, val, type, bold }: { label: string, val: string, type: 'in' | 'out' | 'neutral', bold?: boolean }) => (
  <div className="flex justify-between items-center">
    <span className={`text-[10px] font-black uppercase ${bold ? 'text-white' : 'text-slate-500'}`}>{label}</span>
    <span className={`text-xs font-lcd font-bold ${type === 'in' ? 'text-green-400' : type === 'out' ? 'text-red-400' : 'text-slate-300'}`}>{val}</span>
  </div>
);

export default FinancialTab;
