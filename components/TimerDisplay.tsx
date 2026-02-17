
import React from 'react';
import { TimerPhase, TimerState, PHASE_COLORS, HIITConfig, Language, TRANSLATIONS } from '../types';
import { useTimerSounds } from '../hooks/useTimerSounds';

interface TimerDisplayProps {
  state: TimerState;
  config: HIITConfig;
  onPause: () => void;
  onResume: () => void;
  onRestart: () => void;
  onExit: () => void;
  language: Language;
}

const TimerDisplay: React.FC<TimerDisplayProps> = ({ state, config, onPause, onResume, onRestart, onExit, language }) => {
  const t = TRANSLATIONS[language];

  // Pass language to sounds for vocal countdown
  useTimerSounds(state.currentPhase, state.remainingTime, state.isActive, state.isPaused, language);

  const getPhaseDisplayName = (phase: TimerPhase) => {
    switch (phase) {
      case TimerPhase.PREPARING: return t.ready;
      case TimerPhase.WORK: return t.go;
      case TimerPhase.REST: return t.rest;
      case TimerPhase.LONG_REST: return t.recovery;
      case TimerPhase.COOL_DOWN: return t.coolDown;
      case TimerPhase.COMPLETED: return t.finished;
      default: return '';
    }
  };

  const getTotalPhaseTime = (phase: TimerPhase) => {
    switch (phase) {
      case TimerPhase.PREPARING: return config.prepTime;
      case TimerPhase.WORK: return config.workTime;
      case TimerPhase.REST: return config.restTime;
      case TimerPhase.LONG_REST: return config.longRestTime;
      case TimerPhase.COOL_DOWN: return config.coolDownTime;
      default: return 0;
    }
  };

  const phaseClasses = PHASE_COLORS[state.currentPhase] || PHASE_COLORS[TimerPhase.IDLE];
  const [bgClass, textClass, borderClass] = phaseClasses.split(' ');

  const totalTime = getTotalPhaseTime(state.currentPhase);
  const progress = state.currentPhase === TimerPhase.COMPLETED ? 100 : 
    totalTime > 0 ? ((totalTime - state.remainingTime) / totalTime) * 100 : 0;

  const circumference = 2 * Math.PI * 130;

  return (
    <div className={`flex flex-col h-screen transition-colors duration-700 ease-in-out ${bgClass}`}>
      <div className="flex-1 flex flex-col items-center justify-center px-6 relative pt-safe">
        
        {/* Phase Badge */}
        <div className={`px-6 py-2 rounded-full font-bold uppercase tracking-[0.2em] text-xs mb-8 border-2 shadow-sm ${textClass} ${borderClass} bg-white/60 backdrop-blur-sm`}>
          {state.currentPhase}
        </div>

        {/* Timer Circle Container */}
        <div className="relative w-72 h-72 sm:w-80 sm:h-80 flex items-center justify-center animate-in zoom-in-95 duration-500">
          <svg className="absolute inset-0 w-full h-full -rotate-90 filter drop-shadow-md" viewBox="0 0 288 288">
            <circle cx="144" cy="144" r="130" fill="none" stroke="currentColor" strokeWidth="12" className="opacity-20" />
            <circle
              cx="144" cy="144" r="130"
              fill="none"
              stroke="currentColor"
              strokeWidth="12"
              strokeDasharray={circumference}
              strokeDashoffset={circumference - (circumference * progress) / 100}
              strokeLinecap="round"
              className={`transition-all duration-1000 ease-linear ${textClass}`}
            />
          </svg>
          
          <div className="flex flex-col items-center z-10 text-center px-4">
            <span className={`text-8xl sm:text-9xl font-black google-sans leading-none tracking-tighter ${textClass}`}>
              {state.currentPhase === TimerPhase.COMPLETED ? '🎉' : state.remainingTime}
            </span>
            <span className={`text-xl sm:text-2xl font-bold mt-4 tracking-widest uppercase opacity-90 ${textClass}`}>
              {getPhaseDisplayName(state.currentPhase)}
            </span>
          </div>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-2 gap-4 sm:gap-6 mt-12 w-full max-w-xs animate-in slide-in-from-bottom-4 duration-700">
          <div className="bg-white/80 backdrop-blur-md rounded-[28px] p-4 flex flex-col items-center border border-white shadow-md active:scale-95 transition-all">
            <span className="text-[10px] uppercase font-black text-slate-500 mb-1 tracking-widest">{t.cycle}</span>
            <div className={`text-2xl font-black google-sans ${textClass}`}>
              {state.currentCycle}<span className="text-base font-medium opacity-40">/{config.cycles}</span>
            </div>
          </div>
          <div className="bg-white/80 backdrop-blur-md rounded-[28px] p-4 flex flex-col items-center border border-white shadow-md active:scale-95 transition-all">
            <span className="text-[10px] uppercase font-black text-slate-500 mb-1 tracking-widest">{t.round}</span>
            <div className={`text-2xl font-black google-sans ${textClass}`}>
              {state.currentRound}<span className="text-base font-medium opacity-40">/{config.rounds}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Controls Container - pb-safe for iPhone home indicator */}
      <div className="bg-white/95 backdrop-blur-xl rounded-t-[40px] px-8 pt-8 pb-safe shadow-[0_-12px_40px_rgba(0,0,0,0.1)] flex items-center justify-around shrink-0 border-t border-slate-200">
        <button onClick={onRestart} className="p-4 rounded-full bg-slate-100 text-slate-700 active:bg-slate-200 active:scale-90 transition-all">
          <svg xmlns="http://www.w3.org/2000/svg" width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/></svg>
        </button>

        {state.currentPhase !== TimerPhase.COMPLETED ? (
          state.isPaused ? (
            <button onClick={onResume} className="w-20 h-20 rounded-full bg-indigo-600 text-white flex items-center justify-center shadow-2xl active:scale-95 transition-all">
              <svg xmlns="http://www.w3.org/2000/svg" width="40" height="40" viewBox="0 0 24 24" fill="currentColor"><path d="M8 5v14l11-7z"/></svg>
            </button>
          ) : (
            <button onClick={onPause} className="w-20 h-20 rounded-full bg-slate-900 text-white flex items-center justify-center shadow-2xl active:scale-95 transition-all">
              <svg xmlns="http://www.w3.org/2000/svg" width="36" height="36" viewBox="0 0 24 24" fill="currentColor"><path d="M6 19h4V5H6v14zm8-14v14h4V5h-4z"/></svg>
            </button>
          )
        ) : (
          <button onClick={onRestart} className="px-10 py-5 rounded-full bg-indigo-600 text-white font-black text-lg active:scale-95 transition-all google-sans">
            {t.restart}
          </button>
        )}

        <button onClick={onExit} className="p-4 rounded-full bg-slate-100 text-rose-600 active:bg-rose-50 active:scale-90 transition-all">
          <svg xmlns="http://www.w3.org/2000/svg" width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="3" width="18" height="18" rx="2" ry="2"/><line x1="9" y1="9" x2="15" y2="15"/><line x1="15" y1="9" x2="9" y2="15"/></svg>
        </button>
      </div>
    </div>
  );
};

export default TimerDisplay;
