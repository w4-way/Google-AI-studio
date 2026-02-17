
import React, { useState, useRef, useEffect, useCallback } from 'react';
import { Language, TRANSLATIONS } from '../types';

interface Lap {
  id: number;
  time: number;
  totalTime: number;
}

interface StopwatchProps {
  language: Language;
}

const Stopwatch: React.FC<StopwatchProps> = ({ language }) => {
  const t = TRANSLATIONS[language];
  const [time, setTime] = useState(0);
  const [isRunning, setIsRunning] = useState(false);
  const [laps, setLaps] = useState<Lap[]>([]);
  
  const startTimeRef = useRef(0);
  const pausedTimeRef = useRef(0);
  const requestRef = useRef<number>(0);
  const lastLapTimeRef = useRef(0);

  const update = useCallback(() => {
    const now = performance.now();
    const elapsed = now - startTimeRef.current + pausedTimeRef.current;
    setTime(elapsed);
    requestRef.current = requestAnimationFrame(update);
  }, []);

  useEffect(() => {
    if (isRunning) {
      startTimeRef.current = performance.now();
      requestRef.current = requestAnimationFrame(update);
    } else {
      cancelAnimationFrame(requestRef.current);
    }
    return () => cancelAnimationFrame(requestRef.current);
  }, [isRunning, update]);

  const handleStartStop = () => {
    if (isRunning) {
      pausedTimeRef.current = time;
    } else {
      startTimeRef.current = performance.now();
    }
    setIsRunning(!isRunning);
  };

  const handleReset = () => {
    setIsRunning(false);
    setTime(0);
    setLaps([]);
    pausedTimeRef.current = 0;
    lastLapTimeRef.current = 0;
  };

  const handleLap = () => {
    if (!isRunning && time === 0) return;
    const currentTotal = time;
    const lapDuration = currentTotal - lastLapTimeRef.current;
    const newLap: Lap = {
      id: laps.length + 1,
      time: lapDuration,
      totalTime: currentTotal,
    };
    setLaps([newLap, ...laps]);
    lastLapTimeRef.current = currentTotal;
  };

  const formatTime = (ms: number) => {
    const totalSeconds = Math.floor(ms / 1000);
    const minutes = Math.floor(totalSeconds / 60);
    const seconds = totalSeconds % 60;
    const milliseconds = Math.floor((ms % 1000) / 10);
    return {
      main: `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`,
      ms: milliseconds.toString().padStart(2, '0'),
    };
  };

  const timeParts = formatTime(time);

  return (
    <div className="flex flex-col h-full bg-slate-50">
      <div className="flex-1 flex flex-col items-center justify-center px-6 overflow-hidden pt-4">
        <div className="flex flex-col items-center mb-8 shrink-0">
          <div className="flex items-baseline google-sans">
            <span className="text-7xl sm:text-8xl font-bold text-slate-900 leading-none">{timeParts.main}</span>
            <span className="text-3xl font-medium text-indigo-500 ml-2 w-14">.{timeParts.ms}</span>
          </div>
        </div>

        <div className="w-full max-w-sm flex-1 overflow-hidden flex flex-col bg-white rounded-[32px] shadow-inner mb-6">
          <div className="flex justify-between px-6 py-4 border-b border-slate-100 text-[10px] font-black text-slate-400 uppercase tracking-widest">
            <span>{t.lap}</span>
            <span>{t.total}</span>
          </div>
          <div className="flex-1 overflow-y-auto no-scrollbar">
            {laps.map((lap) => {
              const lt = formatTime(lap.time);
              const tt = formatTime(lap.totalTime);
              return (
                <div key={lap.id} className="flex justify-between items-center py-4 px-6 border-b border-slate-50 animate-in slide-in-from-top duration-300">
                  <div className="flex flex-col">
                    <span className="text-[10px] font-black text-indigo-500 uppercase tracking-tighter">#{lap.id.toString().padStart(2, '0')}</span>
                    <span className="text-lg font-bold text-slate-800 google-sans">{lt.main}<span className="text-xs text-indigo-400">.{lt.ms}</span></span>
                  </div>
                  <div className="text-right">
                    <span className="text-xs text-slate-400 block">{t.total}</span>
                    <span className="text-base text-slate-600 font-medium google-sans">{tt.main}<span className="text-[10px]">.{tt.ms}</span></span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      <div className="bg-white/95 backdrop-blur-xl rounded-t-[40px] p-8 pb-12 shadow-2xl flex items-center justify-around shrink-0 border-t border-slate-100">
        <button onClick={handleLap} disabled={!isRunning && time === 0} className="w-16 h-16 rounded-full flex items-center justify-center border-2 border-slate-200 text-slate-500 active:bg-slate-50 active:scale-90 disabled:opacity-20 transition-all">
          <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="currentColor"><path d="M12.45,4L12,2H4v19h2v-7h4.55l0.45,2h8V4H12.45z"/></svg>
        </button>

        <button onClick={handleStartStop} className={`w-20 h-20 rounded-full flex items-center justify-center shadow-2xl active:scale-90 transition-all ${isRunning ? 'bg-rose-500 text-white' : 'bg-indigo-600 text-white'}`}>
          {isRunning ? <svg xmlns="http://www.w3.org/2000/svg" width="36" height="36" viewBox="0 0 24 24" fill="currentColor"><path d="M6 19h4V5H6v14zm8-14v14h4V5h-4z"/></svg> : <svg xmlns="http://www.w3.org/2000/svg" width="40" height="40" viewBox="0 0 24 24" fill="currentColor" className="ml-1"><path d="M8 5v14l11-7z"/></svg>}
        </button>

        <button onClick={handleReset} disabled={time === 0 || isRunning} className="w-16 h-16 rounded-full flex items-center justify-center border-2 border-slate-200 text-slate-500 active:bg-slate-50 active:scale-90 disabled:opacity-20 transition-all">
          <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/></svg>
        </button>
      </div>
    </div>
  );
};

export default Stopwatch;
