import React from 'react';
import type { CharacterId, FishingWord } from '../data/fishingData';

/**
 * Cute cartoon character portraits crafted as clean self-contained SVGs (100% offline-safe).
 */
export const CharacterPortrait: React.FC<{ id: CharacterId; className?: string }> = ({
  id,
  className = 'h-24 w-24',
}) => {
  if (id === 'cat') {
    return (
      <svg viewBox="0 0 120 120" className={className} aria-label="Milo the Cat">
        <circle cx="60" cy="60" r="54" fill="#FFF4D6" />
        {/* Ears */}
        <path d="M27 50 L24 22 L48 36 Z" fill="#F9C77B" stroke="#8C5A2B" strokeWidth="3" strokeLinejoin="round" />
        <path d="M30 44 L29 29 L42 38 Z" fill="#FFB7C5" />
        <path d="M93 50 L96 22 L72 36 Z" fill="#F9C77B" stroke="#8C5A2B" strokeWidth="3" strokeLinejoin="round" />
        <path d="M90 44 L91 29 L78 38 Z" fill="#FFB7C5" />
        {/* Head */}
        <ellipse cx="60" cy="66" rx="36" ry="30" fill="#FDE0A6" stroke="#8C5A2B" strokeWidth="3" />
        {/* Forehead stripes */}
        <path d="M52 40 L54 49 M60 38 L60 48 M68 40 L66 49" stroke="#E29A45" strokeWidth="3.5" strokeLinecap="round" />
        {/* Fishing sun hat */}
        <ellipse cx="60" cy="36" rx="32" ry="7" fill="#63C8A4" stroke="#2D7E62" strokeWidth="2.5" />
        <path d="M40 35 Q42 16 60 16 Q78 16 80 35 Z" fill="#82DBBC" stroke="#2D7E62" strokeWidth="2.5" />
        <rect x="40" y="29" width="40" height="5" rx="2.5" fill="#FF758F" />
        {/* Eyes & cheeks */}
        <circle cx="46" cy="64" r="5.5" fill="#2A3142" />
        <circle cx="44.2" cy="62" r="1.9" fill="#FFFFFF" />
        <circle cx="74" cy="64" r="5.5" fill="#2A3142" />
        <circle cx="72.2" cy="62" r="1.9" fill="#FFFFFF" />
        <ellipse cx="36" cy="72" rx="6" ry="3.8" fill="#FF9EB5" opacity="0.7" />
        <ellipse cx="84" cy="72" rx="6" ry="3.8" fill="#FF9EB5" opacity="0.7" />
        {/* Nose & smile */}
        <path d="M56 71 Q60 67 64 71 Q60 76 56 71 Z" fill="#FF758F" />
        <path d="M52 77 Q56 81 60 76 Q64 81 68 77" fill="none" stroke="#8C5A2B" strokeWidth="2.5" strokeLinecap="round" />
        {/* Whiskers */}
        <path d="M22 68 L33 70 M22 76 L33 74 M98 68 L87 70 M98 76 L87 74" stroke="#8C5A2B" strokeWidth="2" strokeLinecap="round" />
      </svg>
    );
  }

  if (id === 'dog') {
    return (
      <svg viewBox="0 0 120 120" className={className} aria-label="Biscuit the Dog">
        <circle cx="60" cy="60" r="54" fill="#E1F4FF" />
        {/* Floppy ears */}
        <ellipse cx="26" cy="62" rx="14" ry="23" transform="rotate(14 26 62)" fill="#A8744B" stroke="#6E4627" strokeWidth="3" />
        <ellipse cx="94" cy="62" rx="14" ry="23" transform="rotate(-14 94 62)" fill="#A8744B" stroke="#6E4627" strokeWidth="3" />
        {/* Head */}
        <ellipse cx="60" cy="63" rx="34" ry="31" fill="#F2D2B1" stroke="#6E4627" strokeWidth="3" />
        {/* Snout */}
        <ellipse cx="60" cy="75" rx="17" ry="12" fill="#FFF7EE" />
        {/* Blue Bandana at bottom */}
        <path d="M35 88 Q60 105 85 88 L60 108 Z" fill="#3B9FE6" stroke="#1E6EA8" strokeWidth="2.5" strokeLinejoin="round" />
        {/* Cap */}
        <path d="M32 42 Q34 18 60 18 Q86 18 88 42 Z" fill="#3B9FE6" stroke="#1E6EA8" strokeWidth="2.5" />
        <path d="M40 42 L84 42 Q89 48 76 49 L44 49 Z" fill="#FFE07D" stroke="#C79619" strokeWidth="2" />
        {/* Eyes */}
        <circle cx="46" cy="60" r="5.5" fill="#2A3142" />
        <circle cx="44.2" cy="58" r="1.9" fill="#FFFFFF" />
        <circle cx="74" cy="60" r="5.5" fill="#2A3142" />
        <circle cx="72.2" cy="58" r="1.9" fill="#FFFFFF" />
        <ellipse cx="36" cy="69" rx="5.5" ry="3.5" fill="#FF9EB5" opacity="0.6" />
        <ellipse cx="84" cy="69" rx="5.5" ry="3.5" fill="#FF9EB5" opacity="0.6" />
        {/* Nose & happy tongue */}
        <ellipse cx="60" cy="70" rx="6" ry="4.5" fill="#2A3142" />
        <circle cx="58" cy="68.5" r="1.5" fill="#FFFFFF" opacity="0.7" />
        <path d="M52 78 Q60 85 68 78" fill="none" stroke="#6E4627" strokeWidth="2.5" strokeLinecap="round" />
        <path d="M56 81 Q60 90 64 81 Z" fill="#FF758F" />
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 120 120" className={className} aria-label="Pip the Goldfish">
      <circle cx="60" cy="60" r="54" fill="#FFE8EE" />
      {/* Tail fin */}
      <path d="M84 62 Q108 42 104 62 Q108 82 84 62 Z" fill="#FF8DA1" stroke="#CC4D66" strokeWidth="2.5" strokeLinejoin="round" />
      {/* Top fin */}
      <path d="M40 38 Q56 18 72 38 Z" fill="#FFB347" stroke="#CC7318" strokeWidth="2.5" strokeLinejoin="round" />
      {/* Round body */}
      <ellipse cx="55" cy="62" rx="34" ry="28" fill="#FFB85C" stroke="#CC7318" strokeWidth="3" />
      {/* Belly shimmer */}
      <ellipse cx="52" cy="74" rx="22" ry="12" fill="#FFE8BA" />
      {/* Side fin */}
      <ellipse cx="68" cy="70" rx="10" ry="6" transform="rotate(24 68 70)" fill="#FF9EBC" stroke="#CC4D66" strokeWidth="2" />
      {/* Captain mini hat */}
      <path d="M36 37 Q42 20 62 24 Q64 36 58 39 Z" fill="#FFFFFF" stroke="#3B9FE6" strokeWidth="2.5" />
      <path d="M35 38 L59 41" stroke="#3B9FE6" strokeWidth="4" strokeLinecap="round" />
      {/* Big sparkling eye */}
      <circle cx="42" cy="57" r="7.5" fill="#FFFFFF" stroke="#CC7318" strokeWidth="2" />
      <circle cx="40" cy="57" r="4.3" fill="#2A3142" />
      <circle cx="38.5" cy="55" r="1.7" fill="#FFFFFF" />
      {/* Blush & kissy mouth */}
      <ellipse cx="32" cy="69" rx="5.5" ry="3.2" fill="#FF758F" opacity="0.65" />
      <ellipse cx="23" cy="62" rx="4.2" ry="5" fill="#FF758F" stroke="#CC4D66" strokeWidth="1.8" />
      {/* Cute bubbles */}
      <circle cx="15" cy="48" r="4" fill="#FFFFFF" stroke="#7CCBF5" strokeWidth="1.8" />
      <circle cx="21" cy="36" r="2.6" fill="#FFFFFF" stroke="#7CCBF5" strokeWidth="1.5" />
    </svg>
  );
};

export const WordPictureBadge: React.FC<{ word: FishingWord; size?: 'sm' | 'md' | 'lg' }> = ({
  word,
  size = 'md',
}) => {
  const dims =
    size === 'sm'
      ? 'h-12 w-12 text-2xl rounded-xl'
      : size === 'lg'
        ? 'h-24 w-24 text-5xl rounded-3xl'
        : 'h-16 w-16 text-3xl rounded-2xl';

  return (
    <div
      className={`flex shrink-0 items-center justify-center border-2 border-white shadow-sm ${dims}`}
      style={{ backgroundColor: word.bg }}
      aria-hidden="true"
    >
      <span className="leading-none">{word.emoji}</span>
    </div>
  );
};
