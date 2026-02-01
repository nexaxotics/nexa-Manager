
import Link from "next/link";
import { ArrowRight, ShieldAlert, Sparkles, Binary } from "lucide-react";

export default function Home() {
  return (
    <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center p-6 relative overflow-hidden font-sans">
      {/* Dynamic Background Noise/Gradient */}
      <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/carbon-fibre.png')] opacity-10 pointer-events-none" />
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-blue-600/10 rounded-full blur-[160px] pointer-events-none" />

      <div className="max-w-xl w-full text-center relative z-10 z-10 animate-in fade-in zoom-in duration-700">
        <div className="mb-12 flex flex-col items-center">
          <div className="w-20 h-20 bg-slate-900 rounded-[2rem] flex items-center justify-center border border-white/10 shadow-2xl mb-8 relative group cursor-default">
            <div className="absolute inset-0 bg-blue-500/20 rounded-[2rem] blur-xl opacity-0 group-hover:opacity-100 transition-opacity" />
            <Binary className="w-10 h-10 text-blue-500 relative z-10" />
          </div>
          <h1 className="text-6xl font-black text-white tracking-tighter mb-4">
            NEXA <span className="text-blue-600">OS</span>
          </h1>
          <p className="text-slate-400 font-bold uppercase tracking-[0.4em] text-xs">
            Proprietary Agency Command Suite
          </p>
        </div>

        <div className="grid grid-cols-1 gap-6">
          <Link
            href="/admin/login"
            className="group relative flex items-center justify-center w-full py-5 px-8 bg-white text-slate-950 rounded-3xl font-black text-lg overflow-hidden transition-all hover:scale-[1.02] active:scale-[0.98] shadow-2xl shadow-blue-500/10"
          >
            <div className="absolute inset-0 bg-gradient-to-r from-blue-50 to-white opacity-0 group-hover:opacity-100 transition-opacity" />
            <span className="relative z-10 flex items-center">
              Enter Secure Portal
              <ArrowRight className="ml-3 w-6 h-6 group-hover:translate-x-2 transition-transform duration-300" />
            </span>
          </Link>

          <div className="p-6 rounded-3xl border border-white/5 bg-white/5 backdrop-blur-sm flex items-center justify-center space-x-4">
            <ShieldAlert className="w-5 h-5 text-amber-500" />
            <span className="text-slate-400 text-xs font-bold uppercase tracking-widest">
              Authorized Access Only • Encrypted Session
            </span>
          </div>
        </div>

        <footer className="mt-20">
          <div className="flex justify-center space-x-8 text-white/20">
            <div className="flex items-center space-x-2">
              <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.8)]" />
              <span className="text-[10px] font-black uppercase tracking-widest">Network Secure</span>
            </div>
            <div className="flex items-center space-x-2">
              <div className="w-1.5 h-1.5 rounded-full bg-blue-500 shadow-[0_0_8px_rgba(59,130,246,0.8)]" />
              <span className="text-[10px] font-black uppercase tracking-widest">Core v1.0.4</span>
            </div>
          </div>
        </footer>
      </div>
    </div>
  );
}
