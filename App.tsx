import React, { useState, useEffect, useRef } from 'react';
import { Message, SavedInsight } from './types';
import { getGeminiResponse, generateSpeech } from './services/gemini';
import { WeatherWidget } from './components/WeatherWidget';
import { OfflineNotice } from './components/OfflineNotice';
import { LandingPage } from './components/LandingPage';
import { LoginPage } from './components/LoginPage';
import { 
  Send, 
  Image as ImageIcon, 
  Leaf, 
  BookOpen, 
  Menu, 
  X,
  MessageCircle,
  FileText,
  User,
  Mail,
  ArrowRight,
  ExternalLink,
  Mic,
  Volume2,
  VolumeX,
  Bookmark,
  BookmarkCheck,
  Trash2,
  Search,
  Camera,
  Scan,
  LogOut,
  Languages,
  ChevronDown,
  Settings,
  Bug,
  ChevronRight,
  Sparkles,
  Scissors,
  MapPin,
  Sprout,
  Save,
  Globe,
  Info,
  CheckCircle2,
  Plus
} from 'lucide-react';

// Audio Helpers
function decode(base64: string) {
  const binaryString = atob(base64);
  const len = binaryString.length;
  const bytes = new Uint8Array(len);
  for (let i = 0; i < len; i++) {
    bytes[i] = binaryString.charCodeAt(i);
  }
  return bytes;
}

async function decodeAudioData(
  data: Uint8Array,
  ctx: AudioContext,
  sampleRate: number,
  numChannels: number,
): Promise<AudioBuffer> {
  const dataInt16 = new Int16Array(data.buffer);
  const frameCount = dataInt16.length / numChannels;
  const buffer = ctx.createBuffer(numChannels, frameCount, sampleRate);

  for (let channel = 0; channel < numChannels; channel++) {
    const channelData = buffer.getChannelData(channel);
    for (let i = 0; i < frameCount; i++) {
      channelData[i] = dataInt16[i * numChannels + channel] / 32768.0;
    }
  }
  return buffer;
}

const LANGUAGES = [
  { name: 'English', code: 'en-US' },
  { name: 'Hindi (हिन्दी)', code: 'hi-IN' },
  { name: 'Telugu (తెలుగు)', code: 'te-IN' },
  { name: 'Tamil (தமிழ்)', code: 'ta-IN' },
  { name: 'Marathi (మరాठी)', code: 'mr-IN' },
];

interface UserProfile {
  name: string;
  email: string;
  location?: string;
  farmType?: string;
  primaryCrop?: string;
}

const App: React.FC = () => {
  const [view, setView] = useState<'landing' | 'login' | 'app'>('landing');
  const [user, setUser] = useState<UserProfile | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [selectedImages, setSelectedImages] = useState<string[]>([]);
  const [uploadProgress, setUploadProgress] = useState<number>(0);
  const [isProcessingImages, setIsProcessingImages] = useState(false);
  const [activeTab, setActiveTab] = useState<'chat' | 'knowledge' | 'schemes' | 'saved'>('chat');
  const [knowledgeSubTab, setKnowledgeSubTab] = useState<'crops' | 'weeds'>('crops');
  const [isListening, setIsListening] = useState(false);
  const [autoSpeak, setAutoSpeak] = useState(true);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [savedInsights, setSavedInsights] = useState<SavedInsight[]>([]);
  const [cropSearchQuery, setCropSearchQuery] = useState('');
  const [showCamera, setShowCamera] = useState(false);
  const [showProfileModal, setShowProfileModal] = useState(false);
  const [selectedLanguage, setSelectedLanguage] = useState(LANGUAGES[0]);
  const [showLangMenu, setShowLangMenu] = useState(false);
  const [selectedCropIssues, setSelectedCropIssues] = useState<any>(null);
  
  const scrollRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const recognitionRef = useRef<any>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const currentAudioSourceRef = useRef<AudioBufferSourceNode | null>(null);

  const initialWelcome = {
    id: '1',
    role: 'assistant' as const,
    content: "Welcome! I'm your KrishiSahay assistant. How can I help your farm thrive today? You can ask for mandi prices, diagnose crop issues with multiple photos for comparison, or learn about organic fertilizers.",
    timestamp: Date.now()
  };

  const weedData = [
    {
      title: 'Nutgrass',
      scientific: 'Cyperus rotundus',
      info: 'One of the most persistent weeds. Competes heavily for nutrients and water.',
      img: 'https://images.unsplash.com/photo-1599059021750-82716ae2b661?auto=format&fit=crop&q=80&w=400',
      sourceUrl: 'https://en.wikipedia.org/wiki/Cyperus_rotundus',
      issues: [{ name: 'Competition', desc: 'Drains soil nitrogen rapidly, reducing crop yield by up to 40%.', img: 'https://images.unsplash.com/photo-1599059021750-82716ae2b661?auto=format&fit=crop&q=80&w=400' }]
    },
    {
      title: 'Parthenium',
      scientific: 'Parthenium hysterophorus',
      info: 'Invasive weed causing allergies and crop displacement. Also known as "Gajar Ghas".',
      img: 'https://images.unsplash.com/photo-1596708051770-492723364f7b?auto=format&fit=crop&q=80&w=400',
      sourceUrl: 'https://en.wikipedia.org/wiki/Parthenium_hysterophorus',
      issues: [{ name: 'Allergy Warning', desc: 'Can cause skin irritation and respiratory issues to workers.', img: 'https://images.unsplash.com/photo-1596708051770-492723364f7b?auto=format&fit=crop&q=80&w=400' }]
    },
    {
      title: 'Pigweed',
      scientific: 'Amaranthus retroflexus',
      info: 'Fast-growing summer weed that can produce over 100,000 seeds per plant.',
      img: 'https://images.unsplash.com/photo-1471193945509-9ad0617afabf?auto=format&fit=crop&q=80&w=400',
      sourceUrl: 'https://en.wikipedia.org/wiki/Amaranthus_retroflexus',
      issues: [{ name: 'Rapid Spreading', desc: 'Seeds survive in soil for decades, making it hard to eliminate.', img: 'https://images.unsplash.com/photo-1471193945509-9ad0617afabf?auto=format&fit=crop&q=80&w=400' }]
    },
    {
      title: 'Lantana',
      scientific: 'Lantana camara',
      info: 'Highly invasive shrub that can take over pastures and forest edges.',
      img: 'https://images.unsplash.com/photo-1592841604418-b58f9df07973?auto=format&fit=crop&q=80&w=400',
      sourceUrl: 'https://en.wikipedia.org/wiki/Lantana_camara',
      issues: [{ name: 'Toxicity', desc: 'Berries and leaves are toxic to cattle and sheep.', img: 'https://images.unsplash.com/photo-1592841604418-b58f9df07973?auto=format&fit=crop&q=80&w=400' }]
    }
  ];

  const cropData = [
    { 
      title: 'Wheat', 
      scientific: 'Triticum', 
      info: 'Main winter crop in northern India. Sensitive to late-season heat.', 
      img: 'https://images.unsplash.com/photo-1574323347407-f5e1ad6d020b?auto=format&fit=crop&q=80&w=400',
      sourceUrl: 'https://en.wikipedia.org/wiki/Wheat',
      issues: [{ name: 'Wheat Rust', desc: 'Fungal leaf spots causing yield loss.', img: 'https://images.unsplash.com/photo-1574323347407-f5e1ad6d020b?auto=format&fit=crop&q=80&w=400' }] 
    },
    { 
      title: 'Rice', 
      scientific: 'Oryza sativa', 
      info: 'Water-intensive staple crop. Requires flooded fields in early stages.', 
      img: 'https://images.unsplash.com/photo-1536332158872-466d7348e894?auto=format&fit=crop&q=80&w=400',
      sourceUrl: 'https://en.wikipedia.org/wiki/Rice',
      issues: [{ name: 'Blast Disease', desc: 'Diamond lesions on leaves and neck rot.', img: 'https://images.unsplash.com/photo-1536332158872-466d7348e894?auto=format&fit=crop&q=80&w=400' }] 
    },
    {
      title: 'Maize',
      scientific: 'Zea mays',
      info: 'Versatile crop used for food, fodder, and fuel.',
      img: 'https://images.unsplash.com/photo-1597916829826-02e5bb4c54e0?auto=format&fit=crop&q=80&w=400',
      sourceUrl: 'https://en.wikipedia.org/wiki/Maize',
      issues: [{ name: 'Fall Armyworm', desc: 'Larvae that destroy leaf whorls and ears.', img: 'https://images.unsplash.com/photo-1597916829826-02e5bb4c54e0?auto=format&fit=crop&q=80&w=400' }]
    },
    {
      title: 'Potato',
      scientific: 'Solanum tuberosum',
      info: 'Key tuber crop grown in well-drained, loose soils.',
      img: 'https://images.unsplash.com/photo-1518977676601-b53f02bad67b?auto=format&fit=crop&q=80&w=400',
      sourceUrl: 'https://en.wikipedia.org/wiki/Potato',
      issues: [{ name: 'Late Blight', desc: 'Dark, water-soaked patches on leaves and tubers.', img: 'https://images.unsplash.com/photo-1518977676601-b53f02bad67b?auto=format&fit=crop&q=80&w=400' }]
    },
    {
      title: 'Cotton',
      scientific: 'Gossypium',
      info: 'Major fiber crop. Highly sensitive to pest infestations like bollworms.',
      img: 'https://images.unsplash.com/photo-1615485290382-441e4d019cb0?auto=format&fit=crop&q=80&w=400',
      sourceUrl: 'https://en.wikipedia.org/wiki/Cotton',
      issues: [{ name: 'Pink Bollworm', desc: 'Pest that feeds inside flowers and bolls.', img: 'https://images.unsplash.com/photo-1615485290382-441e4d019cb0?auto=format&fit=crop&q=80&w=400' }]
    },
    {
      title: 'Tomato',
      scientific: 'Solanum lycopersicum',
      info: 'Popular vegetable crop requiring consistent watering and support.',
      img: 'https://images.unsplash.com/photo-1592841604418-b58f9df07973?auto=format&fit=crop&q=80&w=400',
      sourceUrl: 'https://en.wikipedia.org/wiki/Tomato',
      issues: [{ name: 'Leaf Curl Virus', desc: 'Stunted growth and curled leaves caused by whiteflies.', img: 'https://images.unsplash.com/photo-1592841604418-b58f9df07973?auto=format&fit=crop&q=80&w=400' }]
    }
  ];

  const schemesData = [
    { id: 'pm-kisan', name: 'PM-Kisan Samman Nidhi', desc: 'Annual income support of ₹6,000 for small and marginal farmers.', link: 'https://pmkisan.gov.in/', category: 'Direct Income' },
    { id: 'pmfby', name: 'PM Fasal Bima Yojana', desc: 'Crop insurance against natural calamities, pests, and diseases.', link: 'https://pmfby.gov.in/', category: 'Insurance' },
    { id: 'shc', name: 'Soil Health Card Scheme', desc: 'Provides farmers with recommendations on soil nutrient requirements.', link: 'https://www.soilhealth.dac.gov.in/', category: 'Support' },
    { id: 'enam', name: 'e-NAM (National Agriculture Market)', desc: 'Electronic trading portal for better price discovery of produce.', link: 'https://www.enam.gov.in/', category: 'Market' },
    { id: 'pmksy', name: 'PM Krishi Sinchai Yojana', desc: 'Financial assistance for efficient micro-irrigation systems.', link: 'https://pmksy.gov.in/', category: 'Irrigation' },
    { id: 'kcc', name: 'Kisan Credit Card (KCC)', desc: 'Short-term credit for crop cultivation and post-harvest expenses.', link: 'https://www.myscheme.gov.in/schemes/kcc', category: 'Credit' }
  ];

  useEffect(() => {
    const savedUser = localStorage.getItem('krishisahay_user');
    if (savedUser) {
      setUser(JSON.parse(savedUser));
      setView('app');
    }
    const storedInsights = localStorage.getItem('krishisahay_insights');
    if (storedInsights) setSavedInsights(JSON.parse(storedInsights));
    if (messages.length === 0) setMessages([initialWelcome]);
  }, []);

  useEffect(() => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (SpeechRecognition) {
      const recognition = new SpeechRecognition();
      recognition.continuous = false;
      recognition.interimResults = false;
      recognition.lang = selectedLanguage.code;
      recognition.onstart = () => setIsListening(true);
      recognition.onend = () => setIsListening(false);
      recognition.onresult = (event: any) => {
        const transcript = event.results[0][0].transcript;
        setInput(prev => prev + (prev ? ' ' : '') + transcript);
      };
      recognitionRef.current = recognition;
    }
  }, [selectedLanguage]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isLoading]);

  const handleSendMessage = async (e?: React.FormEvent) => {
    e?.preventDefault();
    if ((!input.trim() && selectedImages.length === 0) || isLoading) return;
    
    const userMsg: Message = {
      id: Date.now().toString(),
      role: 'user',
      content: input || (selectedImages.length > 0 ? `Diagnosing ${selectedImages.length} images...` : ""),
      images: selectedImages.length > 0 ? [...selectedImages] : undefined,
      timestamp: Date.now(),
    };

    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setSelectedImages([]);
    setUploadProgress(0);
    setIsLoading(true);

    try {
      const response = await getGeminiResponse(userMsg.content, messages, userMsg.images, selectedLanguage.name);
      const assistantMsg: Message = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: response.text,
        sources: response.sources,
        timestamp: Date.now(),
      };
      setMessages(prev => [...prev, assistantMsg]);
      if (autoSpeak) {
        const audioData = await generateSpeech(response.text);
        if (audioData) playAudio(audioData);
      }
    } catch (error) {
      setMessages(prev => [...prev, {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: "I encountered an error. Please check your internet connection and try again.",
        timestamp: Date.now(),
      }]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;

    setIsProcessingImages(true);
    setUploadProgress(0);

    const readFiles = async (file: File, index: number): Promise<string> => {
      return new Promise((resolve) => {
        const reader = new FileReader();
        reader.onloadend = () => {
          const progress = Math.round(((index + 1) / files.length) * 100);
          setUploadProgress(progress);
          resolve(reader.result as string);
        };
        reader.readAsDataURL(file);
      });
    };

    const results: string[] = [];
    for (let i = 0; i < files.length; i++) {
      const dataUrl = await readFiles(files[i], i);
      results.push(dataUrl);
    }
    
    setSelectedImages(prev => [...prev, ...results]);
    setIsProcessingImages(false);
    setTimeout(() => setUploadProgress(0), 1000);
  };

  const removeSelectedImage = (index: number) => {
    setSelectedImages(prev => prev.filter((_, i) => i !== index));
  };

  const toggleSaveInsight = (msg: Message) => {
    const isAlreadySaved = savedInsights.some(i => i.content === msg.content);
    if (isAlreadySaved) {
      const next = savedInsights.filter(i => i.content !== msg.content);
      setSavedInsights(next);
      localStorage.setItem('krishisahay_insights', JSON.stringify(next));
    } else {
      const newInsight: SavedInsight = {
        id: Date.now().toString(),
        title: msg.content.split('\n')[0].substring(0, 50) + '...',
        content: msg.content,
        timestamp: Date.now(),
        sources: msg.sources
      };
      const next = [...savedInsights, newInsight];
      setSavedInsights(next);
      localStorage.setItem('krishisahay_insights', JSON.stringify(next));
    }
  };

  const handleUpdateProfile = (profile: UserProfile) => {
    setUser(profile);
    localStorage.setItem('krishisahay_user', JSON.stringify(profile));
    setShowProfileModal(false);
  };

  const handleLogout = () => {
    localStorage.removeItem('krishisahay_user');
    setUser(null);
    setView('landing');
    setShowProfileModal(false);
  };

  const stopCurrentAudio = () => {
    if (currentAudioSourceRef.current) {
      try { currentAudioSourceRef.current.stop(); } catch (e) {}
      currentAudioSourceRef.current = null;
    }
    setIsSpeaking(false);
  };

  const playAudio = async (base64Audio: string) => {
    stopCurrentAudio();
    if (!audioContextRef.current) {
      audioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });
    }
    const ctx = audioContextRef.current;
    const audioBytes = decode(base64Audio);
    const audioBuffer = await decodeAudioData(audioBytes, ctx, 24000, 1);
    const source = ctx.createBufferSource();
    source.buffer = audioBuffer;
    source.connect(ctx.destination);
    source.onended = () => setIsSpeaking(false);
    source.start();
    currentAudioSourceRef.current = source;
    setIsSpeaking(true);
  };

  const toggleListening = () => {
    if (!recognitionRef.current) return alert("Speech recognition not supported.");
    if (isListening) recognitionRef.current.stop();
    else recognitionRef.current.start();
  };

  const startCamera = async () => {
    setShowCamera(true);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } });
      if (videoRef.current) videoRef.current.srcObject = stream;
    } catch (err) {
      alert("Could not access camera.");
      setShowCamera(false);
    }
  };

  const stopCamera = () => {
    if (videoRef.current?.srcObject) {
      (videoRef.current.srcObject as MediaStream).getTracks().forEach(t => t.stop());
    }
    setShowCamera(false);
  };

  const capturePhoto = () => {
    if (videoRef.current && canvasRef.current) {
      const canvas = canvasRef.current;
      canvas.width = videoRef.current.videoWidth;
      canvas.height = videoRef.current.videoHeight;
      canvas.getContext('2d')?.drawImage(videoRef.current, 0, 0);
      const dataUrl = canvas.toDataURL('image/jpeg');
      setSelectedImages(prev => [...prev, dataUrl]);
      // Keep camera open to allow multiple captures
    }
  };

  if (view === 'landing') return <LandingPage onEnter={() => setView('login')} />;
  if (view === 'login') return <LoginPage onLogin={(u) => { setUser(u); setView('app'); }} onBack={() => setView('landing')} />;

  const filteredCrops = cropData.filter(crop => 
    crop.title.toLowerCase().includes(cropSearchQuery.toLowerCase()) || 
    crop.scientific.toLowerCase().includes(cropSearchQuery.toLowerCase())
  );

  const filteredWeeds = weedData.filter(weed => 
    weed.title.toLowerCase().includes(cropSearchQuery.toLowerCase()) || 
    weed.scientific.toLowerCase().includes(cropSearchQuery.toLowerCase())
  );

  return (
    <div className="flex h-screen bg-[#F8FAF5] overflow-hidden text-slate-800">
      <aside 
        className={`fixed inset-y-0 left-0 z-50 w-72 bg-white border-r border-slate-100 transition-transform duration-300 transform ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full'} lg:relative lg:translate-x-0 flex flex-col`}
        aria-label="Primary Navigation"
      >
        <div className="p-8 flex items-center gap-3 border-b border-slate-50">
          <div className="bg-emerald-600 p-2.5 rounded-2xl text-white shadow-xl shadow-emerald-100">
            <Leaf size={24} />
          </div>
          <span className="font-black text-2xl tracking-tighter text-slate-900">KrishiSahay</span>
          <button onClick={() => setIsSidebarOpen(false)} className="lg:hidden ml-auto p-2 text-slate-400" aria-label="Close menu"><X size={20} /></button>
        </div>

        <nav className="flex-1 p-4 space-y-1.5 overflow-y-auto custom-scrollbar" role="tablist">
          <button role="tab" aria-selected={activeTab === 'chat'} onClick={() => setActiveTab('chat')} className={`w-full flex items-center gap-3.5 px-5 py-4 rounded-2xl transition-all font-bold text-sm ${activeTab === 'chat' ? 'bg-emerald-50 text-emerald-700 shadow-sm shadow-emerald-50/50' : 'text-slate-500 hover:bg-slate-50'}`}><MessageCircle size={20} /> AI Assistant</button>
          <button role="tab" aria-selected={activeTab === 'knowledge'} onClick={() => setActiveTab('knowledge')} className={`w-full flex items-center gap-3.5 px-5 py-4 rounded-2xl transition-all font-bold text-sm ${activeTab === 'knowledge' ? 'bg-emerald-50 text-emerald-700 shadow-sm shadow-emerald-50/50' : 'text-slate-500 hover:bg-slate-50'}`}><BookOpen size={20} /> Knowledge Hub</button>
          <button role="tab" aria-selected={activeTab === 'schemes'} onClick={() => setActiveTab('schemes')} className={`w-full flex items-center gap-3.5 px-5 py-4 rounded-2xl transition-all font-bold text-sm ${activeTab === 'schemes' ? 'bg-emerald-50 text-emerald-700 shadow-sm shadow-emerald-50/50' : 'text-slate-500 hover:bg-slate-50'}`}><FileText size={20} /> Govt Schemes</button>
          <button role="tab" aria-selected={activeTab === 'saved'} onClick={() => setActiveTab('saved')} className={`w-full flex items-center gap-3.5 px-5 py-4 rounded-2xl transition-all font-bold text-sm ${activeTab === 'saved' ? 'bg-emerald-50 text-emerald-700 shadow-sm shadow-emerald-50/50' : 'text-slate-500 hover:bg-slate-50'}`}><Bookmark size={20} /> Saved Insights</button>
          <div className="pt-8 px-4">
            <p className="text-[11px] font-black text-slate-300 uppercase tracking-[0.2em] mb-4">Diagnostics</p>
            <button onClick={() => { setActiveTab('chat'); startCamera(); }} className="w-full flex items-center justify-center gap-2 px-5 py-4 bg-emerald-600 text-white rounded-2xl font-black text-xs uppercase tracking-widest shadow-xl shadow-emerald-100 hover:bg-emerald-700 hover:-translate-y-0.5 transition-all active:scale-95"><Camera size={18} /> New Scan</button>
          </div>
        </nav>

        <div className="p-6 border-t border-slate-50">
          <button onClick={() => setShowProfileModal(true)} className="w-full flex items-center gap-3 p-3.5 bg-slate-50 rounded-2xl border border-slate-100 hover:border-emerald-200 transition-all text-left">
            <div className="w-10 h-10 rounded-xl bg-white border border-slate-100 flex items-center justify-center text-emerald-600 shrink-0"><User size={20} /></div>
            <div className="min-w-0">
              <p className="text-xs font-black text-slate-900 truncate">{user?.name || 'Farmer Guest'}</p>
              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-tighter truncate">{user?.farmType || 'Crop Specialist'}</p>
            </div>
            <ChevronRight size={14} className="ml-auto text-slate-300" />
          </button>
        </div>
      </aside>

      <main className="flex-1 flex flex-col min-w-0 relative">
        <header className="h-20 bg-white/80 backdrop-blur-md border-b border-slate-100 px-6 flex items-center justify-between sticky top-0 z-40">
          <div className="flex items-center gap-4">
            <button onClick={() => setIsSidebarOpen(true)} className="lg:hidden p-2.5 text-slate-400 hover:bg-slate-50 rounded-xl"><Menu size={24} /></button>
            <div className="flex flex-col">
              <h2 className="text-lg font-black text-slate-900" aria-live="polite">{activeTab === 'chat' ? 'Agri Assistant' : activeTab === 'knowledge' ? 'Knowledge Hub' : activeTab === 'schemes' ? 'Farmer Schemes' : 'Saved Advice'}</h2>
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></div>
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Active Diagnosis Mode</span>
              </div>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <button onClick={() => setShowLangMenu(!showLangMenu)} className="flex items-center gap-2 px-4 py-2.5 bg-slate-100 rounded-2xl text-[11px] font-black uppercase tracking-widest text-slate-600 hover:bg-slate-200 transition-colors"><Languages size={14} /> {selectedLanguage.name} <ChevronDown size={14} className={showLangMenu ? 'rotate-180' : ''} /></button>
            {showLangMenu && <div className="absolute right-6 top-16 mt-2 w-48 bg-white rounded-2xl shadow-2xl border border-slate-100 overflow-hidden py-1 z-50">{LANGUAGES.map(l => (<button key={l.code} onClick={() => { setSelectedLanguage(l); setShowLangMenu(false); }} className="w-full px-5 py-3.5 text-left text-xs font-bold text-slate-600 hover:bg-emerald-50 hover:text-emerald-700">{l.name}</button>))}</div>}
            <OfflineNotice />
          </div>
        </header>

        <div className="flex-1 overflow-hidden flex flex-col">
          {activeTab === 'chat' ? (
            <>
              <div ref={scrollRef} className="flex-1 overflow-y-auto p-6 space-y-8 custom-scrollbar bg-[#FDFDFD]">
                <div className="max-w-4xl mx-auto space-y-8">
                  <WeatherWidget />
                  {messages.map(m => (
                    <div key={m.id} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                      <div className={`max-w-[88%] lg:max-w-[80%] rounded-3xl p-5 shadow-sm relative group ${m.role === 'user' ? 'bg-emerald-600 text-white rounded-tr-none shadow-emerald-100' : 'bg-white border border-slate-100 text-slate-800 rounded-tl-none'}`}>
                        {m.images && m.images.length > 0 && (
                          <div className={`grid gap-2 mb-4 ${m.images.length === 1 ? 'grid-cols-1' : 'grid-cols-2'}`}>
                            {m.images.map((img, i) => (
                              <img key={i} src={img} className="w-full h-auto rounded-2xl object-cover border-4 border-emerald-500/10 shadow-sm" alt="Scanned plant part" />
                            ))}
                          </div>
                        )}
                        <div className="prose prose-sm font-medium leading-relaxed whitespace-pre-wrap">{m.content}</div>
                        {m.sources && m.sources.length > 0 && (
                          <div className="mt-5 pt-4 border-t border-slate-50 flex flex-wrap gap-2">
                            {m.sources.map((s, i) => (<a key={i} href={s.uri} target="_blank" className="flex items-center gap-1.5 px-2.5 py-1.5 bg-slate-50 text-[10px] font-black uppercase rounded-lg border border-slate-100 hover:bg-emerald-50 hover:text-emerald-700 hover:border-emerald-200 transition-all">{s.title} <ExternalLink size={10} /></a>))}
                          </div>
                        )}
                        <div className="mt-3 flex items-center justify-between text-[10px]">
                          <span className={`font-bold uppercase tracking-widest ${m.role === 'user' ? 'text-white/60' : 'text-slate-300'}`}>{new Date(m.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                          {m.role === 'assistant' && (<div className="flex gap-1.5 opacity-0 group-hover:opacity-100 transition-opacity"><button onClick={async () => { const audio = await generateSpeech(m.content); if (audio) playAudio(audio); }} className="p-2 bg-emerald-50 text-emerald-600 rounded-xl hover:bg-emerald-600 hover:text-white transition-all"><Volume2 size={14} /></button><button onClick={() => toggleSaveInsight(m)} className="p-2 bg-slate-50 text-slate-400 rounded-xl hover:bg-amber-50 hover:text-amber-600 transition-all"><Bookmark size={14} /></button></div>)}
                        </div>
                      </div>
                    </div>
                  ))}
                  {isLoading && (<div className="flex justify-start"><div className="bg-white border border-slate-100 rounded-3xl px-6 py-4 flex items-center gap-3 shadow-sm"><div className="flex gap-1"><div className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-bounce" style={{animationDelay: '0s'}}></div><div className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-bounce" style={{animationDelay: '0.1s'}}></div><div className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-bounce" style={{animationDelay: '0.2s'}}></div></div><span className="text-[11px] font-black uppercase tracking-[0.2em] text-slate-400">Analysing Data</span></div></div>)}
                </div>
              </div>

              <div className="p-6 bg-white border-t border-slate-100">
                <div className="max-w-4xl mx-auto">
                  {isProcessingImages && uploadProgress > 0 && (
                    <div className="mb-4 bg-slate-50 border border-slate-200 rounded-2xl p-4 animate-in slide-in-from-bottom-2">
                       <div className="flex items-center justify-between mb-2">
                          <span className="text-xs font-black uppercase tracking-widest text-slate-400">Processing Media</span>
                          <span className="text-xs font-black text-emerald-600">{uploadProgress}%</span>
                       </div>
                       <div className="w-full bg-slate-200 h-1.5 rounded-full overflow-hidden">
                          <div className="bg-emerald-500 h-full transition-all duration-300" style={{ width: `${uploadProgress}%` }}></div>
                       </div>
                    </div>
                  )}

                  <form onSubmit={handleSendMessage} className="relative group">
                    {selectedImages.length > 0 && (
                      <div className="absolute -top-32 left-0 right-0 bg-white/80 backdrop-blur-md p-4 rounded-3xl shadow-2xl border border-slate-100 flex items-center gap-3 overflow-x-auto scrollbar-hide animate-in slide-in-from-bottom-4 z-10">
                        {selectedImages.map((img, idx) => (
                          <div key={idx} className="relative shrink-0 group/img">
                            <img src={img} className="w-20 h-20 rounded-2xl object-cover border-2 border-white shadow-md" />
                            <button 
                              type="button"
                              onClick={() => removeSelectedImage(idx)} 
                              className="absolute -top-2 -right-2 p-1 bg-red-500 text-white rounded-full shadow-lg opacity-0 group-hover/img:opacity-100 transition-opacity"
                            >
                              <X size={12} />
                            </button>
                          </div>
                        ))}
                        <button 
                          type="button" 
                          onClick={() => fileInputRef.current?.click()}
                          className="w-20 h-20 rounded-2xl border-2 border-dashed border-slate-200 flex flex-col items-center justify-center text-slate-300 hover:border-emerald-300 hover:text-emerald-500 transition-all bg-slate-50/50"
                        >
                          <Plus size={24} />
                          <span className="text-[9px] font-black uppercase tracking-widest mt-1">Add More</span>
                        </button>
                      </div>
                    )}
                    
                    <div className="flex items-end gap-3 bg-slate-50 rounded-[2.5rem] border border-slate-200 p-2 shadow-inner group-focus-within:border-emerald-300 transition-all relative">
                      <textarea rows={1} value={input} onChange={(e) => setInput(e.target.value)} placeholder="Ask about crops, pests, or market prices..." className="flex-1 bg-transparent border-none focus:ring-0 p-4 text-sm font-medium placeholder:text-slate-300 resize-none min-h-[56px] max-h-32 custom-scrollbar" onKeyDown={(e) => e.key === 'Enter' && !e.shiftKey && (e.preventDefault(), handleSendMessage())} />
                      <div className="flex items-center gap-1.5 px-2 pb-2">
                        <button type="button" onClick={() => fileInputRef.current?.click()} className="p-3 text-slate-400 hover:text-emerald-600 hover:bg-emerald-50 rounded-2xl transition-all" aria-label="Attach Photo"><ImageIcon size={22} /></button>
                        <button type="button" onClick={startCamera} className="p-3 text-slate-400 hover:text-emerald-600 hover:bg-emerald-50 rounded-2xl transition-all" aria-label="Take Photo"><Camera size={22} /></button>
                        <button type="button" onClick={toggleListening} className={`p-3 rounded-2xl transition-all ${isListening ? 'bg-red-500 text-white animate-pulse' : 'text-slate-400 hover:bg-slate-200'}`} aria-label="Voice Input"><Mic size={22} /></button>
                        <button type="submit" disabled={(!input.trim() && selectedImages.length === 0) || isLoading || isProcessingImages} className="bg-emerald-600 text-white p-4 rounded-3xl shadow-xl shadow-emerald-100 hover:bg-emerald-700 hover:scale-105 transition-all disabled:opacity-30 disabled:scale-100" aria-label="Send Message"><Send size={22} /></button>
                      </div>
                    </div>
                  </form>
                  <input type="file" ref={fileInputRef} className="hidden" accept="image/*" multiple onChange={handleImageUpload} />
                </div>
              </div>
            </>
          ) : activeTab === 'knowledge' ? (
            <div className="flex-1 overflow-y-auto p-8 custom-scrollbar">
              <div className="max-w-5xl mx-auto">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-12">
                  <div><h2 className="text-4xl font-black text-slate-900 tracking-tight mb-2">Knowledge Hub</h2><p className="text-slate-500 font-medium">Verified agricultural identification and protection guides.</p></div>
                  <div className="relative w-full max-w-sm"><Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} /><input type="text" placeholder="Search species..." value={cropSearchQuery} onChange={(e) => setCropSearchQuery(e.target.value)} className="w-full pl-12 pr-6 py-4 bg-white border border-slate-100 rounded-[2rem] shadow-sm focus:ring-2 focus:ring-emerald-500 outline-none transition-all font-bold text-sm" /></div>
                </div>
                <div className="flex gap-3 mb-10 overflow-x-auto pb-2 scrollbar-hide"><button onClick={() => setKnowledgeSubTab('crops')} className={`px-8 py-3 rounded-2xl text-xs font-black uppercase tracking-widest whitespace-nowrap transition-all ${knowledgeSubTab === 'crops' ? 'bg-emerald-600 text-white shadow-xl shadow-emerald-100' : 'bg-white text-slate-400 hover:bg-slate-50 border border-slate-100'}`}>Crop Protection</button><button onClick={() => setKnowledgeSubTab('weeds')} className={`px-8 py-3 rounded-2xl text-xs font-black uppercase tracking-widest whitespace-nowrap transition-all ${knowledgeSubTab === 'weeds' ? 'bg-emerald-600 text-white shadow-xl shadow-emerald-100' : 'bg-white text-slate-400 hover:bg-slate-50 border border-slate-100'}`}>Weed Control</button></div>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
                  {(knowledgeSubTab === 'crops' ? filteredCrops : filteredWeeds).map((item, i) => (
                    <div key={i} className="bg-white rounded-[3rem] border border-slate-50 shadow-sm overflow-hidden group hover:shadow-2xl hover:-translate-y-2 transition-all duration-500 flex flex-col">
                      <div className="h-56 overflow-hidden relative">
                        <img src={item.img} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700" alt={item.title} />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent"></div>
                        <div className="absolute bottom-6 left-6 text-white pr-4"><h4 className="text-xl font-black mb-1 leading-tight">{item.title}</h4><p className="text-[10px] font-bold uppercase tracking-widest text-white/70 italic">{item.scientific}</p></div>
                        {item.sourceUrl && (<a href={item.sourceUrl} target="_blank" rel="noopener noreferrer" className="absolute top-4 right-4 p-2.5 bg-white/20 backdrop-blur-md rounded-xl text-white hover:bg-emerald-600 transition-all shadow-lg" title="Open external source"><ExternalLink size={18} /></a>)}
                      </div>
                      <div className="p-8 flex-1 flex flex-col">
                        <p className="text-sm text-slate-500 font-medium leading-relaxed line-clamp-2 mb-8">{item.info}</p>
                        <div className="mt-auto space-y-3"><button onClick={() => setSelectedCropIssues({ ...item, type: knowledgeSubTab })} className="w-full flex items-center justify-center gap-2 py-4 bg-emerald-50 text-emerald-700 font-black text-[11px] uppercase tracking-[0.15em] rounded-2xl hover:bg-emerald-600 hover:text-white transition-all shadow-sm group">View Guide <ChevronRight size={14} className="group-hover:translate-x-1 transition-transform" /></button>{item.sourceUrl && (<a href={item.sourceUrl} target="_blank" rel="noopener noreferrer" className="w-full flex items-center justify-center gap-2 py-3 bg-slate-50 text-slate-400 font-bold text-[10px] uppercase tracking-widest rounded-xl hover:bg-slate-100 transition-all border border-slate-100">External Resource <ArrowRight size={12} /></a>)}</div>
                      </div>
                    </div>
                  ))}
                  {(knowledgeSubTab === 'crops' ? filteredCrops : filteredWeeds).length === 0 && (<div className="col-span-full py-20 text-center text-slate-400"><p className="text-lg font-bold">No results found for "{cropSearchQuery}"</p><p className="text-sm">Try searching for common names like 'Wheat' or 'Tomato'.</p></div>)}
                </div>
              </div>
            </div>
          ) : activeTab === 'schemes' ? (
            <div className="flex-1 overflow-y-auto p-8 custom-scrollbar">
              <div className="max-w-4xl mx-auto space-y-12">
                <div className="flex items-center gap-4 bg-emerald-600 p-8 rounded-[3rem] text-white shadow-2xl shadow-emerald-100"><div className="w-16 h-16 bg-white/20 rounded-3xl flex items-center justify-center backdrop-blur-md"><Globe size={32} /></div><div><h2 className="text-3xl font-black tracking-tight mb-1">Government Schemes</h2><p className="text-emerald-50 font-medium">Reliable information on active support programs for farmers.</p></div></div>
                <div className="grid gap-6">{schemesData.map((s) => (<div key={s.id} className="bg-white p-8 rounded-[2.5rem] border border-slate-100 shadow-sm flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6 hover:shadow-xl transition-all"><div className="flex-1"><div className="flex items-center gap-3 mb-3"><span className="px-2 py-1 bg-blue-50 text-blue-600 rounded-lg text-[10px] font-black uppercase tracking-widest border border-blue-100">{s.category}</span><h4 className="text-xl font-black text-slate-900">{s.name}</h4></div><p className="text-sm text-slate-500 font-medium">{s.desc}</p></div><div className="flex items-center gap-2 shrink-0"><button onClick={() => { setInput(`Tell me more about ${s.name} and the eligibility criteria.`); setActiveTab('chat'); handleSendMessage(); }} className="flex items-center gap-2 px-6 py-3.5 bg-emerald-50 text-emerald-700 rounded-2xl font-black text-xs uppercase tracking-widest border border-emerald-100 hover:bg-emerald-600 hover:text-white transition-all">Check Eligibility <ArrowRight size={16} /></button><a href={s.link} target="_blank" rel="noopener noreferrer" className="p-3.5 bg-slate-50 text-slate-400 rounded-2xl hover:bg-emerald-600 hover:text-white transition-all border border-slate-100 shadow-sm" title="Open External Portal"><ExternalLink size={20} /></a></div></div>))}</div>
                <div className="bg-amber-50 rounded-[2.5rem] p-8 border border-amber-100 flex items-start gap-4"><div className="bg-amber-100 p-3 rounded-2xl text-amber-700"><Info size={24} /></div><div><h4 className="font-black text-amber-900 mb-1">Official Resource Links</h4><p className="text-sm text-amber-700 font-medium leading-relaxed">The above portals are official government sources. Always ensure you are on a .gov.in domain when sharing sensitive personal information.</p></div></div>
              </div>
            </div>
          ) : (
            <div className="flex-1 overflow-y-auto p-8 custom-scrollbar">
              <div className="max-w-5xl mx-auto space-y-8">
                <div className="flex items-center justify-between mb-10"><h2 className="text-3xl font-black text-slate-900 tracking-tight">Saved Insights</h2><div className="px-5 py-2.5 bg-emerald-50 text-emerald-700 rounded-2xl text-[11px] font-black uppercase tracking-widest border border-emerald-100 shadow-sm" aria-live="polite">{savedInsights.length} Collected</div></div>
                {savedInsights.length === 0 ? (<div className="py-32 text-center"><div className="w-24 h-24 bg-slate-50 rounded-[2.5rem] border border-slate-100 flex items-center justify-center mx-auto mb-6 text-slate-200"><Bookmark size={40} /></div><h3 className="text-xl font-black text-slate-800 mb-2">No Saved Insights</h3><p className="text-sm text-slate-400 font-medium">Tap the bookmark icon on AI responses to keep them here for later.</p></div>) : (<div className="grid grid-cols-1 md:grid-cols-2 gap-8">{savedInsights.map(insight => (<div key={insight.id} className="bg-white rounded-[2.5rem] p-8 border border-slate-100 shadow-sm flex flex-col group hover:shadow-2xl transition-all"><div className="flex items-start justify-between mb-6"><span className="px-3 py-1 bg-emerald-50 text-emerald-600 rounded-lg text-[10px] font-black uppercase tracking-widest border border-emerald-100">{new Date(insight.timestamp).toLocaleDateString()}</span><button onClick={() => { const next = savedInsights.filter(i => i.id !== insight.id); setSavedInsights(next); localStorage.setItem('krishisahay_insights', JSON.stringify(next)); }} className="p-2 text-slate-300 hover:text-red-500 hover:bg-red-50 rounded-xl transition-all" aria-label="Delete Insight"><Trash2 size={16} /></button></div><h4 className="text-lg font-black text-slate-900 mb-3 truncate">{insight.title}</h4><p className="text-sm text-slate-500 font-medium leading-relaxed flex-1 line-clamp-4">{insight.content}</p><button onClick={() => { setActiveTab('chat'); setMessages(prev => [...prev, { id: Date.now().toString(), role: 'assistant', content: insight.content, timestamp: Date.now() }]); }} className="mt-8 w-full py-4 bg-slate-50 text-slate-600 font-black text-[11px] uppercase tracking-widest rounded-2xl hover:bg-emerald-600 hover:text-white transition-all shadow-sm">Restore to Chat</button></div>))}</div>)}
              </div>
            </div>
          )}
        </div>
      </main>

      {showCamera && (
        <div className="fixed inset-0 z-[100] bg-black flex flex-col animate-in fade-in duration-300" role="dialog" aria-modal="true" aria-label="Camera Scan">
          <div className="p-6 flex justify-between items-center text-white"><h3 className="font-black text-xl flex items-center gap-3 tracking-tight"><Scan size={28} className="text-emerald-500" /> CROP SCANNER</h3><button onClick={stopCamera} className="p-3 bg-white/10 rounded-2xl hover:bg-white/20 transition-all"><X size={28} /></button></div>
          <div className="flex-1 relative overflow-hidden flex items-center justify-center"><video ref={videoRef} autoPlay playsInline className="w-full h-full object-cover" /><div className="absolute inset-0 pointer-events-none flex items-center justify-center"><div className="w-72 h-72 border-2 border-dashed border-emerald-400 rounded-[3rem] relative animate-pulse shadow-[0_0_0_100vmax_rgba(0,0,0,0.6)]"><div className="absolute inset-0 bg-emerald-500/10"></div><div className="absolute -top-1 left-1/2 -translate-x-1/2 w-8 h-1 bg-emerald-500 rounded-full"></div></div></div></div>
          <div className="p-12 bg-zinc-950 border-t border-white/5 flex flex-col items-center gap-6">
            <div className="flex items-center gap-4">
               {selectedImages.length > 0 && (
                 <div className="flex -space-x-3 overflow-hidden">
                    {selectedImages.slice(-3).map((img, i) => (
                      <img key={i} src={img} className="w-12 h-12 rounded-full border-2 border-zinc-950 object-cover" />
                    ))}
                    {selectedImages.length > 3 && (
                      <div className="w-12 h-12 rounded-full bg-zinc-800 border-2 border-zinc-950 flex items-center justify-center text-[10px] font-black text-white">+{selectedImages.length - 3}</div>
                    )}
                 </div>
               )}
            </div>
            <div className="flex items-center gap-8">
               <button onClick={capturePhoto} className="w-24 h-24 bg-emerald-600 rounded-full border-8 border-zinc-900 shadow-2xl active:scale-90 transition-all flex items-center justify-center text-white group" aria-label="Capture Photo"><Camera size={36} className="group-hover:scale-110 transition-transform" /></button>
               {selectedImages.length > 0 && (
                  <button onClick={stopCamera} className="w-16 h-16 bg-white/10 text-white rounded-full flex items-center justify-center hover:bg-emerald-500 transition-all" aria-label="Finish Scanning"><CheckCircle2 size={32} /></button>
               )}
            </div>
          </div>
          <canvas ref={canvasRef} className="hidden" />
        </div>
      )}

      {showProfileModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-6 animate-in fade-in duration-200" role="dialog" aria-modal="true" aria-labelledby="p-title">
          <div className="absolute inset-0 bg-slate-900/70 backdrop-blur-sm" onClick={() => setShowProfileModal(false)}></div>
          <div className="relative w-full max-w-lg bg-white rounded-[3rem] shadow-2xl overflow-hidden animate-in zoom-in duration-300">
            <div className="p-8 border-b border-slate-100 flex items-center justify-between bg-emerald-600 text-white shadow-lg"><div className="flex items-center gap-4"><div className="p-3 bg-white/20 rounded-2xl"><User size={24} /></div><div><h3 id="p-title" className="text-2xl font-black leading-tight">Farmer Profile</h3><p className="text-emerald-100 text-sm font-medium">Personalize your farming advice</p></div></div><button onClick={() => setShowProfileModal(false)} className="p-2.5 hover:bg-white/20 rounded-xl transition-all"><X size={24} /></button></div>
            <div className="p-8 space-y-6"><div className="space-y-4"><div className="space-y-1.5"><label htmlFor="pf-name" className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Full Name</label><input id="pf-name" type="text" value={user?.name || ''} onChange={(e) => setUser(p => p ? {...p, name: e.target.value} : null)} className="w-full px-5 py-4 bg-slate-50 border border-slate-200 rounded-2xl focus:ring-2 focus:ring-emerald-500 outline-none text-sm font-bold shadow-inner" /></div><div className="grid grid-cols-2 gap-4"><div className="space-y-1.5"><label htmlFor="pf-loc" className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Location</label><input id="pf-loc" type="text" value={user?.location || ''} onChange={(e) => setUser(p => p ? {...p, location: e.target.value} : null)} className="w-full px-5 py-4 bg-slate-50 border border-slate-200 rounded-2xl focus:ring-2 focus:ring-emerald-500 outline-none text-sm font-bold shadow-inner" /></div><div className="space-y-1.5"><label htmlFor="pf-crop" className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Main Crop</label><input id="pf-crop" type="text" value={user?.primaryCrop || ''} onChange={(e) => setUser(p => p ? {...p, primaryCrop: e.target.value} : null)} className="w-full px-5 py-4 bg-slate-50 border border-slate-200 rounded-2xl focus:ring-2 focus:ring-emerald-500 outline-none text-sm font-bold shadow-inner" /></div></div></div><div className="pt-6 flex gap-3"><button onClick={() => handleUpdateProfile(user!)} className="flex-1 py-4.5 bg-emerald-600 text-white text-xs font-black uppercase tracking-widest rounded-2xl shadow-xl shadow-emerald-100 hover:bg-emerald-700 transition-all flex items-center justify-center gap-2"><Save size={18} /> Save Settings</button><button onClick={handleLogout} className="px-6 py-4.5 bg-red-50 text-red-600 rounded-2xl font-black text-xs uppercase tracking-widest hover:bg-red-600 hover:text-white transition-all"><LogOut size={18} /></button></div></div>
          </div>
        </div>
      )}

      {selectedCropIssues && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-6 animate-in fade-in duration-200" role="dialog" aria-modal="true" aria-labelledby="gi-title">
          <div className="absolute inset-0 bg-slate-900/80 backdrop-blur-md" onClick={() => setSelectedCropIssues(null)}></div>
          <div className="relative w-full max-w-4xl bg-white rounded-[3rem] shadow-2xl overflow-hidden flex flex-col max-h-[90vh] animate-in slide-in-from-bottom-10 duration-500">
            <div className="p-8 border-b border-slate-100 flex items-center justify-between bg-emerald-600 text-white shadow-lg"><h3 id="gi-title" className="text-2xl font-black leading-tight flex items-center gap-3"><Bug size={24} /> {selectedCropIssues.title} - Diagnostic Guide</h3><button onClick={() => setSelectedCropIssues(null)} className="p-2.5 hover:bg-white/20 rounded-xl transition-all"><X size={28} /></button></div>
            <div className="flex-1 overflow-y-auto p-10 space-y-10 custom-scrollbar">{selectedCropIssues.issues?.map((issue: any, idx: number) => (<section key={idx} className="flex flex-col md:flex-row gap-8 items-start"><div className="w-full md:w-64 h-64 rounded-[2.5rem] overflow-hidden shadow-2xl border-4 border-slate-50 shrink-0"><img src={issue.img} alt={issue.name} className="w-full h-full object-cover" /></div><div className="flex-1 space-y-6"><div><h4 className="text-2xl font-black text-slate-900 mb-2">{issue.name}</h4><p className="text-slate-500 font-medium leading-relaxed text-lg">{issue.desc}</p></div><div className="p-6 bg-emerald-50 rounded-[2rem] border border-emerald-100"><p className="text-[11px] font-black text-emerald-700 uppercase tracking-widest mb-3 flex items-center gap-2"><Sparkles size={14} /> AI Recommended Treatment</p><button onClick={() => { setSelectedCropIssues(null); setActiveTab('chat'); setInput(`I suspect my ${selectedCropIssues.title} has ${issue.name}. Provide a detailed organic management plan including dosage and schedule.`); handleSendMessage(); }} className="w-full py-4 bg-emerald-600 text-white font-black text-xs uppercase tracking-widest rounded-2xl shadow-xl shadow-emerald-100 hover:bg-emerald-700 transition-all flex items-center justify-center gap-2">Generate Treatment Plan <ArrowRight size={16} /></button></div></div></section>))}</div>
          </div>
        </div>
      )}
    </div>
  );
};

export default App;