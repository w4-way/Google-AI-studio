
import { useEffect, useRef } from 'react';
import { TimerPhase, Language } from '../types';

export const useTimerSounds = (
  phase: TimerPhase, 
  remainingTime: number, 
  isActive: boolean, 
  isPaused: boolean,
  language: Language
) => {
  const audioCtx = useRef<AudioContext | null>(null);
  const lastSpokenTime = useRef<number>(-1);

  const initAudio = () => {
    if (!audioCtx.current) {
      audioCtx.current = new (window.AudioContext || (window as any).webkitAudioContext)();
    }
    if (audioCtx.current.state === 'suspended') {
      audioCtx.current.resume();
    }
  };

  const playTick = (freq: number, volume: number = 0.1, isHard: boolean = true) => {
    initAudio();
    if (!audioCtx.current) return;
    const osc = audioCtx.current.createOscillator();
    const gain = audioCtx.current.createGain();

    osc.type = isHard ? 'square' : 'triangle';
    osc.frequency.setValueAtTime(freq, audioCtx.current.currentTime);

    const duration = 0.02; 
    gain.gain.setValueAtTime(volume, audioCtx.current.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.current.currentTime + duration);

    osc.connect(gain);
    gain.connect(audioCtx.current.destination);

    osc.start();
    osc.stop(audioCtx.current.currentTime + duration);
  };

  const speak = (text: string) => {
    if (!window.speechSynthesis) return;
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    
    const langMap: Record<Language, string> = {
      zh: 'zh-CN',
      en: 'en-US',
      ja: 'ja-JP'
    };
    utterance.lang = langMap[language] || 'en-US';
    utterance.rate = 1.3; 
    window.speechSynthesis.speak(utterance);
  };

  useEffect(() => {
    if (!isActive || isPaused || phase === TimerPhase.IDLE || phase === TimerPhase.COMPLETED) {
      lastSpokenTime.current = -1;
      return;
    }

    // 最后5秒人声
    if (remainingTime <= 5 && remainingTime > 0 && remainingTime !== lastSpokenTime.current) {
      speak(remainingTime.toString());
      lastSpokenTime.current = remainingTime;
      playTick(1200, 0.1, true);
    } 
    // 秒表走动音效
    else if (remainingTime > 0) {
      switch (phase) {
        case TimerPhase.PREPARING: playTick(1500, 0.04, false); break;
        case TimerPhase.WORK: playTick(1000, 0.08, true); break;
        case TimerPhase.REST: playTick(800, 0.05, false); break;
        case TimerPhase.LONG_REST: playTick(600, 0.03, false); break;
        case TimerPhase.COOL_DOWN: playTick(400, 0.02, false); break;
      }
    }
  }, [remainingTime, isActive, isPaused, phase, language]);
};
