import React, { useState } from 'react';
import { Leaf, Mail, Lock, ArrowRight, Github, Chrome, Phone, ChevronLeft, User, Loader2 } from 'lucide-react';

interface LoginPageProps {
  onLogin: (user: { name: string; email: string }) => void;
  onBack: () => void;
}

export const LoginPage: React.FC<LoginPageProps> = ({ onLogin, onBack }) => {
  const [isSignUp, setIsSignUp] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    
    // Simulation of network request
    setTimeout(() => {
      setIsLoading(false);
      onLogin({ 
        name: isSignUp ? name : 'Farmer Ramesh', 
        email: email || 'farmer@krishisahay.ai' 
      });
    }, 1500);
  };

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-6 relative overflow-hidden">
      <div className="w-full max-w-md relative z-10">
        <button 
          onClick={onBack}
          className="mb-8 flex items-center gap-2 text-slate-500 hover:text-green-600 transition-colors group"
          aria-label="Back to home page"
        >
          <div className="p-2 rounded-xl bg-white shadow-sm border border-slate-100 group-hover:border-green-200">
            <ChevronLeft size={16} />
          </div>
          <span className="text-xs font-black uppercase tracking-widest">Go Back</span>
        </button>

        <div className="bg-white rounded-[3rem] shadow-2xl shadow-slate-200/60 border border-slate-100 overflow-hidden">
          <div className="p-8 sm:p-12">
            <div className="flex flex-col items-center mb-10 text-center">
              <div className="bg-green-600 p-4 rounded-[1.5rem] shadow-xl shadow-green-100 mb-6" aria-hidden="true">
                <Leaf className="text-white" size={36} />
              </div>
              <h1 className="text-3xl font-black text-slate-900 tracking-tight">
                {isSignUp ? 'Create Farm ID' : 'Welcome Home'}
              </h1>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5" aria-label={isSignUp ? "Sign up form" : "Sign in form"}>
              {isSignUp && (
                <div className="space-y-1.5">
                  <label htmlFor="f-name" className="text-[10px] font-black text-slate-400 uppercase tracking-[0.15em] ml-2">Full Name</label>
                  <div className="relative group">
                    <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-slate-400 group-focus-within:text-green-600 transition-colors" aria-hidden="true">
                      <User size={18} />
                    </div>
                    <input
                      id="f-name"
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="e.g. Ramesh Kumar"
                      className="w-full pl-11 pr-4 py-4 bg-slate-50 border border-slate-200 rounded-2xl focus:ring-2 focus:ring-green-500 focus:border-transparent transition-all outline-none text-sm font-bold"
                    />
                  </div>
                </div>
              )}

              <div className="space-y-1.5">
                <label htmlFor="f-email" className="text-[10px] font-black text-slate-400 uppercase tracking-[0.15em] ml-2">Email Address</label>
                <div className="relative group">
                  <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-slate-400 group-focus-within:text-green-600 transition-colors" aria-hidden="true">
                    <Mail size={18} />
                  </div>
                  <input
                    id="f-email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="farmer@krishisahay.ai"
                    className="w-full pl-11 pr-4 py-4 bg-slate-50 border border-slate-200 rounded-2xl focus:ring-2 focus:ring-green-500 focus:border-transparent transition-all outline-none text-sm font-bold"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label htmlFor="f-pass" className="text-[10px] font-black text-slate-400 uppercase tracking-[0.15em] ml-2">Password</label>
                <div className="relative group">
                  <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-slate-400 group-focus-within:text-green-600 transition-colors" aria-hidden="true">
                    <Lock size={18} />
                  </div>
                  <input
                    id="f-pass"
                    type="password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full pl-11 pr-4 py-4 bg-slate-50 border border-slate-200 rounded-2xl focus:ring-2 focus:ring-green-500 focus:border-transparent transition-all outline-none text-sm font-bold"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={isLoading}
                className="w-full flex items-center justify-center gap-3 px-8 py-5 bg-green-600 text-white rounded-2xl font-black shadow-2xl shadow-green-100 hover:bg-green-700 hover:-translate-y-1 transition-all active:scale-95 mt-4 disabled:opacity-70 disabled:translate-y-0 uppercase tracking-widest text-xs"
                aria-busy={isLoading}
              >
                {isLoading ? (
                  <>
                    <Loader2 className="animate-spin" size={20} aria-hidden="true" />
                    Connecting...
                  </>
                ) : (
                  <>
                    {isSignUp ? 'Launch Farm ID' : 'Sign In Now'} 
                    <ArrowRight size={20} aria-hidden="true" />
                  </>
                )}
              </button>
            </form>
          </div>

          <div className="bg-slate-50 p-8 text-center border-t border-slate-100">
            <p className="text-xs text-slate-500 font-bold uppercase tracking-wider">
              {isSignUp ? 'HAVE AN ACCOUNT?' : "FIRST TIME HERE?"}{' '}
              <button 
                onClick={() => setIsSignUp(!isSignUp)}
                className="ml-2 font-black text-green-600 hover:text-green-700 uppercase tracking-widest border-b-2 border-green-200 hover:border-green-600 transition-colors"
                aria-label={isSignUp ? "Switch to sign in" : "Switch to sign up"}
              >
                {isSignUp ? 'Log In' : 'Join'}
              </button>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};