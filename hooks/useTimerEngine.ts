
import { useState, useEffect, useCallback, useRef } from 'react';
import { HIITConfig, TimerPhase, TimerState } from '../types';

export const useTimerEngine = (config: HIITConfig) => {
  const [state, setState] = useState<TimerState>({
    currentPhase: TimerPhase.IDLE,
    remainingTime: 0,
    currentCycle: 1,
    currentRound: 1,
    isActive: false,
    isPaused: false,
  });

  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const clearTimer = useCallback(() => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  const reset = useCallback(() => {
    clearTimer();
    setState({
      currentPhase: TimerPhase.IDLE,
      remainingTime: 0,
      currentCycle: 1,
      currentRound: 1,
      isActive: false,
      isPaused: false,
    });
  }, [clearTimer]);

  const restart = useCallback(() => {
    clearTimer();
    setState({
      currentPhase: TimerPhase.PREPARING,
      remainingTime: config.prepTime,
      currentCycle: 1,
      currentRound: 1,
      isActive: true, // Directly set to active
      isPaused: false,
    });
  }, [clearTimer, config.prepTime]);

  const nextPhase = useCallback(() => {
    setState(prev => {
      let { currentPhase, currentCycle, currentRound } = prev;
      let nextPhaseName = currentPhase;
      let nextRemaining = 0;
      let nextCycle = currentCycle;
      let nextRound = currentRound;

      switch (currentPhase) {
        case TimerPhase.IDLE:
          nextPhaseName = TimerPhase.PREPARING;
          nextRemaining = config.prepTime;
          break;
        case TimerPhase.PREPARING:
          nextPhaseName = TimerPhase.WORK;
          nextRemaining = config.workTime;
          break;
        case TimerPhase.WORK:
          if (currentCycle < config.cycles) {
            nextPhaseName = TimerPhase.REST;
            nextRemaining = config.restTime;
          } else if (currentRound < config.rounds) {
            nextPhaseName = TimerPhase.LONG_REST;
            nextRemaining = config.longRestTime;
          } else {
            nextPhaseName = TimerPhase.COOL_DOWN;
            nextRemaining = config.coolDownTime;
          }
          break;
        case TimerPhase.REST:
          nextPhaseName = TimerPhase.WORK;
          nextCycle = currentCycle + 1;
          nextRemaining = config.workTime;
          break;
        case TimerPhase.LONG_REST:
          nextPhaseName = TimerPhase.WORK;
          nextRound = currentRound + 1;
          nextCycle = 1;
          nextRemaining = config.workTime;
          break;
        case TimerPhase.COOL_DOWN:
          nextPhaseName = TimerPhase.COMPLETED;
          nextRemaining = 0;
          break;
        default:
          nextPhaseName = TimerPhase.COMPLETED;
          nextRemaining = 0;
      }

      if (nextRemaining === 0 && nextPhaseName !== TimerPhase.COMPLETED) {
         return { ...prev, currentPhase: nextPhaseName, remainingTime: 0 };
      }

      return {
        ...prev,
        currentPhase: nextPhaseName,
        remainingTime: nextRemaining,
        currentCycle: nextCycle,
        currentRound: nextRound,
        isActive: nextPhaseName !== TimerPhase.COMPLETED,
      };
    });
  }, [config]);

  const start = useCallback(() => {
    setState(prev => ({
      ...prev,
      isActive: true,
      isPaused: false,
      currentPhase: prev.currentPhase === TimerPhase.IDLE ? TimerPhase.PREPARING : prev.currentPhase,
      remainingTime: prev.currentPhase === TimerPhase.IDLE ? config.prepTime : prev.remainingTime
    }));
  }, [config.prepTime]);

  const pause = useCallback(() => {
    setState(prev => ({ ...prev, isPaused: true }));
  }, []);

  const resume = useCallback(() => {
    setState(prev => ({ ...prev, isPaused: false }));
  }, []);

  const skip = useCallback(() => {
    nextPhase();
  }, [nextPhase]);

  useEffect(() => {
    if (state.isActive && !state.isPaused && state.currentPhase !== TimerPhase.COMPLETED) {
      timerRef.current = setInterval(() => {
        setState(prev => {
          if (prev.remainingTime > 1) {
            return { ...prev, remainingTime: prev.remainingTime - 1 };
          } else {
            return { ...prev, remainingTime: 0 };
          }
        });
      }, 1000);
    } else {
      clearTimer();
    }
    return () => clearTimer();
  }, [state.isActive, state.isPaused, state.currentPhase, clearTimer]);

  useEffect(() => {
    if (state.isActive && state.remainingTime === 0 && state.currentPhase !== TimerPhase.COMPLETED) {
      nextPhase();
    }
  }, [state.remainingTime, state.isActive, state.currentPhase, nextPhase]);

  return { state, start, pause, resume, skip, reset, restart };
};
