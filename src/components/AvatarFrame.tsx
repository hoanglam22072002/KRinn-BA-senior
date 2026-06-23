import React from 'react';
import { CharacterConfig, FRAME_PRESETS, FramePreset } from '../types';

interface AvatarFrameProps {
  character: CharacterConfig;
  size?: 'sm' | 'lg';
}

export default function AvatarFrame({ character, size = 'lg' }: AvatarFrameProps) {
  // Find current selected frame or fall back to the first fantasy frame
  const selectedFrameId = character.frameId || 'frame-angel-emerald';
  const frame: FramePreset = FRAME_PRESETS.find(f => f.id === selectedFrameId) || FRAME_PRESETS[0];

  const isLg = size === 'lg';

  // Sizing styles
  const containerClasses = isLg 
    ? 'w-28 h-28 text-5xl' 
    : 'w-10 h-10 text-lg';

  // Default content if no custom avatar is uploaded
  const getDefaultAvatarContent = () => {
    switch (character.gender) {
      case 'nam':
        return { emoji: '👦', bg: 'bg-gradient-to-tr from-sky-450 to-blue-600 text-white' };
      case 'nu':
        return { emoji: '👧', bg: 'bg-gradient-to-tr from-pink-450 to-rose-600 text-white' };
      case 'agile_ba':
        return { emoji: '⚡', bg: 'bg-gradient-to-tr from-amber-400 to-emerald-600 text-[#121F1A]' };
      case 'khac':
      default:
        return { emoji: '🥷', bg: 'bg-gradient-to-tr from-gray-700 to-slate-900 text-white' };
    }
  };

  const defaultAvatar = getDefaultAvatarContent();

  return (
    <div className={`relative flex items-center justify-center shrink-0 ${isLg ? 'w-36 h-36' : 'w-14 h-14'}`} id={`frame-avatar-${character.frameId || 'default'}-${size}`}>
      
      {/* Outer Glow of Selected Frame */}
      <div className={`absolute inset-2 md:inset-3 rounded-full blur-md opacity-60 z-0 animate-pulse ${frame.glowClass}`} />

      {/* Main Circular Profile Photo box */}
      <div className={`relative z-10 rounded-full flex items-center justify-center overflow-hidden bg-white shadow-inner transition-transform duration-300 ${containerClasses} ${frame.borderClass} ${frame.ringClass}`}>
        
        {character.customAvatarData ? (
          <img 
            src={character.customAvatarData} 
            alt={character.name} 
            className="w-full h-full object-cover rounded-full" 
            referrerPolicy="no-referrer"
          />
        ) : (
          <div className={`w-full h-full flex items-center justify-center font-display rounded-full ${defaultAvatar.bg}`}>
            <span className={`${isLg ? 'text-5xl animate-bounce duration-1000' : 'text-lg'}`}>
              {defaultAvatar.emoji}
            </span>
          </div>
        )}
      </div>

      {/* --- FRAME DECORATIONS --- */}
      
      {/* LEFT WING DECORATION */}
      {frame.leftWing && (
        <div 
          className={`absolute z-20 pointer-events-none select-none transition-transform duration-500 hover:scale-125 ${
            isLg 
              ? '-left-1 md:left-0 text-3xl md:text-4xl -rotate-12 animate-pulse' 
              : 'left-0 text-md -rotate-12'
          }`}
          style={{ transformOrigin: 'right center', filter: 'drop-shadow(0 2px 4px rgba(0,0,0,0.25))' }}
        >
          {frame.leftWing}
        </div>
      )}

      {/* RIGHT WING DECORATION */}
      {frame.rightWing && (
        <div 
          className={`absolute z-20 pointer-events-none select-none transition-transform duration-500 hover:scale-125 ${
            isLg 
              ? '-right-1 md:right-0 text-3xl md:text-4xl rotate-12 animate-pulse' 
              : 'right-0 text-md rotate-12'
          }`}
          style={{ transformOrigin: 'left center', filter: 'drop-shadow(0 2px 4px rgba(0,0,0,0.25))' }}
        >
          {frame.rightWing}
        </div>
      )}

      {/* TOP GEMSTONE */}
      {frame.gemTop && (
        <div 
          className={`absolute z-25 pointer-events-none select-none animate-bounce ${
            isLg 
              ? 'top-0.5 md:top-1.5 text-xl' 
              : 'top-1 text-[9px]'
          }`}
          style={{ filter: 'drop-shadow(0 0 4px currentColor)' }}
        >
          {frame.gemTop}
        </div>
      )}

      {/* BOTTOM GEMSTONE */}
      {frame.gemBottom && (
        <div 
          className={`absolute z-25 pointer-events-none select-none ${
            isLg 
              ? 'bottom-0.5 md:bottom-1.5 text-xl' 
              : 'bottom-1 text-[9px]'
          }`}
          style={{ filter: 'drop-shadow(0 0 4px currentColor)' }}
        >
          {frame.gemBottom}
        </div>
      )}

    </div>
  );
}
