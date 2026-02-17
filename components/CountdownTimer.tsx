
import React, { useState, useEffect, useRef } from 'react';
import { Language, TRANSLATIONS } from '../types';

interface CountdownTimerProps {
  language: Language;
}

interface Preset {
  id: string;
  name: string;
  duration: number; // in seconds
}

const CountdownTimer: React.FC<CountdownTimerProps> = ({ language }) => {
  const t = TRANSLATIONS[language];
  const [hours, setHours] = useState(0);
  const [minutes, setMinutes] = useState(15);
  const [seconds, setSeconds] = useState(0);
  
  const [isActive, setIsActive] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [remainingTime, setRemainingTime] = useState(0);
  
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [newTimerName, setNewTimerName] = useState('');

  const [presets, setPresets] = useState<Preset[]>([
    { id: '1', name: t.presets?.brush || 'Brush Teeth', duration: 120 },
    { id: '2', name: t.presets?.egg || 'Boiled Egg', duration: 600 },
    { id: '3', name: t.presets?.mask || 'Face Mask', duration: 900 },
    { id: '4', name: t.presets?.nap || 'Power Nap', duration: 1800 },
  ]);

  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const handleStart = () => {
    if (isActive) {
      setIsPaused(!isPaused);
      return;
    }
    const total = hours * 3600 + minutes * 60 + seconds;
    if (total === 0) return;
    
    setRemainingTime(total);
    setIsActive(true);
    setIsPaused(false);
  };

  const handleStop = () => {
    setIsActive(false);
    setIsPaused(false);
    if (timerRef.current) clearInterval(timerRef.current);
  };

  const handleSaveTimer = () => {
    const total = hours * 3600 + minutes * 60 + seconds;
    if (total === 0 || !newTimerName.trim()) return;
    const newPreset: Preset = {
      id: Date.now().toString(),
      name: newTimerName.trim(),
      duration: total,
    };
    setPresets([newPreset, ...presets]);
    setIsAddDialogOpen(false);
    setNewTimerName('');
  };

  useEffect(() => {
    if (isActive && !isPaused && remainingTime > 0) {
      timerRef.current = setInterval(() => {
        setRemainingTime(prev => {
          if (prev <= 1) {
            setIsActive(false);
            return 0;
          }
          const next = prev - 1;
          setHours(Math.floor(next / 3600));
          setMinutes(Math.floor((next % 3600) / 60));
          setSeconds(next % 60);
          return next;
        });
      }, 1000);
    } else {
      if (timerRef.current) clearInterval(timerRef.current);
    }
    return () => { if (timerRef.current) clearInterval(timerRef.current); };
  }, [isActive, isPaused, remainingTime]);

  const formatDisplay = (h: number, m: number, s: number) => {
    return `${h.toString().padStart(2, '0')} : ${m.toString().padStart(2, '0')} : ${s.toString().padStart(2, '0')}`;
  };

  const WheelColumn = ({ value, max, onChange, disabled }: { value: number, max: number, onChange: (v: number) => void, disabled?: boolean }) => {
    const scrollRef = useRef<HTMLDivElement>(null);
    const isScrolling = useRef(false);
    const scrollEndTimeout = useRef<number | null>(null);
    const itemHeight = 64; 
    const items = Array.from({ length: max + 1 }, (_, i) => i);

    useEffect(() => {
      if (scrollRef.current && !isScrolling.current) {
        scrollRef.current.scrollTop = value * itemHeight;
      }
    }, [value, disabled]);

    const onScroll = () => {
      if (!scrollRef.current || disabled) return;
      
      isScrolling.current = true;
      if (scrollEndTimeout.current) window.clearTimeout(scrollEndTimeout.current);

      scrollEndTimeout.current = window.setTimeout(() => {
        if (!scrollRef.current) return;
        
        const index = Math.round(scrollRef.current.scrollTop / itemHeight);
        if (index >= 0 && index <= max) {
          onChange(index);
          
          scrollRef.current.scrollTo({
            top: index * itemHeight,
            behavior: 'smooth'
          });
        }
        isScrolling.current = false;
      }, 150);
    };

    return (
      <div className={`relative h-[192px] w-20 overflow-hidden ${disabled ? 'pointer-events-none' : ''}`}>
        <div className="absolute top-16 left-0 right-0 h-16 border-y border-indigo-100 bg-white/40 pointer-events-none z-10" />
        
        <div 
          ref={scrollRef}
          onScroll={onScroll}
          className="h-full overflow-y-auto no-scrollbar cursor-pointer"
          style={{ 
            WebkitOverflowScrolling: 'touch',
            scrollSnapType: 'y mandatory',
            paddingTop: '64px',
            paddingBottom: '64px'
          }}
        >
          {items.map((i) => (
            <div 
              key={i} 
              className={`h-16 flex items-center justify-center snap-center text-4xl google-sans transition-all duration-200 ${
                i === value ? 'text-indigo-600 font-bold scale-110' : 'text-slate-200 font-light opacity-30 scale-90'
              }`}
            >
              {i.toString().padStart(2, '0')}
            </div>
          ))}
        </div>
      </div>
    );
  };

  return (
    <div className="flex-1 flex flex-col bg-slate-50 animate-in fade-in duration-500 overflow-hidden h-full">
      <div className="flex justify-center items-center gap-6 py-12 shrink-0 bg-white shadow-sm z-10 border-b border-slate-100">
        <WheelColumn value={hours} max={23} onChange={setHours} disabled={isActive} />
        <span className="text-4xl font-bold text-slate-900">:</span>
        <WheelColumn value={minutes} max={59} onChange={setMinutes} disabled={isActive} />
        <span className="text-4xl font-bold text-slate-900">:</span>
        <WheelColumn value={seconds} max={59} onChange={setSeconds} disabled={isActive} />
      </div>

      <div className={`flex-1 overflow-y-auto no-scrollbar p-6 pb-48 transition-all duration-500 ${isActive ? 'opacity-30 blur-[1px] pointer-events-none translate-y-4' : 'opacity-100 translate-y-0'}`}>
        <div className="flex justify-between items-center mb-6">
          <h3 className="text-lg font-bold text-slate-800 google-sans">{t.commonTimers}</h3>
          <button 
            onClick={() => setIsAddDialogOpen(true)}
            className="text-blue-600 font-bold px-4 py-1 hover:bg-blue-50 rounded-full transition-colors active:scale-95"
          >
            {t.add}
          </button>
        </div>
        
        <div className="space-y-4">
          {presets.map((preset) => (
            <button 
              key={preset.id}
              onClick={() => {
                const h = Math.floor(preset.duration / 3600);
                const m = Math.floor((preset.duration % 3600) / 60);
                const s = preset.duration % 60;
                setHours(h); 
                setMinutes(m); 
                setSeconds(s);
              }}
              className="w-full flex justify-between items-center p-6 bg-white rounded-[28px] shadow-sm hover:shadow-md transition-all active:scale-[0.98] border border-slate-50 group"
            >
              <span className="text-xl font-medium text-slate-700 group-hover:text-blue-600 transition-colors">{preset.name}</span>
              <span className="text-2xl font-bold text-slate-900 google-sans">
                {formatDisplay(Math.floor(preset.duration/3600), Math.floor((preset.duration%3600)/60), preset.duration%60)}
              </span>
            </button>
          ))}
        </div>
      </div>

      <div className="fixed bottom-32 left-0 right-0 z-40 flex justify-center items-center pointer-events-none">
        <div className="relative flex items-center justify-center w-full max-w-[200px] h-20 pointer-events-auto">
          <button 
            onClick={handleStart}
            className={`absolute w-20 h-20 rounded-full bg-blue-600 text-white flex items-center justify-center shadow-2xl shadow-blue-400/50 hover:scale-105 active:scale-90 transition-all duration-500 ease-out z-20 ${
              isActive ? '-translate-x-12' : 'translate-x-0'
            }`}
          >
            {isActive && !isPaused ? (
              <svg xmlns="http://www.w3.org/2000/svg" width="36" height="36" viewBox="0 0 24 24" fill="currentColor"><path d="M6 19h4V5H6v14zm8-14v14h4V5h-4z"/></svg>
            ) : (
              <svg xmlns="http://www.w3.org/2000/svg" width="40" height="40" viewBox="0 0 24 24" fill="currentColor" className="ml-1"><path d="M8 5v14l11-7z"/></svg>
            )}
          </button>

          <button 
            onClick={handleStop}
            className={`absolute w-16 h-16 rounded-full bg-white border border-slate-200 text-slate-600 flex items-center justify-center shadow-lg transition-all duration-500 ease-out z-10 ${
              isActive ? 'translate-x-12 opacity-100 scale-100' : 'translate-x-0 opacity-0 scale-50'
            }`}
          >
            <svg xmlns="http://www.w3.org/2000/svg" width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
              <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
            </svg>
          </button>
        </div>
      </div>

      {isAddDialogOpen && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/40 backdrop-blur-sm p-6 animate-in fade-in duration-200">
          <div className="bg-white w-full max-w-sm rounded-[32px] p-8 shadow-2xl animate-in zoom-in duration-200">
            <h3 className="text-2xl font-bold text-slate-900 google-sans mb-6">{t.add}</h3>
            <input 
              autoFocus
              type="text"
              placeholder={t.enterName}
              value={newTimerName}
              onChange={(e) => setNewTimerName(e.target.value)}
              className="w-full p-4 bg-slate-50 rounded-2xl border-2 border-slate-100 outline-none focus:border-blue-500 transition-all text-lg mb-8"
            />
            <div className="flex justify-end gap-3">
              <button 
                onClick={() => setIsAddDialogOpen(false)}
                className="px-6 py-3 rounded-full text-slate-500 font-bold hover:bg-slate-50 transition-colors"
              >
                {t.cancel}
              </button>
              <button 
                onClick={handleSaveTimer}
                disabled={!newTimerName.trim()}
                className="px-8 py-3 rounded-full bg-blue-600 text-white font-bold shadow-lg shadow-blue-100 active:scale-95 disabled:opacity-30 transition-all"
              >
                {t.save}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default CountdownTimer;
