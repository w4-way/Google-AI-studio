
import React, { useState, useRef, useEffect } from 'react';

interface WheelPickerProps {
  value: number;
  min: number;
  max: number;
  label: string;
  onChange: (val: number) => void;
}

const WheelPicker: React.FC<WheelPickerProps> = ({ value, min, max, label, onChange }) => {
  const [isEditing, setIsEditing] = useState(false);
  const [inputValue, setInputValue] = useState(value.toString());
  const [visualValue, setVisualValue] = useState(value); // 用于滚动时的实时视觉高亮
  
  const scrollRef = useRef<HTMLDivElement>(null);
  const isUserInteracting = useRef(false);
  const scrollEndTimeout = useRef<number | null>(null);
  
  const options = Array.from({ length: max - min + 1 }, (_, i) => min + i);
  const itemHeight = 48; // h-12 = 48px

  // 初始化位置
  useEffect(() => {
    if (scrollRef.current && !isUserInteracting.current) {
      const index = value - min;
      scrollRef.current.scrollTop = index * itemHeight;
      setVisualValue(value);
    }
  }, [value, min]);

  const handleScroll = () => {
    if (!scrollRef.current || isEditing) return;

    isUserInteracting.current = true;
    
    // 实时计算当前处于中心的数字（仅用于视觉预览）
    const scrollTop = scrollRef.current.scrollTop;
    const currentIndex = Math.round(scrollTop / itemHeight);
    const currentVal = options[currentIndex];
    if (currentVal !== undefined && currentVal !== visualValue) {
      setVisualValue(currentVal);
    }

    // 清除定时器，等待物理惯性停止
    if (scrollEndTimeout.current) window.clearTimeout(scrollEndTimeout.current);
    
    scrollEndTimeout.current = window.setTimeout(() => {
      if (!scrollRef.current) return;
      
      const finalScrollTop = scrollRef.current.scrollTop;
      const finalIndex = Math.round(finalScrollTop / itemHeight);
      const finalValue = options[finalIndex];

      if (finalValue !== undefined) {
        // 判定：此时才触发正式的设定逻辑
        onChange(finalValue);
        setVisualValue(finalValue);

        // 物理校准：平滑对齐到正中心
        scrollRef.current.scrollTo({
          top: finalIndex * itemHeight,
          behavior: 'smooth'
        });
      }

      isUserInteracting.current = false;
    }, 150); // 150ms 无滚动判定为惯性停止
  };

  const handleInputSubmit = () => {
    const num = parseInt(inputValue, 10);
    if (!isNaN(num) && num >= min && num <= max) {
      onChange(num);
      setVisualValue(num);
    }
    setIsEditing(false);
  };

  return (
    <div className="flex flex-col items-center w-24 select-none">
      <span className="text-xs font-bold text-slate-400 mb-2 uppercase tracking-widest">{label}</span>
      
      <div className="relative w-full h-36 bg-slate-100/30 rounded-3xl overflow-hidden border border-slate-100 shadow-[inset_0_2px_4px_rgba(0,0,0,0.05)]">
        {/* 中心选定框指示器 */}
        <div className="absolute top-12 left-0 right-0 h-12 bg-white/80 border-y border-indigo-100/50 pointer-events-none z-10 shadow-sm"></div>
        
        {isEditing ? (
          <div className="absolute inset-0 flex items-center justify-center bg-white z-20">
            <input
              autoFocus
              type="number"
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              onBlur={handleInputSubmit}
              onKeyDown={(e) => e.key === 'Enter' && handleInputSubmit()}
              className="w-16 h-10 text-center text-xl font-bold text-indigo-600 bg-transparent border-b-2 border-indigo-500 outline-none"
            />
          </div>
        ) : (
          <div
            ref={scrollRef}
            onScroll={handleScroll}
            onClick={() => {
              setIsEditing(true);
              setInputValue(visualValue.toString());
            }}
            className="absolute inset-0 overflow-y-auto no-scrollbar snap-y snap-mandatory cursor-pointer"
            style={{ 
              WebkitOverflowScrolling: 'touch', // 启用 iOS/Safari 物理惯性
              scrollSnapType: 'y mandatory',
              paddingTop: '48px',   
              paddingBottom: '48px'
            }}
          >
            {options.map((opt) => {
              const isSelected = opt === visualValue;
              return (
                <div
                  key={opt}
                  className={`h-12 flex items-center justify-center text-xl snap-center transition-all duration-200 ${
                    isSelected 
                      ? 'text-indigo-600 font-bold scale-125' 
                      : 'text-slate-300 opacity-40 scale-90'
                  }`}
                >
                  {opt.toString().padStart(2, '0')}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

export default WheelPicker;
