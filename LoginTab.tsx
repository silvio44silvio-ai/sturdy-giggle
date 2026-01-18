
import React, { useState, useEffect, useRef } from 'react';
import { Phone, ArrowRight, Shield, CheckCircle2, Lock, Smartphone, AlertCircle } from 'lucide-react';
import { Language } from '../App';

interface LoginProps {
  onLoginSuccess: (isMaster: boolean) => void;
  language: Language;
}

const LOGIN_TRANS = {
  pt: {
    welcome: "Acesso Profissional",
    sub: "Entre com seu celular para liberar o ecossistema MasterScan.",
    phoneLabel: "Número de Celular",
    sendCode: "Enviar Código via SMS",
    otpTitle: "Verificação de Segurança",
    otpSub: "Insira o código enviado para o número",
    verify: "Verificar Acesso",
    resend: "Reenviar código em",
    invalid: "Código Inválido. Tente novamente.",
    hint: "DICA: Utilize o código 2025 para acesso direto.",
    terms: "Ao entrar, você concorda com nossos termos de soberania de dados local."
  },
  en: {
    welcome: "Professional Access",
    sub: "Enter your phone to unlock the MasterScan ecosystem.",
    phoneLabel: "Phone Number",
    sendCode: "Send SMS Code",
    otpTitle: "Security Verification",
    otpSub: "Enter the code sent to",
    verify: "Verify Access",
    resend: "Resend code in",
    invalid: "Invalid Code. Try again.",
    hint: "HINT: Use code 2025 for direct access.",
    terms: "By entering, you agree to our local data sovereignty terms."
  }
};

const LoginTab: React.FC<LoginProps> = ({ onLoginSuccess, language }) => {
  const t = LOGIN_TRANS[language] || LOGIN_TRANS.pt;
  const [step, setStep] = useState<'phone' | 'otp'>('phone');
  const [phone, setPhone] = useState('');
  const [otp, setOtp] = useState(['', '', '', '']);
  const [error, setError] = useState(false);
  const [loading, setLoading] = useState(false);
  const [timer, setTimer] = useState(30);
  const otpRefs = useRef<(HTMLInputElement | null)[]>([]);

  useEffect(() => {
    if (step === 'otp' && timer > 0) {
      const interval = setInterval(() => setTimer(prev => prev - 1), 1000);
      return () => clearInterval(interval);
    }
  }, [step, timer]);

  const handlePhoneSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (phone.length < 10) return;
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      setStep('otp');
    }, 1200);
  };

  const handleOtpChange = (index: number, value: string) => {
    if (isNaN(Number(value))) return;
    const newOtp = [...otp];
    newOtp[index] = value.slice(-1);
    setOtp(newOtp);
    setError(false);

    if (value && index < 3) {
      otpRefs.current[index + 1]?.focus();
    }
  };

  const handleKeyDown = (index: number, e: React.KeyboardEvent) => {
    if (e.key === 'Backspace' && !otp[index] && index > 0) {
      otpRefs.current[index - 1]?.focus();
    }
  };

  const verifyOtp = () => {
    const code = otp.join('');
    setLoading(true);
    
    setTimeout(() => {
      if (code === '2025') {
        onLoginSuccess(true);
      } else if (code === '1234') {
        onLoginSuccess(false);
      } else {
        setLoading(false);
        setError(true);
        setOtp(['', '', '', '']);
        otpRefs.current[0]?.focus();
      }
    }, 1500);
  };

  useEffect(() => {
    if (otp.every(digit => digit !== '')) {
      verifyOtp();
    }
  }, [otp]);

  return (
    <div className="h-screen bg-slate-950 flex flex-col items-center justify-center p-8 relative overflow-hidden">
      <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] bg-cyan-600/10 blur-[120px] rounded-full pointer-events-none" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] bg-blue-600/10 blur-[120px] rounded-full pointer-events-none" />
      
      <div className="w-full max-w-md space-y-8 z-10">
        <div className="text-center space-y-4">
          <div className="inline-flex p-5 bg-slate-900 rounded-[2.5rem] border-2 border-cyan-500/30 shadow-2xl shadow-cyan-900/20 mb-2">
            <Shield className="w-10 h-10 text-cyan-500" />
          </div>
          <div className="space-y-1">
             <h1 className="text-3xl font-black text-white uppercase tracking-tighter">
               MasterScan <span className="text-cyan-500">PRO</span>
             </h1>
             <p className="text-[10px] font-black text-slate-500 uppercase tracking-[0.3em]">{t.welcome}</p>
          </div>
        </div>

        <div className="bg-slate-900/50 backdrop-blur-xl p-8 rounded-[3rem] border border-slate-800 shadow-2xl space-y-8">
          {step === 'phone' ? (
            <form onSubmit={handlePhoneSubmit} className="space-y-6">
              <div className="space-y-2 text-center">
                 <p className="text-[11px] font-bold text-slate-400 leading-relaxed uppercase">{t.sub}</p>
              </div>
              <div className="relative">
                 <Phone className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-600" />
                 <input 
                   type="tel" 
                   placeholder="(00) 00000-0000"
                   className="w-full bg-slate-950 border border-slate-800 p-4 pl-12 rounded-2xl text-white font-lcd text-lg outline-none focus:border-cyan-500 transition-all placeholder:text-slate-800"
                   value={phone}
                   onChange={e => setPhone(e.target.value)}
                   required
                 />
              </div>
              <button 
                type="submit" 
                disabled={loading || phone.length < 10}
                className="w-full bg-cyan-600 hover:bg-cyan-500 disabled:bg-slate-800 disabled:text-slate-600 p-5 rounded-2xl font-black text-xs uppercase tracking-widest flex items-center justify-center gap-3 transition-all active:scale-95 shadow-lg shadow-cyan-900/20"
              >
                {loading ? <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : <><Smartphone className="w-4 h-4"/> {t.sendCode}</>}
              </button>
            </form>
          ) : (
            <div className="space-y-8 animate-in fade-in slide-in-from-right duration-500">
               <div className="text-center space-y-2">
                  <h3 className="text-sm font-black text-white uppercase tracking-widest">{t.otpTitle}</h3>
                  <p className="text-[9px] font-bold text-slate-500 uppercase">{t.otpSub} <span className="text-cyan-500">{phone}</span></p>
               </div>
               <div className="flex justify-center gap-4">
                  {otp.map((digit, idx) => (
                    <input 
                      key={idx}
                      ref={el => otpRefs.current[idx] = el}
                      type="text"
                      maxLength={1}
                      value={digit}
                      onChange={e => handleOtpChange(idx, e.target.value)}
                      onKeyDown={e => handleKeyDown(idx, e)}
                      className={`w-14 h-18 bg-slate-950 border-2 rounded-2xl text-center font-lcd text-3xl transition-all outline-none ${error ? 'border-red-500 text-red-500 animate-shake' : digit ? 'border-cyan-500 text-white' : 'border-slate-800 text-slate-700'}`}
                    />
                  ))}
               </div>
               {error && (
                 <div className="flex items-center justify-center gap-2 text-red-500 animate-in fade-in zoom-in">
                    <AlertCircle className="w-3 h-3" />
                    <span className="text-[8px] font-black uppercase tracking-widest">{t.invalid}</span>
                 </div>
               )}
               <div className="space-y-4">
                 <button 
                   onClick={verifyOtp}
                   disabled={loading || otp.some(d => d === '')}
                   className="w-full bg-cyan-600 hover:bg-cyan-500 disabled:bg-slate-800 disabled:text-slate-600 p-5 rounded-2xl font-black text-xs uppercase tracking-widest flex items-center justify-center gap-3 transition-all active:scale-95"
                 >
                   {loading ? <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : <><CheckCircle2 className="w-4 h-4"/> {t.verify}</>}
                 </button>
                 <div className="text-center">
                    <button disabled={timer > 0} className="text-[9px] font-black uppercase tracking-widest text-slate-500 disabled:opacity-50">
                      {timer > 0 ? `${t.resend} ${timer}s` : 'Enviar novo código'}
                    </button>
                 </div>
               </div>
               <div className="p-4 bg-cyan-500/5 border border-cyan-500/10 rounded-2xl">
                  <p className="text-[8px] font-black text-cyan-500 uppercase text-center leading-relaxed tracking-widest">
                    {t.hint}
                  </p>
               </div>
            </div>
          )}
        </div>
        <p className="text-[8px] text-slate-600 font-bold text-center uppercase leading-relaxed max-w-[280px] mx-auto opacity-40">
           {t.terms}
        </p>
      </div>
    </div>
  );
};

export default LoginTab;
