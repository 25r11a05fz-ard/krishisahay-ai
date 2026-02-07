import React, { useState } from 'react';
import { 
  Leaf, 
  ArrowRight, 
  Zap, 
  TrendingUp, 
  X, 
  PlayCircle, 
  Globe, 
  Shield, 
  Microscope, 
  BarChart3,
  Award,
  ChevronRight,
  Camera,
  Layers,
  Heart
} from 'lucide-react';

interface LandingPageProps {
  onEnter: () => void;
}

export const LandingPage: React.FC<LandingPageProps> = ({ onEnter }) => {
  const [showDemo, setShowDemo] = useState(false);

  return (
    <div className="min-h-screen bg-[#FDFDFD] font-sans overflow-x-hidden selection:bg-emerald-100 selection:text-emerald-900">
      {/* Decorative Background Elements */}
      <div className="absolute top-0 left-0 w-full h-[800px] bg-gradient-to-b from-emerald-50/50 to-transparent -z-10" />
      <div className="absolute top-[-10%] right-[-5%] w-[500px] h-[500px] bg-emerald-100/30 rounded-full blur-[120px] -z-10" />
      <div className="absolute top-[20%] left-[-10%] w-[400px] h-[400px] bg-blue-100/20 rounded-full blur-[100px] -z-10" />

      {/* Navigation */}
      <nav className="relative z-50 max-w-7xl mx-auto px-6 h-24 flex items-center justify-between" role="navigation">
        <div className="flex items-center gap-3">
          <div className="bg-emerald-600 p-2.5 rounded-2xl shadow-xl shadow-emerald-200/50 rotate-3 hover:rotate-0 transition-transform cursor-pointer">
            <Leaf className="text-white" size={24} />
          </div>
          <span className="font-black text-2xl text-slate-900 tracking-tighter">KrishiSahay AI</span>
        </div>
        <div className="hidden md:flex items-center gap-8 mr-8">
          {['Solutions', 'Knowledge Hub', 'Impact', 'Pricing'].map((item) => (
            <a key={item} href="#" className="text-[11px] font-black uppercase tracking-[0.2em] text-slate-400 hover:text-emerald-600 transition-colors">{item}</a>
          ))}
        </div>
        <button 
          onClick={onEnter}
          className="px-6 py-2.5 bg-white border border-slate-200 rounded-xl text-[11px] font-black uppercase tracking-widest text-slate-600 hover:border-emerald-300 hover:text-emerald-600 transition-all shadow-sm active:scale-95"
        >
          Sign In
        </button>
      </nav>

      {/* Hero Section */}
      <header className="relative z-10 max-w-7xl mx-auto px-6 pt-8 pb-24 lg:pt-20 lg:pb-32 grid lg:grid-cols-12 gap-12 items-center">
        <div className="lg:col-span-7 space-y-10">
          <div className="inline-flex items-center gap-2 px-4 py-2 bg-emerald-50 text-emerald-700 rounded-2xl text-[10px] font-black uppercase tracking-[0.2em] animate-in fade-in slide-in-from-left-4 duration-500">
            <Zap size={14} className="fill-emerald-700" /> Powered by Gemini 3 Native AI
          </div>
          <h1 className="text-6xl lg:text-[5.5rem] font-black text-slate-900 leading-[0.95] tracking-tighter animate-in fade-in slide-in-from-left-6 duration-700 delay-100">
            Smart Farming <br />
            <span className="text-emerald-600">Reimagined.</span>
          </h1>
          <p className="text-xl text-slate-500 max-w-xl leading-relaxed font-medium animate-in fade-in slide-in-from-left-8 duration-700 delay-200">
            Empowering the next generation of farmers with instant multi-image pest diagnostics, real-time market grounding, and intelligent subsidy guidance.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 pt-4 animate-in fade-in slide-in-from-bottom-6 duration-700 delay-300">
            <button 
              onClick={onEnter}
              className="group flex items-center justify-center gap-3 px-10 py-5 bg-emerald-600 text-white rounded-[2rem] font-black shadow-2xl shadow-emerald-200 hover:bg-emerald-700 hover:-translate-y-1 transition-all active:scale-95 uppercase tracking-widest text-xs"
            >
              Start Free Scan <ChevronRight size={18} className="group-hover:translate-x-1 transition-transform" />
            </button>
            <button 
              onClick={() => setShowDemo(true)}
              className="flex items-center justify-center gap-3 px-10 py-5 bg-white text-slate-700 border border-slate-200 rounded-[2rem] font-black hover:bg-slate-50 hover:border-slate-300 transition-all uppercase tracking-widest text-xs shadow-sm"
            >
              <PlayCircle size={18} /> Watch Product Tour
            </button>
          </div>
          
          <div className="flex items-center gap-6 pt-10 border-t border-slate-100">
            <div className="flex -space-x-3">
              {[1, 2, 3, 4].map((i) => (
                <img 
                  key={i} 
                  src={`https://i.pravatar.cc/100?img=${i + 15}`} 
                  className="w-12 h-12 rounded-full border-4 border-white shadow-sm object-cover" 
                  alt="Farmer user"
                />
              ))}
            </div>
            <div className="text-sm">
              <p className="font-black text-slate-900">12,000+ Active Farmers</p>
              <p className="text-slate-400 font-bold uppercase text-[10px] tracking-widest">Diagnosing 5k+ crops daily</p>
            </div>
          </div>
        </div>

        <div className="lg:col-span-5 relative">
          <div className="relative z-10 animate-in fade-in zoom-in duration-1000 delay-300">
            <div className="bg-white p-5 rounded-[3.5rem] shadow-[0_32px_64px_-16px_rgba(0,0,0,0.1)] border border-slate-100 overflow-hidden">
              <div className="bg-slate-50 rounded-[3rem] p-8 space-y-8">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <div className="w-14 h-14 bg-emerald-600 rounded-2xl flex items-center justify-center text-white shadow-lg shadow-emerald-100">
                      <Microscope size={28} />
                    </div>
                    <div>
                      <p className="text-sm font-black text-slate-900 uppercase tracking-tight">Diagnostic Active</p>
                      <p className="text-[10px] font-bold text-emerald-600 uppercase tracking-widest">Gemini Vision Pro 3</p>
                    </div>
                  </div>
                  <div className="px-3 py-1.5 bg-white rounded-full border border-slate-200 text-[10px] font-bold text-slate-500">Analysis Live</div>
                </div>
                
                <div className="relative group overflow-hidden rounded-[2.5rem] shadow-xl">
                   <img 
                    src="https://images.unsplash.com/photo-1625246333195-78d9c38ad449?auto=format&fit=crop&q=80&w=1000" 
                    className="w-full aspect-[4/5] object-cover group-hover:scale-110 transition-transform duration-1000" 
                    alt="Farm diagnostic preview"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent" />
                  <div className="absolute bottom-8 left-8 right-8 text-white space-y-2">
                    <div className="flex items-center gap-2">
                      <div className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                      <p className="text-[10px] font-black uppercase tracking-widest opacity-80">Scanning Sample #402</p>
                    </div>
                    <p className="text-xl font-black">Yellow Rust Detected</p>
                    <div className="w-full bg-white/20 h-1 rounded-full overflow-hidden">
                      <div className="bg-emerald-400 h-full w-[94%] transition-all duration-1000"></div>
                    </div>
                    <p className="text-[10px] font-medium text-white/70">Confidence Level: 94.2% • Action Required</p>
                  </div>
                </div>
              </div>
            </div>
            
            {/* Floating Accents */}
            <div className="absolute -top-6 -right-6 bg-white p-6 rounded-[2rem] shadow-2xl border border-slate-50 animate-bounce duration-[3000ms] hidden sm:block">
              <TrendingUp className="text-emerald-500 mb-2" size={32} />
              <p className="text-lg font-black text-slate-900">+18%</p>
              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest leading-none">Yield Growth</p>
            </div>
            
            <div className="absolute -bottom-10 -left-10 bg-emerald-600 text-white p-8 rounded-[2.5rem] shadow-2xl animate-pulse duration-[4000ms] hidden sm:block">
              <BarChart3 size={40} className="mb-4 opacity-50" />
              <p className="text-2xl font-black">Market Hub</p>
              <p className="text-sm font-medium text-emerald-50">Local Mandi prices up 4.2%</p>
            </div>
          </div>
        </div>
      </header>

      {/* Benefits Grid */}
      <section className="max-w-7xl mx-auto px-6 py-32 border-t border-slate-100">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8 mb-20">
          <div className="space-y-4">
            <h2 className="text-[11px] font-black text-emerald-600 uppercase tracking-[0.4em]">Core Capabilities</h2>
            <h3 className="text-4xl lg:text-5xl font-black text-slate-900 tracking-tight">Everything you need to <br className="hidden sm:block" /> maximize your yield.</h3>
          </div>
          <p className="text-slate-400 max-w-sm font-medium leading-relaxed">
            KrishiSahay combines high-fidelity vision intelligence with real-world market data to give you the ultimate farming edge.
          </p>
        </div>
        
        <div className="grid md:grid-cols-3 gap-8">
          {[
            { 
              icon: <Layers size={32} />, 
              title: "Multi-Image Scan", 
              desc: "Upload multiple angles of an affected crop for 360-degree diagnostic accuracy powered by Pro 3.",
              color: "bg-emerald-50 text-emerald-600",
              img: "https://images.unsplash.com/photo-1599940824399-b87987ceb72a?auto=format&fit=crop&q=80&w=400"
            },
            { 
              icon: <Globe size={32} />, 
              title: "Mandi Grounding", 
              desc: "Get real-time market prices verified by Google Search grounding. Know your worth before selling.",
              color: "bg-blue-50 text-blue-600",
              img: "https://images.unsplash.com/photo-1595841696677-550993043811?auto=format&fit=crop&q=80&w=400"
            },
            { 
              icon: <Shield size={32} />, 
              title: "Verified Support", 
              desc: "Automated checks for current government subsidies and schemes with official portal links.",
              color: "bg-amber-50 text-amber-600",
              img: "https://images.unsplash.com/photo-1574323347407-f5e1ad6d020b?auto=format&fit=crop&q=80&w=400"
            }
          ].map((item, i) => (
            <div key={i} className="group bg-white rounded-[3rem] p-10 border border-slate-100 shadow-sm hover:shadow-2xl hover:-translate-y-2 transition-all duration-500 overflow-hidden relative">
              <div className="relative z-10 space-y-6">
                <div className={`${item.color} w-16 h-16 rounded-2xl flex items-center justify-center shadow-inner`}>
                  {item.icon}
                </div>
                <h4 className="text-2xl font-black text-slate-900 tracking-tight">{item.title}</h4>
                <p className="text-slate-500 font-medium leading-relaxed">{item.desc}</p>
                <div className="pt-4 overflow-hidden rounded-3xl relative">
                  <div className="absolute inset-0 bg-emerald-600/10 opacity-0 group-hover:opacity-100 transition-opacity z-10 pointer-events-none" />
                  <img src={item.img} className="w-full h-44 object-cover rounded-3xl grayscale group-hover:grayscale-0 group-hover:scale-110 transition-all duration-1000" alt={item.title} />
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Social Proof / Stats */}
      <section className="bg-slate-950 py-32 relative overflow-hidden">
        <div className="absolute inset-0 opacity-[0.03]">
          <div className="absolute top-0 left-0 w-full h-full bg-[radial-gradient(#ffffff_1px,transparent_1px)] [background-size:40px_40px]" />
        </div>
        <div className="max-w-7xl mx-auto px-6 relative z-10">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-12 text-center">
            {[
              { val: "94.2%", label: "Scan Precision" },
              { val: "1,500+", label: "Pests Identified" },
              { val: "500k", label: "Farmer Insights" },
              { val: "< 2s", label: "Latency Speed" }
            ].map((stat, i) => (
              <div key={i} className="space-y-2">
                <p className="text-5xl lg:text-7xl font-black text-emerald-500 tracking-tighter">{stat.val}</p>
                <p className="text-[10px] font-black text-slate-500 uppercase tracking-[0.3em]">{stat.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Demo Modal */}
      {showDemo && (
        <div 
          className="fixed inset-0 z-[100] flex items-center justify-center p-6 sm:p-12"
          role="dialog"
          aria-modal="true"
        >
          <div className="absolute inset-0 bg-slate-900/80 backdrop-blur-xl" onClick={() => setShowDemo(false)}></div>
          <div className="relative w-full max-w-2xl bg-white rounded-[3.5rem] shadow-2xl overflow-hidden animate-in fade-in zoom-in duration-300">
            <div className="p-8 border-b border-slate-100 flex items-center justify-between bg-emerald-600 text-white shadow-lg">
              <h3 className="text-xl font-black uppercase tracking-widest flex items-center gap-3"><PlayCircle /> Product Walkthrough</h3>
              <button onClick={() => setShowDemo(false)} className="p-2.5 hover:bg-white/20 rounded-xl transition-all"><X size={24} /></button>
            </div>
            <div className="p-10 space-y-8">
              <div className="aspect-video rounded-[2.5rem] bg-slate-100 overflow-hidden relative group cursor-pointer shadow-inner">
                <img 
                  src="https://images.unsplash.com/photo-1550989460-0adf9ea622e2?auto=format&fit=crop&q=80&w=1000" 
                  className="w-full h-full object-cover opacity-80 group-hover:scale-105 transition-transform duration-1000" 
                  alt="Farmer using digital assistant"
                />
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="w-24 h-24 bg-emerald-600 rounded-full flex items-center justify-center text-white shadow-2xl group-hover:scale-110 transition-transform">
                    <PlayCircle size={48} fill="currentColor" />
                  </div>
                </div>
              </div>
              
              <div className="grid gap-6">
                {[
                  { icon: <Camera className="text-emerald-600" />, title: "Capture Media", desc: "Snap multiple photos of your crop symptoms from different angles." },
                  { icon: <Zap className="text-blue-600" />, title: "AI Diagnosis", desc: "Gemini Vision Pro 3 analyzes textures and patterns to find the root cause." },
                  { icon: <Award className="text-amber-600" />, title: "Expert Plan", desc: "Get an immediate organic treatment plan and mandi price alerts." },
                ].map((step, i) => (
                  <div key={i} className="flex gap-6 p-6 bg-slate-50 rounded-[2rem] border border-slate-100 hover:border-emerald-200 transition-colors">
                    <div className="w-14 h-14 rounded-2xl bg-white flex items-center justify-center shrink-0 shadow-sm">{step.icon}</div>
                    <div>
                      <p className="font-black text-slate-900 text-sm uppercase tracking-wider mb-1">{step.title}</p>
                      <p className="text-sm text-slate-500 font-medium leading-relaxed">{step.desc}</p>
                    </div>
                  </div>
                ))}
              </div>
              <button 
                onClick={() => { setShowDemo(false); onEnter(); }}
                className="w-full py-6 bg-emerald-600 text-white font-black rounded-[2rem] hover:bg-emerald-700 transition-all uppercase tracking-widest text-xs shadow-xl shadow-emerald-100 flex items-center justify-center gap-3"
              >
                Launch Experience <ArrowRight size={18} />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Footer */}
      <footer className="max-w-7xl mx-auto px-6 py-24 border-t border-slate-100 flex flex-col md:flex-row justify-between items-center gap-12" role="contentinfo">
        <div className="flex flex-col items-center md:items-start gap-4">
          <div className="flex items-center gap-3">
            <div className="bg-emerald-600 p-2 rounded-xl shadow-lg shadow-emerald-100">
              <Leaf className="text-white" size={20} />
            </div>
            <span className="font-black text-2xl text-slate-900 tracking-tighter">KrishiSahay AI</span>
          </div>
          <p className="text-sm text-slate-400 font-medium max-w-xs text-center md:text-left">
            Cultivating agricultural excellence through high-performance vision intelligence.
          </p>
        </div>
        
        <div className="flex flex-col items-center gap-6">
          <p className="text-[10px] font-black text-slate-300 uppercase tracking-[0.4em]">Propelling Farmers Forward</p>
          <div className="flex items-center gap-8">
            {['Privacy', 'Terms', 'Support', 'Press'].map(l => (
              <a key={l} href="#" className="text-[10px] font-black text-slate-400 hover:text-emerald-600 transition-colors uppercase tracking-widest">{l}</a>
            ))}
          </div>
        </div>

        <div className="flex items-center gap-4">
           <div className="text-right hidden sm:block">
             <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Built For</p>
             <p className="text-sm font-bold text-slate-900">Precision Harvests</p>
           </div>
           <div className="w-12 h-12 rounded-2xl bg-slate-50 border border-slate-100 flex items-center justify-center text-emerald-600">
             <Heart size={20} fill="currentColor" className="opacity-20" />
           </div>
        </div>
      </footer>
    </div>
  );
};