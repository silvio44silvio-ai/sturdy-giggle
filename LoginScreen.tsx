
import React, { useState, useEffect } from 'react';
import { ShieldCheck, Loader2, Lock, Delete, AlertTriangle } from 'lucide-react';
import { BrandLogo } from './BrandLogo';

interface LoginScreenProps {
  onLoginSuccess: (phone: string) => void;
}

export const LoginScreen: React.FC<LoginScreenProps> = ({ onLoginSuccess }) => {
  const [pin, setPin] = useState<string>('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(false);
  const [step, setStep] = useState<'PIN' | 'SYNC'>('PIN');

  // CHAVE DE ACESSO TÁTICO
  const MASTER_PIN = '2025'; 

  const handleKeyPress = (num: string) => {
    if (pin.length < 4) {
      const newPin = pin + num;
      setPin(newPin);
      setError(false);
      
      if (newPin.length === 4) {
        validatePin(newPin);
      }
    }
  };

  const handleDelete = () => {
    setPin(pin.slice(0, -1));
    setError(false);
  };

  const validatePin = (inputPin: string) => {
    setLoading(true);
    setTimeout(() => {
      if (inputPin === MASTER_PIN) {
        setStep('SYNC');
        setTimeout(() => {
          onLoginSuccess('ELITE_OPERATIVE');
        }, 1200);
      } else {
        setLoading(false);
        setError(true);
        setPin('');
        if (navigator.vibrate) navigator.vibrate(200);
      }
    }, 600);
  };

  return (
    <div className="fixed inset-0 z-[1000] bg-slate-950 flex flex-col items-center justify-center p-6 overflow-hidden">
      <div className="absolute inset-0 opacity-5 pointer-events-none">
        <div className="absolute inset-0" style={{ backgroundImage: 'radial-gradient(circle at 2px 2px, #22d3ee 1px, transparent 0)', backgroundSize: '30px 30px' }} />
      </div>

      <div className="relative w-full max-w-sm flex flex-col items-center">
        <div className="mb-12">
          <BrandLogo size="lg" />
        </div>

        {step === 'PIN' && (
          <div className="w-full space-y-8 animate-in slide-in-from-bottom-8 duration-500">
            <div className="text-center space-y-2">
              <h2 className="text-sm font-black italic logo-font text-white uppercase tracking-widest flex items-center justify-center gap-2">
                {error ? <AlertTriangle size={16} className="text-red-500 animate-pulse" /> : <Lock size={16} className="text-cyan-400" />}
                {error ? 'ACESSO NEGADO' : 'SISTEMA BLOQUEADO'}
              </h2>
              <p className="text-[9px] font-bold text-slate-500 uppercase tracking-[0.2em]">Insira o PIN de Operativo (2025)</p>
            </div>

            <div className="flex justify-center gap-4 mb-10">
              {[0, 1, 2, 3].map((idx) => (
                <div 
                  key={idx}
                  className={`
                    w-4 h-4 rounded-full border-2 transition-all duration-300
                    ${pin.length > idx ? 'bg-cyan-400 border-cyan-400 scale-125 shadow-[0_0_15px_rgba(34,211,238,0.8)]' : 'border-white/10 bg-transparent'}
                    ${error ? 'border-red-500 bg-red-500/20' : ''}
                  `}
                />
              ))}
            </div>

            <div className="grid grid-cols-3 gap-4 max-w-[280px] mx-auto">
              {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((num) => (
                <button
                  key={num}
                  disabled={loading}
                  onClick={() => handleKeyPress(num.toString())}
                  className="w-16 h-16 rounded-2xl bg-white/5 border border-white/10 text-xl font-black text-white hover:bg-cyan-500/20 hover:border-cyan-400 transition-all active:scale-90 flex items-center justify-center"
                >
                  {num}
                </button>
              ))}
              <div />
              <button
                disabled={loading}
                onClick={() => handleKeyPress('0')}
                className="w-16 h-16 rounded-2xl bg-white/5 border border-white/10 text-xl font-black text-white hover:bg-cyan-500/20 hover:border-cyan-400 transition-all active:scale-90 flex items-center justify-center"
              >
                0
              </button>
              <button
                disabled={loading || pin.length === 0}
                onClick={handleDelete}
                className="w-16 h-16 rounded-2xl bg-red-500/5 border border-red-500/20 text-red-500 hover:bg-red-500/20 transition-all active:scale-90 flex items-center justify-center"
              >
                <Delete size={20} />
              </button>
            </div>

            {loading && (
              <div className="flex flex-col items-center gap-3 mt-4 animate-pulse">
                <Loader2 size={24} className="text-cyan-400 animate-spin" />
                <span className="text-[8px] font-black text-cyan-400 uppercase tracking-widest">Autenticando...</span>
              </div>
            )}
          </div>
        )}

        {step === 'SYNC' && (
          <div className="space-y-8 animate-in zoom-in-110 duration-700 text-center">
            <div className="w-24 h-24 bg-emerald-500 rounded-full flex items-center justify-center mx-auto shadow-2xl shadow-emerald-500/40 relative">
               <div className="absolute inset-0 bg-emerald-500 rounded-full animate-ping opacity-20" />
               <ShieldCheck size={48} className="text-white" strokeWidth={4} />
            </div>
            <div className="space-y-2">
              <h2 className="text-xl font-black italic logo-font text-emerald-400 uppercase tracking-tighter">BEM-VINDO, COMANDANTE</h2>
              <p className="text-[10px] font-bold text-white/40 uppercase tracking-widest animate-pulse">Iniciando protocolo de navegação...</p>
            </div>
          </div>
        )}

        <div className="mt-16 text-[8px] font-black text-white/10 uppercase tracking-[0.4em]">
          Protocolo BussulVa'a Elite v2.1
        </div>
      </div>
    </div>
  );
};
