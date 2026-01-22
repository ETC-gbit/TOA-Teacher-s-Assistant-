
import React, { useState } from 'react';

interface ResultSectionProps {
  message: string;
  phoneNumber?: string;
  error?: string;
}

const ResultSection: React.FC<ResultSectionProps> = ({ message, phoneNumber, error }) => {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    navigator.clipboard.writeText(message);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleWhatsApp = () => {
    const cleanPhone = phoneNumber?.replace(/\D/g, '');
    const url = cleanPhone 
      ? `https://wa.me/${cleanPhone}?text=${encodeURIComponent(message)}`
      : `https://wa.me/?text=${encodeURIComponent(message)}`;
    window.open(url, '_blank');
  };

  const handleCall = () => {
    if (phoneNumber) {
      window.location.href = `tel:${phoneNumber}`;
    } else {
      alert("Please ensure a valid phone number is selected.");
    }
  };

  if (error) {
    return (
      <div className="bg-red-50 border-2 border-red-200 text-red-700 p-6 rounded-3xl shadow-lg animate-in fade-in zoom-in duration-300">
        <div className="flex items-center space-x-4">
          <div className="bg-red-500 text-white w-10 h-10 rounded-full flex items-center justify-center shrink-0">
            <i className="fas fa-exclamation-triangle"></i>
          </div>
          <div>
            <h3 className="font-black uppercase text-xs tracking-tighter">System Error</h3>
            <p className="text-sm font-medium">{error}</p>
          </div>
        </div>
      </div>
    );
  }

  if (!message) return null;

  return (
    <div className="bg-white rounded-[2.5rem] shadow-[0_30px_60px_-15px_rgba(0,0,0,0.15)] p-8 border-t-[12px] border-yellow-400 animate-in slide-in-from-bottom-10 duration-700 overflow-hidden relative">
      <div className="flex justify-between items-center mb-8 relative z-10">
        <div className="flex items-center space-x-3">
          <div className="bg-green-700 text-white w-10 h-10 flex items-center justify-center rounded-xl shadow-lg rotate-3">
            <i className="fas fa-paper-plane text-sm"></i>
          </div>
          <div>
            <h2 className="text-xl font-black text-gray-900 uppercase tracking-tighter">Communication Draft</h2>
            <p className="text-[10px] font-black text-green-600 uppercase tracking-[0.2em]">Validated by AI Assistant</p>
          </div>
        </div>
        <div className="hidden sm:flex bg-gray-100 text-gray-400 px-3 py-1 rounded-full text-[9px] font-black tracking-widest uppercase">
          {message.split(/\s+/).length} Words
        </div>
      </div>

      <div className="relative mb-8">
        <div className="bg-gray-50/80 rounded-2xl p-8 border border-gray-100 shadow-inner">
          <p className="text-gray-800 font-bold leading-relaxed text-xl font-serif italic text-center">
            "{message}"
          </p>
        </div>
        <div className="absolute -top-3 -left-3 text-4xl text-yellow-400 opacity-20"><i className="fas fa-quote-left"></i></div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3 relative z-10">
        <button
          onClick={handleCopy}
          className="w-full flex items-center justify-center space-x-2 py-4 border-2 border-black rounded-2xl hover:bg-black hover:text-white transition-all transform active:scale-95 group font-black uppercase text-xs tracking-widest"
        >
          <i className={`fas ${copied ? 'fa-check text-green-500' : 'fa-copy'}`}></i>
          <span>{copied ? 'Copied' : 'Copy Text'}</span>
        </button>

        <button
          onClick={handleWhatsApp}
          className="w-full flex items-center justify-center space-x-2 py-4 bg-[#25D366] text-white rounded-2xl hover:shadow-[0_15px_30px_rgba(37,211,102,0.3)] transition-all active:scale-95 border-b-4 border-green-800 font-black uppercase text-xs tracking-widest"
        >
          <i className="fab fa-whatsapp text-lg"></i>
          <span>Send via WhatsApp</span>
        </button>

        <button
          onClick={handleCall}
          className="md:col-span-2 flex items-center justify-center space-x-2 py-4 bg-blue-600 text-white rounded-2xl hover:shadow-[0_15px_30px_rgba(37,99,235,0.3)] transition-all active:scale-95 border-b-4 border-blue-800 font-black uppercase text-xs tracking-widest"
        >
          <i className="fas fa-phone-alt"></i>
          <span>Call Parent Now</span>
        </button>
      </div>
      
      <div className="mt-8 flex items-center justify-center space-x-4 opacity-30">
        <div className="h-[1px] bg-gray-400 flex-grow"></div>
        <span className="text-[8px] font-black text-gray-800 uppercase tracking-[0.5em]">TWA Official Record</span>
        <div className="h-[1px] bg-gray-400 flex-grow"></div>
      </div>
    </div>
  );
};

export default ResultSection;
