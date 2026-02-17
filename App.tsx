
import React, { useState, useEffect, useRef } from 'react';
import { useTimerEngine } from './hooks/useTimerEngine';
import { 
  DEFAULT_CONFIG, 
  HIITConfig, 
  PHASE_COLORS, 
  TimerPhase, 
  Language, 
  TRANSLATIONS, 
  AppTab, 
  WorkoutPlan 
} from './types';
import TimePickerDialog from './components/TimePickerDialog';
import TimerDisplay from './components/TimerDisplay';
import Stopwatch from './components/Stopwatch';
import { 
  ChestIcon,
  BackIcon,
  ShouldersIcon,
  ArmsIcon,
  AbsIcon,
  LegsIcon,
  GlutesIcon,
  CardioIcon,
  AnaerobicIcon,
  PrepIcon, 
  WorkIcon, 
  RestIcon, 
  CyclesIcon, 
  RoundsIcon, 
  LongRestIcon, 
  CoolDownIcon,
  GlobalSketchEffect 
} from './components/Icons';

const ICON_MAP: Record<string, React.ReactNode> = {
  chest: <ChestIcon />,
  back: <BackIcon />,
  shoulders: <ShouldersIcon />,
  arms: <ArmsIcon />,
  abs: <AbsIcon />,
  legs: <LegsIcon />,
  glutes: <GlutesIcon />,
  cardio: <CardioIcon />,
  anaerobic: <AnaerobicIcon />,
};

const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState<AppTab>('hiit');
  const [language, setLanguage] = useState<Language>('zh');
  const [showIconPicker, setShowIconPicker] = useState(false);
  
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const isDragging = useRef(false);
  const startX = useRef(0);
  const scrollLeft = useRef(0);

  const [plans, setPlans] = useState<WorkoutPlan[]>(() => {
    const saved = localStorage.getItem('hiit_plans');
    if (saved) return JSON.parse(saved);
    return [{
      id: 'default',
      name: '全身综合训练 1',
      icon: 'cardio',
      config: DEFAULT_CONFIG,
      createdAt: Date.now()
    }];
  });

  const [view, setView] = useState<'list' | 'edit' | 'timer'>('list');
  const [selectedPlanId, setSelectedPlanId] = useState<string | null>(null);
  
  const currentPlan = plans.find(p => p.id === selectedPlanId) || plans[0];
  const { state, start, pause, resume, skip, reset, restart } = useTimerEngine(currentPlan.config);
  
  const t = TRANSLATIONS[language];
  const [activePicker, setActivePicker] = useState<{
    title: string;
    key: keyof HIITConfig;
    type: 'time' | 'count';
  } | null>(null);

  useEffect(() => {
    localStorage.setItem('hiit_plans', JSON.stringify(plans));
  }, [plans]);

  useEffect(() => {
    if (state.isActive) {
      setView('timer');
    } else if (view === 'timer' && !state.isActive) {
      setView('edit');
    }
  }, [state.isActive]);

  const handleAddPlan = () => {
    const newPlanNumber = plans.length + 1;
    const newPlan: WorkoutPlan = {
      id: Math.random().toString(36).substr(2, 9),
      name: `${t.defaultPlanName} ${newPlanNumber}`,
      icon: 'cardio',
      config: DEFAULT_CONFIG,
      createdAt: Date.now()
    };
    setPlans([...plans, newPlan]);
    setSelectedPlanId(newPlan.id);
    setShowIconPicker(false);
    setView('edit');
  };

  const handleDeletePlan = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (plans.length <= 1) return;
    setPlans(plans.filter(p => p.id !== id));
  };

  const updateCurrentPlanConfig = (key: keyof HIITConfig, val: number) => {
    setPlans(prev => prev.map(p => 
      p.id === selectedPlanId 
        ? { ...p, config: { ...p.config, [key]: val } } 
        : p
    ));
  };

  const updateCurrentPlanName = (name: string) => {
    setPlans(prev => prev.map(p => 
      p.id === selectedPlanId ? { ...p, name } : p
    ));
  };

  const updateCurrentPlanIcon = (icon: string) => {
    setPlans(prev => prev.map(p => 
      p.id === selectedPlanId ? { ...p, icon } : p
    ));
  };

  const onMouseDown = (e: React.MouseEvent) => {
    if (!scrollContainerRef.current) return;
    isDragging.current = true;
    scrollContainerRef.current.classList.add('cursor-grabbing');
    scrollContainerRef.current.classList.remove('snap-x', 'snap-mandatory');
    startX.current = e.pageX - scrollContainerRef.current.offsetLeft;
    scrollLeft.current = scrollContainerRef.current.scrollLeft;
  };

  const onMouseMove = (e: React.MouseEvent) => {
    if (!isDragging.current || !scrollContainerRef.current) return;
    e.preventDefault();
    const x = e.pageX - scrollContainerRef.current.offsetLeft;
    const walk = (x - startX.current) * 1.5;
    scrollContainerRef.current.scrollLeft = scrollLeft.current - walk;
  };

  const stopDragging = () => {
    isDragging.current = false;
    if (scrollContainerRef.current) {
      scrollContainerRef.current.classList.remove('cursor-grabbing');
      scrollContainerRef.current.classList.add('snap-x', 'snap-mandatory');
    }
  };

  const formatSecToMinSec = (s: number) => {
    const mins = Math.floor(s / 60);
    const secs = s % 60;
    return `${mins}${t.min} ${secs}${t.sec}`;
  };

  const ConfigItem = ({ label, value, onClick, colorClass, icon }: any) => (
    <div 
      onClick={onClick}
      className="group flex items-center justify-between p-5 bg-white rounded-3xl mb-3 shadow-sm hover:shadow-md active:bg-slate-50 cursor-pointer transition-all border border-slate-100 active:scale-[0.98]"
    >
      <div className="flex items-center gap-4">
        <div className={`w-14 h-14 rounded-2xl flex items-center justify-center p-2.5 ${colorClass} transition-transform`}>
          {icon}
        </div>
        <div className="flex flex-col">
          <span className="text-sm font-medium text-slate-500 uppercase tracking-wide">{label}</span>
          <span className="text-xl font-bold text-slate-800 google-sans">{value}</span>
        </div>
      </div>
      <div className="text-slate-300">
        <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m9 18 6-6-6-6"/></svg>
      </div>
    </div>
  );

  const NavItem = ({ tab, icon, label }: { tab: AppTab, icon: React.ReactNode, label: string }) => (
    <button 
      onClick={() => { setActiveTab(tab); setView('list'); }}
      className={`flex flex-col items-center gap-1 transition-all flex-1 py-1 ${activeTab === tab ? 'text-indigo-600' : 'text-slate-400'}`}
    >
      <div className={`px-5 py-1.5 rounded-full transition-colors ${activeTab === tab ? 'bg-indigo-50' : ''}`}>
         {icon}
      </div>
      <span className="text-[10px] font-bold uppercase tracking-widest">{label}</span>
    </button>
  );

  if (view === 'timer') {
    return (
      <>
        <GlobalSketchEffect />
        <TimerDisplay 
          state={state} 
          config={currentPlan.config} 
          onPause={pause} 
          onResume={resume} 
          onRestart={restart} 
          onExit={() => { reset(); setView('edit'); }} 
          language={language} 
        />
      </>
    );
  }

  return (
    <div className="max-w-md mx-auto h-screen flex flex-col bg-slate-50 overflow-hidden relative shadow-2xl">
      <GlobalSketchEffect />
      
      {/* HEADER - Mobile Safe Area Top */}
      <header className="px-6 mb-2 pt-safe flex justify-between items-center shrink-0 z-10 bg-slate-50/80 backdrop-blur-lg">
        <div className="flex items-center gap-3 py-4">
          {view === 'edit' && (
            <button onClick={() => setView('list')} className="p-2 -ml-2 active:bg-slate-200 rounded-full transition-colors">
              <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="m15 18-6-6 6-6"/></svg>
            </button>
          )}
          <h1 className="text-2xl font-black text-slate-900 google-sans tracking-tight">
            {activeTab === 'stopwatch' ? t.stopwatchTitle : (view === 'list' ? t.myPlans : t.edit)}
          </h1>
        </div>
        
        <div className="flex bg-slate-200/50 backdrop-blur-sm p-1 rounded-full shadow-inner">
          {(['zh', 'ja', 'en'] as Language[]).map((lang) => (
            <button
              key={lang}
              onClick={() => setLanguage(lang)}
              className={`px-3 py-1 rounded-full text-[10px] font-bold transition-all ${
                language === lang 
                  ? 'bg-indigo-600 text-white shadow-md' 
                  : 'text-slate-500'
              }`}
            >
              {lang === 'zh' ? '中' : lang === 'ja' ? '日' : 'EN'}
            </button>
          ))}
        </div>
      </header>

      {/* MAIN CONTENT */}
      <main className="flex-1 overflow-hidden relative">
        {activeTab === 'stopwatch' ? (
          <Stopwatch language={language} />
        ) : (
          view === 'list' ? (
            <div className="h-full flex flex-col px-6">
               <div className="flex-1 overflow-y-auto no-scrollbar py-4 space-y-4">
                 {plans.map(plan => (
                   <div 
                    key={plan.id}
                    onClick={() => { setSelectedPlanId(plan.id); setShowIconPicker(false); setView('edit'); }}
                    className="group bg-white p-6 rounded-[32px] border border-slate-100 shadow-sm active:shadow-md active:border-indigo-100 transition-all cursor-pointer active:scale-[0.98] flex items-center justify-between"
                   >
                     <div className="flex items-center gap-5">
                        <div className="w-12 h-12 bg-indigo-50 rounded-2xl flex items-center justify-center text-indigo-500 p-2.5">
                          {ICON_MAP[plan.icon] || ICON_MAP.cardio}
                        </div>
                        <div>
                          <h3 className="text-xl font-bold text-slate-800 google-sans">{plan.name}</h3>
                          <p className="text-xs font-medium text-slate-400 uppercase tracking-widest mt-1">
                            {plan.config.rounds} 循环 • {plan.config.cycles} 周期
                          </p>
                        </div>
                     </div>
                     <button 
                      onClick={(e) => handleDeletePlan(plan.id, e)}
                      className="p-3 text-slate-300 active:text-rose-500 transition-colors"
                     >
                       <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/></svg>
                     </button>
                   </div>
                 ))}
               </div>
               
               <div className="pb-32 pt-4 flex justify-center">
                 <button 
                  onClick={handleAddPlan}
                  className="w-full h-16 rounded-[24px] bg-white border-2 border-dashed border-slate-200 text-slate-400 font-bold flex items-center justify-center gap-2 active:border-indigo-300 active:text-indigo-500 transition-all active:scale-95"
                 >
                   <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12h14"/><path d="M12 5v14"/></svg>
                   {t.add}
                 </button>
               </div>
            </div>
          ) : (
            <div className="h-full overflow-y-auto no-scrollbar px-6 space-y-4 pb-48">
              <div className="flex items-center gap-4 bg-white p-4 rounded-[32px] border border-slate-100 shadow-sm mb-2">
                <button 
                  onClick={() => setShowIconPicker(!showIconPicker)}
                  className={`w-16 h-16 shrink-0 rounded-[22px] flex items-center justify-center p-3.5 transition-all border-2 ${
                    showIconPicker ? 'bg-indigo-600 text-white border-indigo-600' : 'bg-indigo-50 text-indigo-500 border-indigo-50'
                  }`}
                >
                   {ICON_MAP[currentPlan.icon] || ICON_MAP.cardio}
                </button>
                <div className="flex-1 bg-slate-50 rounded-2xl p-1">
                  <input 
                    type="text"
                    value={currentPlan.name}
                    onChange={(e) => updateCurrentPlanName(e.target.value)}
                    className="w-full bg-transparent px-4 py-3 text-lg font-bold text-slate-800 placeholder-slate-300 outline-none google-sans"
                    placeholder={t.enterPlanName}
                  />
                </div>
              </div>

              <div className={`transition-all duration-500 ease-in-out overflow-hidden ${showIconPicker ? 'max-h-56 opacity-100 mb-6' : 'max-h-0 opacity-0 mb-0'}`}>
                <div className="bg-white rounded-[32px] p-6 border border-indigo-100 shadow-lg">
                  <span className="text-[10px] font-black text-indigo-400 uppercase tracking-widest block mb-4 px-2">{t.selectIcon}</span>
                  <div className="relative group/picker">
                    <div 
                      ref={scrollContainerRef}
                      onMouseDown={onMouseDown}
                      onMouseMove={onMouseMove}
                      onMouseUp={stopDragging}
                      onMouseLeave={stopDragging}
                      className="flex overflow-x-auto no-scrollbar gap-5 pb-4 px-4 snap-x snap-mandatory cursor-grab active:cursor-grabbing"
                    >
                      {Object.entries(ICON_MAP).map(([key, iconNode]) => (
                        <button
                          key={key}
                          onClick={() => !isDragging.current && updateCurrentPlanIcon(key)}
                          className={`flex-shrink-0 snap-center flex flex-col items-center gap-2 transition-all ${
                            currentPlan.icon === key ? 'scale-110' : 'opacity-60'
                          }`}
                        >
                          <div className={`w-16 h-16 rounded-[24px] flex items-center justify-center p-4 transition-all pointer-events-none ${
                            currentPlan.icon === key 
                              ? 'bg-indigo-600 text-white shadow-xl shadow-indigo-200 border-2 border-indigo-600' 
                              : 'bg-slate-50 text-slate-400 border border-slate-100'
                          }`}>
                            {iconNode}
                          </div>
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              <ConfigItem 
                label={t.prep} 
                value={formatSecToMinSec(currentPlan.config.prepTime)}
                colorClass={PHASE_COLORS[TimerPhase.PREPARING]}
                icon={<PrepIcon />}
                onClick={() => setActivePicker({ title: t.prep, key: 'prepTime', type: 'time' })}
              />
              <ConfigItem 
                label={t.work} 
                value={formatSecToMinSec(currentPlan.config.workTime)}
                colorClass={PHASE_COLORS[TimerPhase.WORK]}
                icon={<WorkIcon />}
                onClick={() => setActivePicker({ title: t.work, key: 'workTime', type: 'time' })}
              />
              <ConfigItem 
                label={t.rest} 
                value={formatSecToMinSec(currentPlan.config.restTime)}
                colorClass={PHASE_COLORS[TimerPhase.REST]}
                icon={<RestIcon />}
                onClick={() => setActivePicker({ title: t.rest, key: 'restTime', type: 'time' })}
              />

              <div className="grid grid-cols-2 gap-4">
                <div 
                  onClick={() => setActivePicker({ title: t.cycles, key: 'cycles', type: 'count' })}
                  className="bg-white p-5 rounded-3xl border border-slate-100 shadow-sm active:shadow-md transition-all active:scale-95 flex flex-col items-center"
                >
                  <div className="w-12 h-12 mb-2 text-indigo-500"><CyclesIcon /></div>
                  <span className="text-xs font-bold text-slate-400 uppercase tracking-widest">{t.cycles}</span>
                  <span className="text-3xl font-bold text-slate-800 google-sans">{currentPlan.config.cycles}</span>
                </div>
                <div 
                  onClick={() => setActivePicker({ title: t.rounds, key: 'rounds', type: 'count' })}
                  className="bg-white p-5 rounded-3xl border border-slate-100 shadow-sm active:shadow-md transition-all active:scale-95 flex flex-col items-center"
                >
                  <div className="w-12 h-12 mb-2 text-purple-500"><RoundsIcon /></div>
                  <span className="text-xs font-bold text-slate-400 uppercase tracking-widest">{t.rounds}</span>
                  <span className="text-3xl font-bold text-slate-800 google-sans">{currentPlan.config.rounds}</span>
                </div>
              </div>

              <ConfigItem 
                label={t.longRest} 
                value={formatSecToMinSec(currentPlan.config.longRestTime)}
                colorClass={PHASE_COLORS[TimerPhase.LONG_REST]}
                icon={<LongRestIcon />}
                onClick={() => setActivePicker({ title: t.longRest, key: 'longRestTime', type: 'time' })}
              />
              <ConfigItem 
                label={t.coolDown} 
                value={formatSecToMinSec(currentPlan.config.coolDownTime)}
                colorClass={PHASE_COLORS[TimerPhase.COOL_DOWN]}
                icon={<CoolDownIcon />}
                onClick={() => setActivePicker({ title: t.coolDown, key: 'coolDownTime', type: 'time' })}
              />

              <div className="pt-8 flex justify-center pb-12">
                <button 
                  onClick={start}
                  className="h-16 px-12 rounded-[24px] bg-indigo-600 text-white flex items-center gap-3 shadow-xl shadow-indigo-200 active:scale-95 transition-all"
                >
                  <svg className="w-8 h-8" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor"><path d="M8 5v14l11-7z"/></svg>
                  <span className="text-xl font-bold google-sans">{t.start}</span>
                </button>
              </div>
            </div>
          )
        )}
      </main>

      {/* BOTTOM NAVIGATION - Mobile Safe Area Bottom */}
      <nav className="shrink-0 bg-white/95 backdrop-blur-xl border-t border-slate-200 px-6 pt-4 pb-safe flex justify-around items-center z-50">
        <NavItem 
          tab="stopwatch" 
          label={t.stopwatchTab} 
          icon={<svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="13" r="8"/><path d="M12 9v4"/><path d="M10 2h4"/></svg>}
        />
        <NavItem 
          tab="hiit" 
          label={t.hiitTab} 
          icon={<svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z"/></svg>}
        />
      </nav>

      <TimePickerDialog 
        key={activePicker?.key}
        isOpen={!!activePicker}
        title={activePicker?.title || ''}
        initialValue={activePicker ? (currentPlan.config as any)[activePicker.key] : 0}
        type={activePicker?.type || 'time'}
        onClose={() => setActivePicker(null)}
        onConfirm={(val) => activePicker && updateCurrentPlanConfig(activePicker.key, val)}
        language={language}
      />
    </div>
  );
};

export default App;
