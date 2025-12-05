import React, { useState, useEffect } from 'react';
import { Navigation } from './components/Navigation';
import { SafetyMode } from './components/SafetyMode';
import { RelationshipManager } from './components/RelationshipManager';
import { Contact, Memory, RelationshipTier, Task, ViewState } from './types';
import { parseTaskFromVoice } from './services/geminiService';
import { CheckCircle2, MapPin, Plus, Utensils, Pill, Mic, MicOff, Clock, CalendarDays, Activity, Flame, Droplets, Heart } from 'lucide-react';

// Custom Logo Component: Human touching temple (Remembering/Thinking)
const ThinkingLogo = ({ size = 64, className = "" }: { size?: number, className?: string }) => (
  <svg 
    width={size} 
    height={size} 
    viewBox="0 0 24 24" 
    fill="none" 
    stroke="currentColor" 
    strokeWidth="1.5" 
    strokeLinecap="round" 
    strokeLinejoin="round" 
    className={className}
  >
    {/* Head */}
    <path d="M12 3a7 7 0 0 0-6.1 10.5" />
    <path d="M15 13.5a7 7 0 0 0-9.1-10" opacity="0.5"/>
    <circle cx="12" cy="10" r="7" />
    {/* Finger/Hand touching temple */}
    <path d="M16 16v-4l2-2" />
    <path d="M19.5 8.5 21 10l-3 3-1 4" />
    {/* Body hint */}
    <path d="M7 21v-3" />
    <path d="M17 21v-2" />
    <path d="M5 21h14" />
  </svg>
);

// Mock Data
const QUOTES = [
  "Hayat, fırtınanın geçmesini beklemek değil, yağmurda dans etmeyi öğrenmektir.",
  "Dün tarih oldu, yarın bir sır, bugün ise bir hediye.",
  "En uzun yolculuklar bile tek bir adımla başlar.",
  "Hafıza, ruhun bahçesidir; onu güzel anılarla sula.",
  "Sevgi, her engeli aşan tek güçtür.",
  "Bir gün değil, her gün yeni bir başlangıçtır.",
  "Mutluluk, varılan bir istasyon değil, yolculuk şeklidir.",
  "Gülümsemek, iki insan arasındaki en kısa mesafedir.",
  "Geçmişi değiştiremezsin ama bugünü şekillendirebilirsin.",
  "Umut, uyanık insanların rüyasıdır."
];

const INITIAL_CONTACTS: Contact[] = [
  {
    id: '1',
    name: 'Ayşe Yılmaz',
    relation: 'Eş',
    tier: RelationshipTier.IMMEDIATE_FAMILY,
    lastContactDate: new Date(Date.now() - 86400000 * 3).toISOString().split('T')[0],
    photoUrl: 'https://picsum.photos/200/200?random=1',
    phoneNumber: '5551234567'
  },
  {
    id: '2',
    name: 'Mehmet Demir',
    relation: 'Oğul',
    tier: RelationshipTier.IMMEDIATE_FAMILY,
    lastContactDate: new Date().toISOString().split('T')[0],
    photoUrl: 'https://picsum.photos/200/200?random=2',
    phoneNumber: '5559876543'
  },
  {
    id: '3',
    name: 'Canan Kaya',
    relation: 'Lise Arkadaşı',
    tier: RelationshipTier.CLOSE_FRIENDS,
    lastContactDate: new Date(Date.now() - 86400000 * 20).toISOString().split('T')[0],
    photoUrl: 'https://picsum.photos/200/200?random=3',
    phoneNumber: '5555555555'
  },
  {
    id: '4',
    name: 'Ahmet Bey',
    relation: 'Patron',
    tier: RelationshipTier.NETWORK,
    lastContactDate: new Date(Date.now() - 86400000 * 5).toISOString().split('T')[0],
    photoUrl: 'https://picsum.photos/200/200?random=4',
    phoneNumber: '5554443322'
  }
];

const INITIAL_TASKS: Task[] = [
  { id: '1', title: 'Tansiyon İlacı', date: '09:00', isCompleted: true, type: 'medication' },
  { id: '2', title: 'Doktor Randevusu', date: '14:30', isCompleted: false, type: 'appointment' },
  { id: '3', title: 'Su içmeyi unutma', date: 'Gün boyu', isCompleted: false, type: 'general' },
];

const INITIAL_MEMORIES: Memory[] = [
  { id: '1', title: 'Sultanahmet Gezisi', description: 'Köfte yedik, çok güzeldi.', type: 'visited', location: 'İstanbul', imageUrl: 'https://picsum.photos/400/200?random=10' },
  { id: '2', title: 'Kapadokya Balon Turu', description: 'Gelecek yaz gitmek istiyorum.', type: 'wishlist', location: 'Nevşehir', imageUrl: 'https://picsum.photos/400/200?random=11' }
];

export default function App() {
  const [view, setView] = useState<ViewState>('dashboard');
  const [contacts, setContacts] = useState<Contact[]>(INITIAL_CONTACTS);
  const [tasks, setTasks] = useState<Task[]>(INITIAL_TASKS);
  const [memories] = useState<Memory[]>(INITIAL_MEMORIES);
  const [userName] = useState("Ali Rıza");
  
  // Dashboard State
  const [currentDate, setCurrentDate] = useState(new Date());
  const [locationName, setLocationName] = useState("İstanbul, Kadıköy");
  const [currentQuote, setCurrentQuote] = useState(QUOTES[0]);
  
  // Voice State
  const [isListening, setIsListening] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);

  useEffect(() => {
    // Clock Timer
    const timer = setInterval(() => setCurrentDate(new Date()), 60000);
    return () => clearInterval(timer);
  }, []);

  // Update Quote when returning to dashboard
  useEffect(() => {
    if (view === 'dashboard') {
      const randomQuote = QUOTES[Math.floor(Math.random() * QUOTES.length)];
      setCurrentQuote(randomQuote);
    }
  }, [view]);

  // Handle "Contacted" action
  const updateContactDate = (id: string) => {
    setContacts(prev => prev.map(c => 
      c.id === id ? { ...c, lastContactDate: new Date().toISOString().split('T')[0] } : c
    ));
  };

  // Handle Task Completion
  const toggleTask = (id: string) => {
    setTasks(prev => prev.map(t => 
      t.id === id ? { ...t, isCompleted: !t.isCompleted } : t
    ));
  };

  // Voice Command Logic
  const handleVoiceCommand = () => {
    if (!('webkitSpeechRecognition' in window) && !('SpeechRecognition' in window)) {
      alert("Tarayıcınız sesli komut özelliğini desteklemiyor.");
      return;
    }

    // @ts-ignore
    const recognition = new (window.SpeechRecognition || window.webkitSpeechRecognition)();
    recognition.lang = 'tr-TR';
    recognition.continuous = false;
    recognition.interimResults = false;

    recognition.onstart = () => setIsListening(true);
    
    recognition.onresult = async (event: any) => {
      const text = event.results[0][0].transcript;
      setIsListening(false);
      setIsProcessing(true);
      
      try {
        const newTaskData = await parseTaskFromVoice(text);
        if (newTaskData && newTaskData.title) {
          const newTask: Task = {
            id: Date.now().toString(),
            title: newTaskData.title,
            date: newTaskData.date || 'Belirtilmedi',
            type: newTaskData.type || 'general',
            isCompleted: false
          };
          setTasks(prev => [...prev, newTask]);
        }
      } catch (error) {
        alert("Sesli komut anlaşılamadı.");
      } finally {
        setIsProcessing(false);
      }
    };

    recognition.onerror = () => {
      setIsListening(false);
      setIsProcessing(false);
    };

    recognition.onend = () => setIsListening(false);

    recognition.start();
  };

  const renderDashboard = () => {
    const incompleteTasks = tasks.filter(t => !t.isCompleted);
    const completedTasks = tasks.filter(t => t.isCompleted);

    return (
      <div className="pb-24 bg-gray-50 min-h-screen">
        {/* Redesigned Header */}
        <header className="bg-indigo-600 pt-10 pb-10 px-6 rounded-b-[40px] text-white shadow-xl flex flex-col items-center justify-center relative overflow-hidden">
          {/* Background decoration */}
          <div className="absolute top-0 left-0 w-full h-full bg-[radial-gradient(circle_at_top_right,_var(--tw-gradient-stops))] from-indigo-500 via-indigo-600 to-indigo-700 opacity-50 pointer-events-none"></div>
          
          <div className="relative z-10 flex flex-col items-center">
            <h1 className="text-3xl font-extrabold tracking-widest mb-4">AKLINDA TUT</h1>
            
            <div className="bg-white/20 p-4 rounded-full backdrop-blur-sm shadow-inner mb-4 animate-pulse-slow">
              <ThinkingLogo size={56} className="text-white" />
            </div>

            <div className="text-center space-y-1">
              <div className="text-4xl font-bold">{currentDate.toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' })}</div>
              <div className="text-indigo-100 font-medium text-lg">{currentDate.toLocaleDateString('tr-TR', { weekday: 'long', day: 'numeric', month: 'long' })}</div>
              
              <div className="flex items-center justify-center text-indigo-200 text-sm mt-2 bg-indigo-800/30 px-3 py-1 rounded-full">
                <MapPin size={14} className="mr-1" />
                {locationName}
              </div>
            </div>
          </div>
        </header>

        {/* Content Section */}
        <div className="mt-6 px-6 space-y-6">
          
          {/* Quote Widget */}
          <div className="bg-white p-6 rounded-2xl shadow-lg border-l-4 border-indigo-500 flex flex-col items-center text-center">
            <p className="text-gray-700 italic text-lg font-serif">"{currentQuote}"</p>
            <div className="mt-2 w-8 h-1 bg-indigo-200 rounded-full"></div>
          </div>

          <div className="flex justify-between items-end pt-2">
             <h2 className="text-xl font-bold text-gray-800">Aklında Tut</h2>
             <button 
                onClick={handleVoiceCommand}
                disabled={isProcessing}
                className={`flex items-center space-x-2 px-4 py-2 rounded-full font-medium transition ${
                  isListening ? 'bg-red-500 text-white animate-pulse' : 
                  isProcessing ? 'bg-gray-200 text-gray-500' : 'bg-indigo-100 text-indigo-700'
                }`}
             >
               {isListening ? <MicOff size={18} /> : <Mic size={18} />}
               <span className="text-sm">{isListening ? 'Dinliyor...' : isProcessing ? 'İşleniyor...' : 'Sesli Ekle'}</span>
             </button>
          </div>

          {/* Incomplete Tasks */}
          <div className="space-y-3">
             {incompleteTasks.length === 0 && (
               <div className="text-center py-8 text-gray-400">
                 <p>Yapılacak görev yok.</p>
               </div>
             )}
             {incompleteTasks.map((task) => (
              <div 
                key={task.id} 
                onClick={() => toggleTask(task.id)}
                className="bg-white p-4 rounded-xl shadow-sm border border-gray-100 flex items-center justify-between cursor-pointer active:scale-95 transition"
              >
                <div className="flex items-center space-x-3">
                  <div className={`p-2.5 rounded-full ${
                    task.type === 'medication' ? 'bg-pink-100 text-pink-600' : 
                    task.type === 'appointment' ? 'bg-blue-100 text-blue-600' : 'bg-orange-100 text-orange-600'
                  }`}>
                    {task.type === 'medication' ? <Pill size={20} /> : 
                     task.type === 'appointment' ? <CalendarDays size={20} /> : <CheckCircle2 size={20} />}
                  </div>
                  <div>
                    <h3 className="font-bold text-gray-900">{task.title}</h3>
                    <div className="flex items-center text-xs text-gray-500 mt-0.5">
                      <Clock size={12} className="mr-1" />
                      {task.date}
                    </div>
                  </div>
                </div>
                <div className="w-6 h-6 rounded-full border-2 border-gray-300"></div>
              </div>
            ))}
          </div>

          {/* Completed Tasks Header */}
          {completedTasks.length > 0 && (
            <div className="pt-4">
              <h3 className="text-sm font-bold text-gray-500 mb-3 uppercase tracking-wider">Tamamlananlar</h3>
              <div className="space-y-2 opacity-60">
                {completedTasks.map((task) => (
                  <div 
                    key={task.id} 
                    onClick={() => toggleTask(task.id)}
                    className="bg-gray-50 p-3 rounded-xl border border-gray-100 flex items-center justify-between cursor-pointer"
                  >
                    <div className="flex items-center space-x-3">
                      <div className="p-2 rounded-full bg-gray-200 text-gray-500">
                         <CheckCircle2 size={16} />
                      </div>
                      <span className="font-medium text-gray-500 line-through">{task.title}</span>
                    </div>
                    <CheckCircle2 size={20} className="text-green-500" />
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    );
  };

  const renderMemories = () => (
    <div className="p-4 pb-24 space-y-6">
      <h2 className="text-2xl font-bold text-gray-900">Anılar & Planlar</h2>
      
      <div className="space-y-6">
        <div>
          <h3 className="text-lg font-bold text-indigo-700 mb-3 flex items-center"><MapPin size={20} className="mr-2"/>Gezip Gördüğüm Yerler</h3>
          <div className="grid gap-4">
            {memories.filter(m => m.type === 'visited').map(m => (
              <div key={m.id} className="bg-white rounded-2xl overflow-hidden shadow-md">
                <img src={m.imageUrl} alt={m.title} className="w-full h-32 object-cover" />
                <div className="p-4">
                  <h4 className="font-bold text-gray-900">{m.title}</h4>
                  <p className="text-gray-600 text-sm mt-1">{m.description}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div>
          <h3 className="text-lg font-bold text-green-700 mb-3 flex items-center"><MapPin size={20} className="mr-2"/>Gidilecek Yerler</h3>
          <div className="grid gap-4">
            {memories.filter(m => m.type === 'wishlist').map(m => (
              <div key={m.id} className="bg-white rounded-2xl overflow-hidden shadow-md border-2 border-dashed border-gray-200">
                <img src={m.imageUrl} alt={m.title} className="w-full h-32 object-cover opacity-80" />
                <div className="p-4">
                  <h4 className="font-bold text-gray-900">{m.title}</h4>
                  <p className="text-gray-600 text-sm mt-1">{m.description}</p>
                </div>
              </div>
            ))}
            <button className="flex items-center justify-center p-4 border-2 border-dashed border-gray-300 rounded-2xl text-gray-500 hover:bg-gray-50">
              <Plus size={24} className="mr-2" /> Yeni Hedef Ekle
            </button>
          </div>
        </div>
      </div>
    </div>
  );

  const renderHealth = () => (
    <div className="p-4 pb-24 space-y-6">
      <h2 className="text-2xl font-bold text-gray-900">Sağlık Takibi</h2>
      
      {/* Vitals Grid */}
      <div className="grid grid-cols-3 gap-3">
        <div className="bg-white p-3 rounded-2xl shadow-sm border border-orange-100 flex flex-col items-center justify-center text-center">
            <div className="bg-orange-100 p-2 rounded-full text-orange-600 mb-2">
                <Flame size={20} />
            </div>
            <span className="text-xl font-bold text-gray-900">1250</span>
            <span className="text-xs text-gray-500">Kalori</span>
        </div>
        <div className="bg-white p-3 rounded-2xl shadow-sm border border-red-100 flex flex-col items-center justify-center text-center">
            <div className="bg-red-100 p-2 rounded-full text-red-600 mb-2">
                <Activity size={20} />
            </div>
            <span className="text-xl font-bold text-gray-900">72</span>
            <span className="text-xs text-gray-500">Nabız</span>
        </div>
        <div className="bg-white p-3 rounded-2xl shadow-sm border border-blue-100 flex flex-col items-center justify-center text-center">
            <div className="bg-blue-100 p-2 rounded-full text-blue-600 mb-2">
                <Droplets size={20} />
            </div>
            <span className="text-xl font-bold text-gray-900">%98</span>
            <span className="text-xs text-gray-500">SpO2</span>
        </div>
      </div>

      <div className="bg-gradient-to-br from-pink-500 to-rose-600 rounded-2xl p-6 text-white shadow-lg">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-xl font-bold">İlaç Vakti</h3>
            <p className="opacity-90">Tansiyon İlacı (5mg)</p>
          </div>
          <div className="bg-white/20 p-3 rounded-full backdrop-blur-md">
            <Pill size={32} />
          </div>
        </div>
        <div className="mt-4 bg-white/10 rounded-lg p-3 text-sm">
          Günde 1 kez, tok karnına.
        </div>
      </div>

      <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
        <h3 className="text-lg font-bold text-gray-800 mb-4 flex items-center"><Utensils size={20} className="mr-2 text-green-600"/> Diyet Programı</h3>
        <ul className="space-y-3">
          <li className="flex justify-between items-center border-b border-gray-50 pb-2">
            <span className="text-gray-600">Kahvaltı</span>
            <span className="font-medium text-gray-900">Yulaf ezmesi, ceviz</span>
          </li>
          <li className="flex justify-between items-center border-b border-gray-50 pb-2">
            <span className="text-gray-600">Öğle</span>
            <span className="font-medium text-gray-900">Izgara tavuk, salata</span>
          </li>
          <li className="flex justify-between items-center">
            <span className="text-gray-600">Akşam</span>
            <span className="font-medium text-gray-900">Sebze çorbası</span>
          </li>
        </ul>
      </div>
    </div>
  );

  return (
    <div className="bg-gray-50 min-h-screen font-sans text-gray-900">
      <main className="max-w-md mx-auto bg-white min-h-screen shadow-2xl relative">
        {view === 'dashboard' && renderDashboard()}
        {view === 'relationships' && <RelationshipManager contacts={contacts} onUpdateContact={updateContactDate} />}
        {view === 'health' && renderHealth()}
        {view === 'memories' && renderMemories()}
        {view === 'safety' && <SafetyMode userName={userName} contacts={contacts} />}
      </main>
      <Navigation currentView={view} setView={setView} />
    </div>
  );
}