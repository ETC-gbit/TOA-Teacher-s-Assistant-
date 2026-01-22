
import React, { useState, useCallback, useEffect } from 'react';
import { Analytics } from '@vercel/analytics/react';
import Header from './components/Header';
import InputSection from './components/InputSection';
import ResultSection from './components/ResultSection';
import WelcomeScreen from './components/WelcomeScreen';
import { MessageTemplate, GeneratedMessage, ClassSection } from './types';
import { generateAdminMessage } from './services/geminiService';
import { INITIAL_ROSTER_DATA } from './constants';

const App: React.FC = () => {
  const [currentUser, setCurrentUser] = useState<string | null>(() => {
    return localStorage.getItem('toa_user');
  });

  const [roster, setRoster] = useState<ClassSection[]>(() => {
    const saved = localStorage.getItem('toa_roster');
    return saved ? JSON.parse(saved) : INITIAL_ROSTER_DATA;
  });

  const [schoolLogo, setSchoolLogo] = useState<string>(() => {
    return localStorage.getItem('toa_school_logo') || '';
  });

  const [isSyncRequired, setIsSyncRequired] = useState(false);

  const [formData, setFormData] = useState<MessageTemplate>(() => {
    const savedDraft = localStorage.getItem('toa_current_draft');
    return savedDraft ? JSON.parse(savedDraft) : {
      schoolName: 'Twin One Academy',
      studentName: '',
      phoneNumber: '',
      rawNotes: '',
      className: '',
    };
  });

  const [result, setResult] = useState<GeneratedMessage>({
    text: '',
    status: 'idle',
  });

  // Persist session, roster and logo
  useEffect(() => {
    localStorage.setItem('toa_roster', JSON.stringify(roster));
  }, [roster]);

  useEffect(() => {
    if (schoolLogo) {
      localStorage.setItem('toa_school_logo', schoolLogo);
    }
  }, [schoolLogo]);

  useEffect(() => {
    if (currentUser) {
      localStorage.setItem('toa_user', currentUser);
    } else {
      localStorage.removeItem('toa_user');
    }
  }, [currentUser]);

  // Save draft as user types
  useEffect(() => {
    localStorage.setItem('toa_current_draft', JSON.stringify(formData));
  }, [formData]);

  const handleLogoUpload = (base64: string) => {
    setSchoolLogo(base64);
  };

  const handleLogin = (username: string) => {
    setCurrentUser(username);
  };

  const handleLogout = () => {
    if (confirm("Are you sure you want to log out? All local session data will be cleared.")) {
      localStorage.removeItem('toa_user');
      localStorage.removeItem('toa_current_draft');
      setCurrentUser(null);
    }
  };

  const handleRosterChange = (newRoster: ClassSection[]) => {
    setRoster(newRoster);
    setIsSyncRequired(true); // Changes were made, Drive is now out of sync
  };

  const handleGenerate = useCallback(async () => {
    setResult({ text: '', status: 'loading' });
    try {
      const generatedText = await generateAdminMessage(formData);
      setResult({ text: generatedText, status: 'success' });
    } catch (err: any) {
      setResult({ 
        text: '', 
        status: 'error', 
        errorMessage: err.message || 'An unexpected error occurred.' 
      });
    }
  }, [formData]);

  const exportDataToDrive = () => {
    try {
      const dataStr = JSON.stringify(roster, null, 2);
      const dataUri = 'data:application/json;charset=utf-8,'+ encodeURIComponent(dataStr);
      
      const exportFileDefaultName = `TwinOne_Academy_Roster_${new Date().toISOString().split('T')[0]}.json`;
      
      const linkElement = document.createElement('a');
      linkElement.setAttribute('href', dataUri);
      linkElement.setAttribute('download', exportFileDefaultName);
      linkElement.click();
      
      setIsSyncRequired(false); // Reset sync flag
      alert("LOCAL SYNC COMPLETE: New roster file generated. Please UPLOAD this to your Google Drive to replace the old file. This ensures deleted/added students are updated in the cloud.");
    } catch (err) {
      alert("Export failed. Please check your browser permissions.");
    }
  };

  if (!currentUser) {
    return <WelcomeScreen onLogin={handleLogin} />;
  }

  return (
    <>
      <div className="min-h-screen bg-[#FDFDFD] flex flex-col font-sans selection:bg-yellow-200">
      <Header 
        logo={schoolLogo} 
        onLogoUpload={handleLogoUpload} 
        username={currentUser} 
        onLogout={handleLogout}
      />
      
      <main className="flex-grow container mx-auto max-w-lg px-4 py-8 space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
        <section>
          <div className="mb-8 text-center px-4">
            <div className="flex justify-center items-center space-x-2 mb-4">
               <button 
                onClick={exportDataToDrive}
                className={`${isSyncRequired ? 'bg-yellow-500 hover:bg-yellow-600 animate-pulse' : 'bg-blue-600 hover:bg-blue-700'} text-white px-5 py-2.5 rounded-full text-[10px] font-black uppercase tracking-widest transition-all flex items-center shadow-lg active:scale-95`}
               >
                 <i className={`fab fa-google-drive mr-2 ${isSyncRequired ? 'animate-bounce' : ''}`}></i> 
                 {isSyncRequired ? 'Update Cloud Record' : 'Sync to Drive'}
               </button>
               
               <div className={`px-4 py-2.5 rounded-full text-[10px] font-black uppercase tracking-widest flex items-center border shadow-sm transition-colors ${isSyncRequired ? 'bg-red-50 text-red-500 border-red-100' : 'bg-green-50 text-green-600 border-green-100'}`}>
                 <i className={`fas ${isSyncRequired ? 'fa-sync-alt fa-spin' : 'fa-check-circle'} mr-2`}></i>
                 {isSyncRequired ? 'Out of Sync' : 'Cloud Match'}
               </div>
            </div>
            
            <h2 className="text-3xl font-black text-gray-900 tracking-tight uppercase leading-none">
              Teacher Assistant
            </h2>
            <div className="flex items-center justify-center space-x-2 mt-3">
              <div className="w-8 h-1 bg-green-700 rounded-full"></div>
              <div className="w-2 h-1 bg-yellow-400 rounded-full"></div>
              <div className="w-8 h-1 bg-green-700 rounded-full"></div>
            </div>
          </div>
          
          <InputSection 
            formData={formData} 
            setFormData={setFormData} 
            onGenerate={handleGenerate}
            isLoading={result.status === 'loading'}
            roster={roster}
            setRoster={handleRosterChange}
          />
        </section>

        {(result.status === 'success' || result.status === 'error') && (
          <section className="pb-16">
            <ResultSection 
              message={result.text} 
              phoneNumber={formData.phoneNumber}
              error={result.errorMessage} 
            />
          </section>
        )}

        {result.status === 'idle' && (
          <div className="text-center px-8 opacity-40">
             <i className="fas fa-graduation-cap text-4xl text-gray-200 mb-4 block"></i>
             <p className="text-[10px] font-black uppercase tracking-[0.4em] text-gray-400">
               Twin One Academy Portal
             </p>
          </div>
        )}
      </main>

      <footer className="bg-black text-white py-12 px-4 text-center">
        <div className="container mx-auto max-w-lg">
          <p className="text-[10px] font-black uppercase tracking-[0.5em] mb-4 text-gray-500 text-center">
            Official Academic Record System
          </p>
          <div className="flex justify-center space-x-4 mb-6 text-gray-600">
            <i className="fas fa-shield-alt"></i>
            <i className="fas fa-cloud-upload-alt"></i>
            <i className="fas fa-user-graduate"></i>
          </div>
          <p className="text-xs text-gray-600 font-medium">
            &copy; {new Date().getFullYear()} Twin One Academy. All rights reserved.
          </p>
        </div>
      </footer>
    </div>
    <Analytics />
    </>
  );
};

export default App;
