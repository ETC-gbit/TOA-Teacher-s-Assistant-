
import React, { useRef } from 'react';

interface HeaderProps {
  logo?: string;
  onLogoUpload: (base64: string) => void;
  username?: string;
  onLogout?: () => void;
}

const Header: React.FC<HeaderProps> = ({ logo, onLogoUpload, username, onLogout }) => {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = () => {
        onLogoUpload(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  return (
    <header className="bg-green-800 text-white shadow-md relative overflow-hidden">
      {/* User Quick Info Bar */}
      <div className="bg-black/20 border-b border-white/5 px-4 py-2 flex justify-between items-center relative z-20">
        <div className="flex items-center space-x-2">
          <div className="w-2 h-2 rounded-full bg-green-400 animate-pulse"></div>
          <span className="text-[9px] font-black uppercase tracking-widest opacity-80">
            System Active: {username}
          </span>
        </div>
        <button 
          onClick={onLogout}
          className="text-[9px] font-black uppercase tracking-widest hover:text-yellow-400 transition-colors"
        >
          Switch User <i className="fas fa-sign-out-alt ml-1"></i>
        </button>
      </div>

      {/* Pattern Overlay */}
      <div className="absolute inset-0 opacity-10 pointer-events-none">
        <div className="absolute -right-10 -top-10 w-40 h-40 bg-yellow-400 rounded-full blur-3xl"></div>
        <div className="absolute -left-10 -bottom-10 w-40 h-40 bg-white rounded-full blur-3xl"></div>
      </div>

      <div className="container mx-auto px-4 py-8 flex flex-col items-center justify-center text-center relative z-10">
        <div className="relative group">
          <div 
            onClick={() => fileInputRef.current?.click()}
            className="bg-yellow-400 w-24 h-24 rounded-full mb-4 text-green-900 shadow-2xl border-4 border-white flex items-center justify-center overflow-hidden cursor-pointer transition-transform hover:scale-105 active:scale-95"
          >
            {logo ? (
              <img src={logo} alt="School Logo" className="w-full h-full object-cover" />
            ) : (
              <i className="fas fa-school text-4xl"></i>
            )}
            
            {/* Hover overlay */}
            <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity">
              <i className="fas fa-camera text-white text-xl"></i>
            </div>
          </div>
          
          {/* Small floating edit badge */}
          <button 
            onClick={() => fileInputRef.current?.click()}
            className="absolute bottom-4 right-0 bg-white text-green-800 w-8 h-8 rounded-full shadow-lg border-2 border-green-800 flex items-center justify-center hover:bg-yellow-400 transition-colors"
          >
            <i className="fas fa-pencil-alt text-xs"></i>
          </button>
        </div>

        <input 
          type="file" 
          accept="image/*" 
          className="hidden" 
          ref={fileInputRef} 
          onChange={handleFileChange} 
        />

        <h1 className="text-3xl font-black tracking-tighter uppercase italic drop-shadow-md">
          Twin One Academy
        </h1>
        <div className="flex items-center justify-center space-x-2 mt-1">
          <div className="h-[1px] w-4 bg-yellow-400"></div>
          <p className="text-yellow-400 font-black text-xs tracking-[0.3em] uppercase">
            Teacher's Log Portal
          </p>
          <div className="h-[1px] w-4 bg-yellow-400"></div>
        </div>
      </div>
      <div className="h-1.5 bg-yellow-500 w-full"></div>
    </header>
  );
};

export default Header;
