
import React from 'react';
import { Sparkles, CheckCircle2, ShieldCheck, Zap, HardHat, FileText, MessageSquare, Radar, ChevronRight, Lock } from 'lucide-react';
import { Language } from '../App';

interface PaywallProps {
  onUpgrade: () => void;
  language: Language;
}

const PAY_TRANS = {
  pt: {
    title: "MasterScan PRO",
    subtitle: "Acesso Ilimitado à Engenharia Digital",
    benefits: [
      "Scanner de Alta Precisão (Metais, H2O, Elétrica)",
      "Cálculos de BDI e Orçamentos Ilimitados",
      "MasterScan AI: Chat de Engenharia sem limites",
      "Marketplace de Obras e Talentos",
      "BIM View e Cronogramas Avançados",
      "Soberania total de dados local"
    ],
    plans: [
      { id: 'monthly', name: 'Plano Mensal', price: 'R$ 24,90', sub: '/mês', popular: false },
      { id: 'annual', name: 'Plano Anual', price: 'R$ 189,90', sub: '/ano', popular: true, desc: 'Economia de 40%' },
      { id: 'lifetime', name: 'Vitalício Master', price: 'R$ 399,00', sub: 'pagamento único', popular: false }
    ],
    cta: "Desbloquear Agora",
    footer: "Um erro em obra custa mais que uma assinatura. Seja profissional."
  },
  en: {
    title: "MasterScan PRO",
    subtitle: "Unlimited Access to Digital Engineering",
    benefits: [
      "High Precision Scanner (Metals, H2O, Electric)",
      "Unlimited BDI & Quotes Calculator",
      "MasterScan AI: Engineering Chat with no limits",
      "Marketplace for Jobs & Talents",
      "BIM View & Advanced Schedules",
      "Total local data sovereignty"
    ],
    plans: [
      { id: 'monthly', name: 'Monthly Plan', price: '$ 6.99', sub: '/month', popular: false },
      { id: 'annual', name: 'Annual Plan', price: '$ 49.99', sub: '/year', popular: true, desc: '40% Savings' },
      { id: 'lifetime', name: 'Master Lifetime', price: '$ 99.00', sub: 'one-time payment', popular: false }
    ],
    cta: "Unlock Now",
    footer: "One mistake at work costs more than a subscription. Be a pro."
  }
};

const PaywallTab: React.FC<PaywallProps> = ({ onUpgrade, language }) => {
  const t = PAY_TRANS[language] || PAY_TRANS.pt;

  return (
    <div className="h-full bg-slate-950 overflow-y-auto custom-scrollbar p-6 space-y-8 animate-in fade-in duration-500 pb-32">
      <div className="text-center space-y-3">
        <div className="inline-flex p-4 bg-cyan-600 rounded-[2rem] shadow-xl shadow-cyan-900/40 border-2 border-white/20">
          <Sparkles className="w-10 h-10 text-white" />
        </div>
        <h2 className="text-3xl font-black text-white uppercase tracking-tighter">{t.title}</h2>
        <p className="text-[10px] font-black text-cyan-500 uppercase tracking-[0.3em]">{t.subtitle}</p>
      </div>

      <div className="bg-slate-900 border border-slate-800 p-6 rounded-[2.5rem] space-y-5">
        <h3 className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Vantagens Exclusivas</h3>
        <div className="space-y-4">
          {t.benefits.map((benefit, idx) => (
            <div key={idx} className="flex items-start gap-3">
              <CheckCircle2 className="w-4 h-4 text-cyan-500 shrink-0 mt-0.5" />
              <p className="text-[11px] font-bold text-slate-300 uppercase leading-tight">{benefit}</p>
            </div>
          ))}
        </div>
      </div>

      <div className="space-y-4">
        {t.plans.map(plan => (
          <button 
            key={plan.id}
            onClick={onUpgrade}
            className={`w-full p-6 rounded-[2rem] border-2 transition-all active:scale-95 text-left relative overflow-hidden group ${plan.popular ? 'bg-slate-900 border-cyan-500' : 'bg-slate-900 border-slate-800'}`}
          >
            {plan.popular && (
              <div className="absolute top-0 right-0 p-2 bg-cyan-500 text-white text-[8px] font-black uppercase rounded-bl-xl">
                Mais Popular
              </div>
            )}
            <div className="flex justify-between items-center">
              <div>
                <p className={`text-xs font-black uppercase ${plan.popular ? 'text-cyan-500' : 'text-slate-500'}`}>{plan.name}</p>
                <div className="flex items-baseline gap-1 mt-1">
                  <span className="text-2xl font-lcd font-bold text-white">{plan.price}</span>
                  <span className="text-[9px] font-bold text-slate-500 uppercase">{plan.sub}</span>
                </div>
                {plan.desc && <p className="text-[9px] font-black text-emerald-500 uppercase mt-1">{plan.desc}</p>}
              </div>
              <ChevronRight className={`w-6 h-6 ${plan.popular ? 'text-cyan-500' : 'text-slate-800'}`} />
            </div>
          </button>
        ))}
      </div>

      <div className="space-y-6">
        <button 
          onClick={onUpgrade}
          className="w-full bg-cyan-600 hover:bg-cyan-500 p-6 rounded-[2rem] text-white font-black text-xs uppercase tracking-widest shadow-2xl shadow-cyan-900/40 transition-all flex items-center justify-center gap-3"
        >
          <Lock className="w-5 h-5" /> {t.cta}
        </button>
        <p className="text-[9px] font-bold text-slate-600 text-center uppercase italic px-4">
          "{t.footer}"
        </p>
      </div>

      <div className="grid grid-cols-2 gap-3 pt-4 border-t border-slate-900">
         <div className="flex items-center gap-3 opacity-40">
            <ShieldCheck className="w-5 h-5 text-slate-400" />
            <span className="text-[8px] font-black text-slate-500 uppercase">Seguro & Criptografado</span>
         </div>
         <div className="flex items-center gap-3 opacity-40">
            <Zap className="w-5 h-5 text-slate-400" />
            <span className="text-[8px] font-black text-slate-500 uppercase">Ativação Instantânea</span>
         </div>
      </div>
    </div>
  );
};

export default PaywallTab;
