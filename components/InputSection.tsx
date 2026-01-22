
import React, { useState, useMemo, useRef } from 'react';
import { MessageTemplate, ClassSection, Student } from '../types';
import { extractStudentFromImage, parseSheetPaste } from '../services/geminiService';

interface InputSectionProps {
  formData: MessageTemplate;
  setFormData: (data: MessageTemplate) => void;
  onGenerate: () => void;
  isLoading: boolean;
  roster: ClassSection[];
  setRoster: (newRoster: ClassSection[]) => void;
}

const InputSection: React.FC<InputSectionProps> = ({ formData, setFormData, onGenerate, isLoading, roster, setRoster }) => {
  const [selectedClassId, setSelectedClassId] = useState<string>("");
  const [searchTerm, setSearchTerm] = useState("");
  const [isScanning, setIsScanning] = useState(false);
  const [showManualAdd, setShowManualAdd] = useState(false);
  const [showSmartImport, setShowSmartImport] = useState(false);
  const [manualStudent, setManualStudent] = useState({ name: '', phone: '' });
  const [pastedData, setPastedData] = useState("");
  const [isParsingPaste, setIsParsingPaste] = useState(false);
  
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [cameraActive, setCameraActive] = useState(false);

  const selectedClass = useMemo(() => 
    roster.find(c => c.id === selectedClassId), 
  [selectedClassId, roster]);

  const filteredStudents = useMemo(() => {
    if (!selectedClass) return [];
    if (!searchTerm.trim()) return selectedClass.students;
    return selectedClass.students.filter(s => 
      s.name.toLowerCase().includes(searchTerm.toLowerCase())
    );
  }, [selectedClass, searchTerm]);

  const handleClassChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const id = e.target.value;
    setSelectedClassId(id);
    setSearchTerm("");
    const cls = roster.find(c => c.id === id);
    setFormData({ 
      ...formData, 
      className: cls?.name || "",
      studentName: "",
      phoneNumber: ""
    });
  };

  const handleStudentSelect = (student: Student) => {
    setFormData({ 
      ...formData, 
      studentName: student.name, 
      phoneNumber: student.parentPhone 
    });
  };

  const handleDeleteStudent = (studentToDelete: Student) => {
    const confirmMessage = `Are you sure you want to remove ${studentToDelete.name.trim()}? \n\nThis will clear them from your local roster. To remove them from the Google Drive cloud record, you must re-sync afterwards.`;
    
    if (window.confirm(confirmMessage)) {
      const updatedRoster = roster.map(cls => {
        if (cls.id === selectedClassId) {
          return {
            ...cls,
            students: cls.students.filter(s => 
              !(s.name.trim() === studentToDelete.name.trim() && 
                s.parentPhone.trim() === studentToDelete.parentPhone.trim())
            )
          };
        }
        return cls;
      });
      
      setRoster(updatedRoster);
      
      // Clear form if current student was the deleted one
      if (formData.studentName.trim() === studentToDelete.name.trim()) {
        setFormData({ ...formData, studentName: '', phoneNumber: '' });
      }
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
  };

  const startCamera = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } });
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        setCameraActive(true);
      }
    } catch (err) {
      alert("Camera access denied.");
    }
  };

  const stopCamera = () => {
    const stream = videoRef.current?.srcObject as MediaStream;
    stream?.getTracks().forEach(track => track.stop());
    setCameraActive(false);
  };

  const captureAndScan = async () => {
    if (!videoRef.current || !canvasRef.current) return;
    setIsScanning(true);
    const canvas = canvasRef.current;
    const video = videoRef.current;
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    canvas.getContext('2d')?.drawImage(video, 0, 0);
    const base64 = canvas.toDataURL('image/jpeg').split(',')[1];
    
    try {
      const result = await extractStudentFromImage(base64, 'image/jpeg');
      if (result) {
        addStudentToRoster(result);
        handleStudentSelect(result);
        stopCamera();
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsScanning(false);
    }
  };

  const addStudentToRoster = (student: Student) => {
    const updated = roster.map(cls => 
      cls.id === selectedClassId ? { ...cls, students: [...cls.students, student] } : cls
    );
    setRoster(updated);
  };

  const handleManualAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (manualStudent.name && manualStudent.phone) {
      const newStudent = { 
        name: manualStudent.name.trim(), 
        parentPhone: manualStudent.phone.trim() 
      };
      addStudentToRoster(newStudent);
      handleStudentSelect(newStudent);
      setManualStudent({ name: '', phone: '' });
      setShowManualAdd(false);
    }
  };

  const isFormValid = formData.studentName && formData.rawNotes;

  return (
    <div className="bg-white rounded-[2rem] shadow-2xl p-6 sm:p-8 space-y-8 border-t-[10px] border-green-800">
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center space-x-2">
            <div className="w-1.5 h-6 bg-yellow-400 rounded-full"></div>
            <h3 className="text-xs font-black uppercase tracking-[0.2em] text-gray-400">Step 1: Select Student</h3>
          </div>
          <div className="flex flex-wrap gap-1">
            <button onClick={cameraActive ? stopCamera : startCamera} className="bg-black text-white text-[9px] font-black uppercase px-3 py-1.5 rounded-lg hover:bg-gray-800 transition-all flex items-center shadow-sm">
              <i className={`fas ${cameraActive ? 'fa-times' : 'fa-camera-retro'} mr-1.5`}></i> {cameraActive ? 'Close' : 'Scan'}
            </button>
            <button onClick={() => { setShowSmartImport(!showSmartImport); setShowManualAdd(false); }} className="bg-green-100 text-green-800 text-[9px] font-black uppercase px-3 py-1.5 rounded-lg hover:bg-green-200 transition-all">
              <i className="fas fa-file-import mr-1.5"></i> Sheets
            </button>
            <button onClick={() => { setShowManualAdd(!showManualAdd); setShowSmartImport(false); }} className="bg-yellow-100 text-yellow-800 text-[9px] font-black uppercase px-3 py-1.5 rounded-lg hover:bg-yellow-200 transition-all">
              <i className="fas fa-plus mr-1.5"></i> Add Student
            </button>
          </div>
        </div>

        {cameraActive && (
          <div className="relative rounded-3xl overflow-hidden bg-black aspect-square max-w-[300px] mx-auto border-4 border-yellow-400 animate-in zoom-in duration-300 shadow-2xl">
            <video ref={videoRef} autoPlay playsInline className="w-full h-full object-cover" />
            <canvas ref={canvasRef} className="hidden" />
            <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
              <div className="w-40 h-40 border-2 border-white/20 rounded-full"></div>
            </div>
            <button 
              onClick={captureAndScan}
              disabled={isScanning}
              className="absolute bottom-6 left-1/2 -translate-x-1/2 bg-white text-black font-black uppercase text-[10px] px-6 py-3 rounded-full shadow-2xl transition-transform active:scale-90"
            >
              {isScanning ? <i className="fas fa-sync fa-spin mr-2"></i> : <i className="fas fa-sparkles mr-2 text-yellow-500"></i>}
              Analyze Form
            </button>
          </div>
        )}

        {showSmartImport && (
          <div className="p-5 bg-green-50 rounded-2xl border-2 border-dashed border-green-200 animate-in slide-in-from-top-4">
            <textarea
              className="w-full h-24 p-4 text-xs border border-green-100 rounded-xl outline-none focus:ring-2 focus:ring-green-500 font-bold"
              placeholder="Paste student list from Google Sheets..."
              value={pastedData}
              onChange={(e) => setPastedData(e.target.value)}
            />
            <button onClick={async () => {
              setIsParsingPaste(true);
              const students = await parseSheetPaste(pastedData);
              if(students.length) {
                const updated = roster.map(cls => cls.id === selectedClassId ? {...cls, students: [...cls.students, ...students]} : cls);
                setRoster(updated);
                setShowSmartImport(false);
                setPastedData("");
              }
              setIsParsingPaste(false);
            }} className="w-full mt-3 bg-green-800 text-white py-3 rounded-xl font-black uppercase text-[10px] tracking-widest">
              {isParsingPaste ? 'Parsing...' : 'AI Import to Roster'}
            </button>
          </div>
        )}

        {showManualAdd && (
          <form onSubmit={handleManualAdd} className="p-5 bg-yellow-50 rounded-2xl border-2 border-dashed border-yellow-200 animate-in slide-in-from-top-4 space-y-3">
             <div className="grid grid-cols-2 gap-2">
                <input 
                  placeholder="Full Name" 
                  value={manualStudent.name}
                  onChange={e => setManualStudent({...manualStudent, name: e.target.value})}
                  className="p-3 text-xs bg-white border border-yellow-100 rounded-xl outline-none focus:ring-2 focus:ring-yellow-500 font-bold"
                  required
                />
                <input 
                  placeholder="Parent Phone" 
                  value={manualStudent.phone}
                  onChange={e => setManualStudent({...manualStudent, phone: e.target.value})}
                  className="p-3 text-xs bg-white border border-yellow-100 rounded-xl outline-none focus:ring-2 focus:ring-yellow-500 font-bold"
                  required
                />
             </div>
             <button type="submit" className="w-full bg-yellow-600 text-white py-3 rounded-xl font-black uppercase text-[10px] tracking-widest">
               Save to Local Roster
             </button>
          </form>
        )}

        <select 
          value={selectedClassId}
          onChange={handleClassChange}
          className="w-full px-5 py-4 bg-gray-50 border-2 border-gray-100 rounded-2xl focus:border-green-800 outline-none font-black text-sm uppercase tracking-tighter transition-all"
        >
          <option value="">Select Form/Class</option>
          {roster.map(cls => <option key={cls.id} value={cls.id}>{cls.name}</option>)}
        </select>

        {selectedClass && (
          <div className="space-y-4 animate-in fade-in">
            <div className="relative">
              <i className="fas fa-search absolute left-4 top-1/2 -translate-y-1/2 text-gray-300"></i>
              <input 
                placeholder="Quick Search Roster..." 
                className="w-full pl-12 pr-4 py-3 bg-gray-50 border border-gray-100 rounded-xl text-xs font-black uppercase outline-none focus:bg-white focus:border-green-600"
                value={searchTerm}
                onChange={e => setSearchTerm(e.target.value)}
              />
            </div>
            <div className="flex flex-wrap gap-2 max-h-48 overflow-y-auto pr-2 custom-scrollbar p-1">
              {filteredStudents.length > 0 ? (
                filteredStudents.map(student => (
                  <div 
                    key={student.name + student.parentPhone} 
                    className="inline-flex items-center group shadow-sm transition-transform active:scale-95"
                  >
                    <button
                      onClick={() => handleStudentSelect(student)}
                      className={`px-4 py-2 rounded-l-xl text-[10px] font-black uppercase tracking-tighter border-2 border-r-0 transition-all ${
                        formData.studentName.trim() === student.name.trim() 
                        ? 'bg-green-800 border-green-900 text-white' 
                        : 'bg-white border-gray-100 text-gray-500 hover:border-green-200 hover:bg-green-50/30'
                      }`}
                    >
                      {student.name}
                    </button>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        handleDeleteStudent(student);
                      }}
                      title="Remove from Roster"
                      className={`px-2.5 py-2 rounded-r-xl text-[10px] border-2 border-l-0 transition-all ${
                        formData.studentName.trim() === student.name.trim() 
                        ? 'bg-red-700 border-red-900 text-white hover:bg-red-800' 
                        : 'bg-white border-gray-100 text-gray-300 hover:text-red-500 hover:bg-red-50 hover:border-red-100'
                      }`}
                    >
                      <i className="fas fa-times"></i>
                    </button>
                  </div>
                ))
              ) : (
                <div className="w-full text-center py-6 text-gray-400 text-[10px] font-black uppercase italic border-2 border-dashed border-gray-100 rounded-2xl">
                  {searchTerm ? 'No matching students found.' : 'No students in this class yet.'}
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      <div className="space-y-4 pt-6 border-t border-gray-50">
        <div className="flex items-center space-x-2 mb-2">
          <div className="w-1.5 h-6 bg-yellow-400 rounded-full"></div>
          <h3 className="text-xs font-black uppercase tracking-[0.2em] text-gray-400">Step 2: Log Notes</h3>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <input 
            name="studentName" 
            value={formData.studentName} 
            onChange={handleChange} 
            placeholder="Student Name" 
            className="p-4 bg-gray-50 border-2 border-gray-100 rounded-xl font-bold focus:border-green-800 outline-none transition-colors" 
          />
          <input 
            name="phoneNumber" 
            value={formData.phoneNumber} 
            onChange={handleChange} 
            placeholder="Phone (+263...)" 
            className="p-4 bg-gray-50 border-2 border-gray-100 rounded-xl font-bold focus:border-green-800 outline-none transition-colors" 
          />
        </div>
        <textarea
          name="rawNotes"
          value={formData.rawNotes}
          onChange={handleChange}
          rows={3}
          placeholder="Type teacher notes here (e.g. John forgot his textbook again today, needs a reminder)..."
          className="w-full p-4 bg-gray-50 border-2 border-gray-100 rounded-xl font-medium focus:border-green-800 outline-none resize-none transition-colors"
        />
      </div>

      <button
        onClick={onGenerate}
        disabled={!isFormValid || isLoading}
        className={`w-full py-5 rounded-2xl font-black uppercase tracking-[0.3em] text-white shadow-2xl transition-all transform active:scale-95 ${
          isFormValid && !isLoading ? 'bg-green-800 hover:bg-green-900' : 'bg-gray-200 cursor-not-allowed'
        }`}
      >
        {isLoading ? <><i className="fas fa-circle-notch animate-spin mr-3"></i> Syncing with AI...</> : 'Generate Admin Draft'}
      </button>
    </div>
  );
};

export default InputSection;
