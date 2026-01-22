
import React, { useState, useEffect } from 'react';

interface WelcomeScreenProps {
  onLogin: (username: string) => void;
}

const WelcomeScreen: React.FC<WelcomeScreenProps> = ({ onLogin }) => {
  const [name, setName] = useState('');
  const [hasCache, setHasCache] = useState(false);

  useEffect(() => {
    const roster = localStorage.getItem('toa_roster');
    if (roster) setHasCache(true);
  }, []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (name.trim()) {
      onLogin(name.trim());
    }
  };

  return (
    <div className="min-h-screen bg-green-900 flex items-center justify-center p-6 relative overflow-hidden">
      <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none">
        <div className="absolute -top-20 -left-20 w-80 h-80 bg-yellow-400 rounded-full blur-[120px] opacity-20 animate-pulse"></div>
        <div className="absolute top-1/2 -right-20 w-96 h-96 bg-green-400 rounded-full blur-[150px] opacity-10"></div>
        <div className="absolute bottom-10 left-1/4 w-40 h-40 bg-white rounded-full blur-[100px] opacity-10"></div>
      </div>

      <div className="w-full max-w-md relative z-10 animate-in fade-in zoom-in duration-1000">
        <div className="text-center mb-10">
          <div className="inline-flex items-center justify-center w-24 h-24 bg-yellow-400 rounded-3xl rotate-12 shadow-2xl mb-6 border-4 border-white">
            <i className="fas fa-chalkboard-teacher text-4xl text-green-900 -rotate-12"></i>
          </div>
          <h1 className="text-4xl font-black text-white uppercase tracking-tighter italic">
            Twin One <span className="text-yellow-400">Academy</span>
          </h1>
          {hasCache && (
            <div className="mt-4 inline-block bg-white/10 px-4 py-1.5 rounded-full border border-white/20">
              <p className="text-[9px] font-black text-green-300 uppercase tracking-widest">
                <i className="fas fa-history mr-2"></i> Local Data Found & Secured
              </p>
            </div>
          )}
        </div>

        <div className="bg-white/10 backdrop-blur-xl border border-white/20 p-8 rounded-[40px] shadow-2xl">
          <div className="mb-8">
            <h2 className="text-xl font-black text-white uppercase tracking-tight mb-2">Portal Access</h2>
            <p className="text-green-100/60 text-sm font-medium italic">
              "Providing educators with elite tools for a smarter classroom."
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="space-y-2">
              <label className="text-[10px] font-black uppercase tracking-widest text-yellow-400 ml-4">
                Staff Identity
              </label>
              <div className="relative group">
                <i className="fas fa-id-card absolute left-5 top-1/2 -translate-y-1/2 text-white/40 group-focus-within:text-yellow-400 transition-colors"></i>
                <input 
                  type="text" 
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Staff Name"
                  className="w-full bg-white/5 border-2 border-white/10 rounded-2xl py-5 pl-14 pr-6 text-white font-black placeholder:text-white/20 outline-none focus:border-yellow-400 focus:bg-white/10 transition-all text-lg"
                  autoFocus
                />
              </div>
            </div>

            <button 
              type="submit"
              disabled={!name.trim()}
              className="w-full bg-yellow-400 hover:bg-white text-green-900 py-5 rounded-2xl font-black uppercase tracking-widest text-sm shadow-[0_15px_30px_rgba(250,204,21,0.3)] transition-all active:scale-95 disabled:opacity-50 disabled:grayscale"
            >
              Enter Dashboard <i className="fas fa-arrow-right ml-2"></i>
            </button>
          </form>
        </div>

        <p className="text-center mt-8 text-white/30 text-[10px] font-black uppercase tracking-widest">
          Secured Offline Cache Enabled
        </p>
      </div>
    </div>
  );
};

export default WelcomeScreen;
