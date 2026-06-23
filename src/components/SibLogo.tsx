import React from 'react';

interface SibLogoProps {
  className?: string;
  size?: 'sm' | 'md' | 'lg';
  showText?: boolean;
}

export default function SibLogo({ className = '', size = 'md', showText = true }: SibLogoProps) {
  // Dimension mappings
  const dimensions = {
    sm: { width: 36, height: 36 },
    md: { width: 80, height: 80 },
    lg: { width: 150, height: 150 },
  };

  const { width, height } = dimensions[size];

  return (
    <div className={`flex items-center gap-3 ${className}`} id="sib-brand-logo-container">
      {/* SVG rendering of the Lotus-Lightbulb logo */}
      <div className="relative shrink-0 select-none" style={{ width, height }}>
        {/* Decorative ambient glowing aura for High-brand recognition */}
        <div className="absolute inset-0 bg-emerald-400 rounded-full blur-lg opacity-10 animate-pulse duration-3000" />
        
        <svg
          viewBox="0 0 200 200"
          width="100%"
          height="100%"
          className="relative z-10 filter drop-shadow-[0_2px_5px_rgba(16,185,129,0.15)] overflow-visible"
        >
          {/* Base stem / curve plate */}
          <path
            d="M 60,135 Q 100,145 140,135"
            fill="none"
            stroke="#1B4230"
            strokeWidth="3.5"
            strokeLinecap="round"
          />

          {/* Left Outermost Petal - Dark Green */}
          <path
            d="M 100,135 C 70,128 40,110 65,90 C 78,80 92,105 100,135 Z"
            fill="url(#leftOuterGrad)"
            stroke="#1b4d3e"
            strokeWidth="1.5"
          />

          {/* Left Inner Petal - Medium Green */}
          <path
            d="M 100,135 C 80,115 65,85 85,73 C 95,65 98,105 100,135 Z"
            fill="url(#leftInnerGrad)"
            stroke="#1b5a45"
            strokeWidth="1.5"
          />

          {/* Right Outermost Petal - Dark Green */}
          <path
            d="M 100,135 C 130,128 160,110 135,90 C 122,80 108,105 100,135 Z"
            fill="url(#rightOuterGrad)"
            stroke="#1b4d3e"
            strokeWidth="1.5"
          />

          {/* Right Inner Petal - Medium Green */}
          <path
            d="M 100,135 C 120,115 135,85 115,73 C 105,65 102,105 100,135 Z"
            fill="url(#rightInnerGrad)"
            stroke="#1b5a45"
            strokeWidth="1.5"
          />

          {/* Center Petal - Special Yellow Glowing Lightbulb representing "Idea / Ý Tưởng" */}
          <path
            d="M 100,135 C 84,115 84,70 100,50 C 116,70 116,115 100,135 Z"
            fill="url(#centerLightbulbGrad)"
            stroke="#15803d"
            strokeWidth="2"
            className="animate-pulse"
            style={{ animationDuration: '2.5s' }}
          />

          {/* Lightbulb Filament Pattern inside the yellow petal */}
          <path
            d="M 95,110 Q 100,90 105,110 M 100,92 L 100,115"
            fill="none"
            stroke="#78350f"
            strokeWidth="1.5"
            strokeLinecap="round"
            opacity="0.8"
          />
          <path
            d="M 90,83 L 110,83 M 92,86 L 108,86"
            fill="none"
            stroke="#78350f"
            strokeWidth="1"
            strokeLinecap="round"
            opacity="0.75"
          />

          {/* "KRin" outline font displayed on upper left */}
          <text
            x="32"
            y="68"
            fontFamily="system-ui, -apple-system, sans-serif"
            fontWeight="bold"
            fontSize="18"
            fill="#fae8ff"
            stroke="#15803d"
            strokeWidth="1.2"
            strokeLinejoin="round"
            className="font-black"
          >
            KRin
          </text>

          {/* Decorative small light particles */}
          <circle cx="100" cy="40" r="2" fill="#fbbf24" className="animate-ping" style={{ animationDuration: '2s' }} />
          <circle cx="78" cy="55" r="1.5" fill="#34d399" />
          <circle cx="122" cy="55" r="1.5" fill="#34d399" />

          {/* Gradients declarations */}
          <defs>
            {/* Center Yellow Petal */}
            <radialGradient id="centerLightbulbGrad" cx="50%" cy="60%" r="50%" fx="50%" fy="50%">
              <stop offset="0%" stopColor="#fef08a" />
              <stop offset="70%" stopColor="#eab308" />
              <stop offset="100%" stopColor="#854d0e" />
            </radialGradient>

            {/* Left Outermost Petal */}
            <linearGradient id="leftOuterGrad" x1="0%" y1="100%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#14532d" />
              <stop offset="60%" stopColor="#166534" />
              <stop offset="100%" stopColor="#22c55e" />
            </linearGradient>

            {/* Left Inner Petal */}
            <linearGradient id="leftInnerGrad" x1="0%" y1="100%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#15803d" />
              <stop offset="70%" stopColor="#22c55e" />
              <stop offset="100%" stopColor="#86efac" />
            </linearGradient>

            {/* Right Outermost Petal */}
            <linearGradient id="rightOuterGrad" x1="100%" y1="100%" x2="0%" y2="0%">
              <stop offset="0%" stopColor="#14532d" />
              <stop offset="60%" stopColor="#166534" />
              <stop offset="100%" stopColor="#22c55e" />
            </linearGradient>

            {/* Right Inner Petal */}
            <linearGradient id="rightInnerGrad" x1="100%" y1="100%" x2="0%" y2="0%">
              <stop offset="0%" stopColor="#15803d" />
              <stop offset="70%" stopColor="#22c55e" />
              <stop offset="100%" stopColor="#86efac" />
            </linearGradient>
          </defs>
        </svg>

        {/* Floating miniature glow */}
        <span className="absolute bottom-1 right-2 w-1.5 h-1.5 bg-yellow-400 rounded-full animate-ping pointer-events-none select-none" />
      </div>

      {/* Slogan text on demand: "Ý tưởng = Thực tế" */}
      {showText && (
        <div className="flex flex-col text-left select-none">
          <div className="flex items-center gap-1">
            <span className="text-secondary font-display font-black tracking-wide text-xs uppercase leading-tight">
              SIB
            </span>
            <span className="text-[10px] text-emerald-400 font-bold bg-emerald-900/40 px-1.5 py-0.2 rounded">
              KRin
            </span>
          </div>
          
          <div className="flex items-center gap-1.5 mt-0.5">
            <span className="text-[10px] font-medium text-gray-300 italic tracking-tight">Ý tưởng</span>
            
            {/* The double bar "=" custom styled to mimic paint brush strokes */}
            <div className="flex flex-col gap-[2px] justify-center items-center py-1">
              <span className="w-4 h-[2px] bg-emerald-400 rounded-sm" />
              <span className="w-4 h-[2px] bg-emerald-400 rounded-sm" />
            </div>
            
            <span className="text-[10px] font-medium text-emerald-300 italic tracking-tight">Thực tế</span>
          </div>
        </div>
      )}
    </div>
  );
}
