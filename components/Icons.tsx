
import React from 'react';

// 彩铅滤镜与纹理：提供手绘抖动感和蜡质笔触纹理
const PencilFilter = () => (
  <svg width="0" height="0" className="absolute">
    <defs>
      {/* 轮廓抖动滤镜 */}
      <filter id="sketch-filter">
        <feTurbulence type="fractalNoise" baseFrequency="0.04" numOctaves="3" result="noise" />
        <feDisplacementMap in="SourceGraphic" in2="noise" scale="2.5" />
      </filter>

      {/* 彩铅笔触纹理滤镜 */}
      <filter id="pencil-texture">
        <feTurbulence type="fractalNoise" baseFrequency="0.8" numOctaves="4" result="texture" />
        <feColorMatrix type="matrix" values="0 0 0 0 0, 0 0 0 0 0, 0 0 0 0 0, 0 0 0 -1.5 1.5" />
        <feComposite operator="in" in="SourceGraphic" result="texturedGraphic" />
      </filter>
      
      {/* 渐变色定义，模拟彩铅叠色 */}
      <linearGradient id="pencil-grad-blue" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" style={{ stopColor: '#818cf8', stopOpacity: 1 }} />
        <stop offset="100%" style={{ stopColor: '#6366f1', stopOpacity: 0.8 }} />
      </linearGradient>
      <linearGradient id="pencil-grad-red" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" style={{ stopColor: '#f87171', stopOpacity: 1 }} />
        <stop offset="100%" style={{ stopColor: '#ef4444', stopOpacity: 0.8 }} />
      </linearGradient>
    </defs>
  </svg>
);

const IconWrapper = ({ children, className = "", strokeColor = "currentColor" }: { children: React.ReactNode, className?: string, strokeColor?: string }) => (
  <svg 
    viewBox="0 0 24 24" 
    className={`w-full h-full fill-none ${className}`}
    style={{ filter: 'url(#sketch-filter)' }}
    stroke={strokeColor}
    strokeWidth="1.8"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    {children}
  </svg>
);

// 辅助组件：带有纹理的填充路径
const TexturedPath = ({ d, color, opacity = 0.6 }: { d: string, color: string, opacity?: number }) => (
  <path 
    d={d} 
    fill={color} 
    fillOpacity={opacity} 
    style={{ filter: 'url(#pencil-texture)' }} 
    stroke="none"
  />
);

export const ChestIcon = () => (
  <IconWrapper strokeColor="#f472b6">
    <TexturedPath color="#fbcfe8" d="M12 20c4-1 8-4 8-9V7l-8-3-8 3v4c0 5 4 8 8 9z" />
    <path d="M6 10c2 0 4 1 6 3 2-2 4-3 6-3" />
    <path d="M12 4v16" strokeOpacity="0.3" />
  </IconWrapper>
);

export const BackIcon = () => (
  <IconWrapper strokeColor="#4ade80">
    <TexturedPath color="#bbf7d0" d="M5 4l7 1 7-1v3c-1 6-3 11-7 13-4-2-6-7-7-13V4z" />
    <path d="M12 5v14" />
    <path d="M8 8c2 1 6 1 8 0" />
  </IconWrapper>
);

export const ShouldersIcon = () => (
  <IconWrapper strokeColor="#fb923c">
    <TexturedPath color="#ffedd5" d="M12 7c-3 0-6 1-8 4v2c2 3 5 4 8 4s6-1 8-4v-2c-2-3-5-4-8-4z" />
    <circle cx="4" cy="11" r="2" stroke="none" fill="#fdba74" style={{ filter: 'url(#pencil-texture)' }} />
    <circle cx="20" cy="11" r="2" stroke="none" fill="#fdba74" style={{ filter: 'url(#pencil-texture)' }} />
    <path d="M8 8c1-1 3-1 4-1s3 0 4 1" />
  </IconWrapper>
);

export const ArmsIcon = () => (
  <IconWrapper strokeColor="#fbbf24">
    <TexturedPath color="#fef3c7" d="M15 13c-2 0-4-1-5-3-1 2-3 3-5 3v4c2 0 4-1 5-3 1 2 3 3 5 3v-4z" />
    <path d="M10 10c0-3 3-5 5-5s5 2 5 5v3" />
    <path d="M4 10v3" />
  </IconWrapper>
);

export const AbsIcon = () => (
  <IconWrapper strokeColor="#a78bfa">
    <TexturedPath color="#ddd6fe" d="M6 4h12v16H6z" />
    <path d="M12 4v16" strokeOpacity="0.4" />
    <path d="M8 8h8M8 12h8M8 16h8" strokeWidth="1.2" />
  </IconWrapper>
);

export const LegsIcon = () => (
  <IconWrapper strokeColor="#60a5fa">
    <TexturedPath color="#dbeafe" d="M9 4l1 17M15 4l-1 17" />
    <path d="M9 4l1 17M15 4l-1 17" />
    <path d="M7 6c2 1 4 1 6 0 2 1 4 1 6 0" strokeOpacity="0.4" />
  </IconWrapper>
);

export const GlutesIcon = () => (
  <IconWrapper strokeColor="#f472b6">
    <TexturedPath color="#fce7f3" d="M4 8c2-2 5-3 8-3s6 1 8 3v5c0 4-3 7-8 8-5-1-8-4-8-8V8z" />
    <path d="M12 5c0 5-2 10-6 12M12 5c0 5 2 10 6 12" />
  </IconWrapper>
);

export const CardioIcon = () => (
  <IconWrapper strokeColor="#f87171">
    <TexturedPath color="#fee2e2" d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
    <path d="M7 12h3l1-2 2 4 1-2h3" />
  </IconWrapper>
);

export const AnaerobicIcon = () => (
  <IconWrapper strokeColor="#818cf8">
    {/* 哑铃本体 - 模仿图片中的卡通圆润造型 */}
    <rect x="2" y="10" width="4" height="6" rx="2" fill="#c7d2fe" style={{ filter: 'url(#pencil-texture)' }} stroke="none" />
    <rect x="18" y="10" width="4" height="6" rx="2" fill="#c7d2fe" style={{ filter: 'url(#pencil-texture)' }} stroke="none" />
    
    <path d="M2 10h4v6H2zM18 10h4v6h-4z" />
    <path d="M6 13h12" strokeWidth="3" />
    
    {/* 哑铃装饰线条 - 增加卡通细节 */}
    <path d="M3 11v4M20 11v4M4 11l-1 2M21 11l-1 2" strokeWidth="0.8" strokeOpacity="0.6" />
    <path d="M10 11.5c1-1 3-1 4 0" strokeOpacity="0.4" />
  </IconWrapper>
);

export const PrepIcon = () => (
  <IconWrapper strokeColor="#fbbf24">
    <path d="M4 16h4l2-3 4 1 5-4v5h1" />
    <path d="M4 16s-1 0-1 1v2h18v-2s0-1-1-1" fill="#fef3c7" fillOpacity="0.4" style={{ filter: 'url(#pencil-texture)' }} />
  </IconWrapper>
);

export const WorkIcon = () => (
  <IconWrapper strokeColor="#4ade80">
    <rect x="2" y="7" width="4" height="10" rx="2" fill="#bbf7d0" style={{ filter: 'url(#pencil-texture)' }} stroke="none" />
    <rect x="18" y="7" width="4" height="10" rx="2" fill="#bbf7d0" style={{ filter: 'url(#pencil-texture)' }} stroke="none" />
    <path d="M2 7h4v10H2zM18 7h4v10h-4z" />
    <path d="M6 12h12" strokeWidth="2.5" />
  </IconWrapper>
);

export const RestIcon = () => (
  <IconWrapper strokeColor="#f87171">
    <path d="M8 9h8v10a2 2 0 0 1-2 2h-4a2 2 0 0 1-2-2V9z" fill="#fee2e2" fillOpacity="0.5" style={{ filter: 'url(#pencil-texture)' }} />
    <path d="M8 9c0-1.5 1-3.5 4-3.5s4 2 4 3.5M10 2.5h4v3h-4z" />
    <path d="M9 12h6M9 15h6" strokeOpacity="0.3" strokeWidth="1" />
  </IconWrapper>
);

export const CyclesIcon = () => (
  <IconWrapper strokeColor="#818cf8">
    <path d="M17 1l4 4-4 4M3 11V9a4 4 0 0 1 4-4h14" />
    <path d="M7 23l-4-4 4-4M21 13v2a4 4 0 0 1-4 4H3" />
  </IconWrapper>
);

export const RoundsIcon = () => (
  <IconWrapper strokeColor="#c084fc">
    <path d="M12 2v4M5 12a7 7 0 0 1 14 0v3H5v-3z" fill="#f3e8ff" fillOpacity="0.4" style={{ filter: 'url(#pencil-texture)' }} />
    <rect x="4" y="15" width="16" height="4" rx="2" />
  </IconWrapper>
);

export const LongRestIcon = () => (
  <IconWrapper strokeColor="#818cf8">
    <path d="M3 11h18M5 11v4M19 11v4M4 15h16" />
  </IconWrapper>
);

export const CoolDownIcon = () => (
  <IconWrapper strokeColor="#60a5fa">
    <path d="M12 2v20M2 12h20M4.93 4.93l14.14 14.14M4.93 19.07L19.07 4.93" />
  </IconWrapper>
);

export const GlobalSketchEffect = PencilFilter;
