
import React, { useState } from 'react';
import WheelPicker from './WheelPicker';
import { Language, TRANSLATIONS } from '../types';

interface TimePickerDialogProps {
  title: string;
  initialValue: number;
  type: 'time' | 'count';
  isOpen: boolean;
  onClose: () => void;
  onConfirm: (val: number) => void;
  language: Language;
}

const TimePickerDialog: React.FC<TimePickerDialogProps> = ({
  title,
  initialValue,
  type,
  isOpen,
  onClose,
  onConfirm,
  language,
}) => {
  const t = TRANSLATIONS[language];
  
  // 仅在弹窗打开时根据 initialValue 初始化内部状态
  // 由于在 App.tsx 中使用了 key 属性，每次打开都会是一个新的组件实例
  const initialMin = type === 'time' ? Math.floor(initialValue / 60) : initialValue;
  const initialSec = type === 'time' ? initialValue % 60 : 0;

  const [minutes, setMinutes] = useState(initialMin);
  const [seconds, setSeconds] = useState(initialSec);
  const [count, setCount] = useState(initialValue);

  if (!isOpen) return null;

  const handleConfirm = () => {
    if (type === 'time') {
      onConfirm(minutes * 60 + seconds);
    } else {
      onConfirm(count);
    }
    onClose();
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-6 bg-slate-900/40 backdrop-blur-md animate-in fade-in duration-300">
      <div className="bg-white w-full max-w-sm rounded-[40px] shadow-2xl p-8 overflow-hidden animate-in zoom-in duration-300">
        <div className="flex items-center gap-3 mb-8">
          <div className="w-2 h-8 bg-indigo-500 rounded-full"></div>
          <h3 className="text-2xl font-bold text-slate-800 google-sans">{title}</h3>
        </div>

        <div className="flex justify-center gap-6 mb-10">
          {type === 'time' ? (
            <>
              <WheelPicker value={minutes} min={0} max={59} label={t.min} onChange={setMinutes} />
              <div className="flex items-center pt-8 text-3xl font-bold text-slate-200">:</div>
              <WheelPicker value={seconds} min={0} max={59} label={t.sec} onChange={setSeconds} />
            </>
          ) : (
            <WheelPicker value={count} min={1} max={99} label={t.count || 'Count'} onChange={setCount} />
          )}
        </div>

        <div className="flex flex-col gap-3">
          <button
            onClick={handleConfirm}
            className="w-full py-4 rounded-2xl bg-indigo-600 text-white font-bold text-lg shadow-lg shadow-indigo-200 hover:bg-indigo-700 transition-all active:scale-95"
          >
            {t.set}
          </button>
          <button
            onClick={onClose}
            className="w-full py-4 rounded-2xl bg-slate-100 text-slate-500 font-bold text-lg hover:bg-slate-200 transition-all active:scale-95"
          >
            {t.cancel}
          </button>
        </div>
      </div>
    </div>
  );
};

export default TimePickerDialog;
