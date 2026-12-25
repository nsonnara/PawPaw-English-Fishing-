import React, { useState } from 'react';
import {
  ArrowLeft,
  BookOpen,
  Check,
  Coins,
  Lock,
  Play,
  RotateCcw,
  Star,
  Trophy,
  Volume2,
} from 'lucide-react';
import {
  CHARACTERS,
  FISHING_WORDS,
  LEVEL_CONFIGS,
  type CharacterId,
  type FishingWord,
  type LevelId,
} from '../data/fishingData';
import type { FishingSaveData } from '../lib/fishingStorage';
import { CharacterPortrait, WordPictureBadge } from './WordArt';

interface WelcomeProps {
  save: FishingSaveData;
  onStart: () => void;
  onCharacters: () => void;
  onLevels: () => void;
  onCollection: () => void;
}

export const WelcomeScreen: React.FC<WelcomeProps> = ({
  save,
  onStart,
  onCharacters,
  onLevels,
  onCollection,
}) => {
  const totalStars =
    save.levelProgress[1].stars + save.levelProgress[2].stars + save.levelProgress[3].stars;

  return (
    <div className="pointer-events-none absolute inset-0 z-20 flex flex-col items-center justify-between p-5 sm:p-8">
      {/* Top quiet stats strip */}
      <div className="pointer-events-auto flex items-center gap-3 rounded-full border-2 border-white bg-white/95 px-5 py-2 shadow-md">
        <span className="flex items-center gap-1.5 font-display text-base font-bold text-[#C27803]">
          <Coins className="h-4.5 w-4.5 text-[#F5B428]" aria-hidden="true" />
          {save.coins}
        </span>
        <span className="h-4 w-px bg-[#E5E9F0]" aria-hidden="true" />
        <span className="flex items-center gap-1.5 font-display text-base font-bold text-[#D97706]">
          <Star className="h-4.5 w-4.5 fill-[#F5B428] text-[#F5B428]" aria-hidden="true" />
          {totalStars}/9
        </span>
        <span className="h-4 w-px bg-[#E5E9F0]" aria-hidden="true" />
        <span className="flex items-center gap-1.5 font-display text-base font-bold text-[#2CB67D]">
          <BookOpen className="h-4.5 w-4.5" aria-hidden="true" />
          {save.learnedWordIds.length}/{FISHING_WORDS.length}
        </span>
      </div>

      {/* Center hero title anchored cleanly at lower-center so 3D angler & pond stay clearly visible */}
      <div className="pointer-events-auto mb-2 flex w-full max-w-lg flex-col items-center text-center animate-pop-in">
        <div className="rounded-3xl border-4 border-white bg-white/95 px-7 py-6 shadow-xl sm:px-9 sm:py-7">
          <h1 className="font-display text-3xl font-bold tracking-tight text-[#2A3142] sm:text-5xl">
            PawPaw <span className="text-[#3B9FE6]">English</span>{' '}
            <span className="text-[#FF758F]">Fishing</span>
          </h1>
          <p className="mt-2 text-sm font-semibold text-[#5C6478] sm:text-base">
            Catch floating letter fish &amp; spell English words! · ตกปลาตัวอักษรแสนสนุก
          </p>

          <div className="mt-6 flex flex-col items-center gap-3">
            <button
              type="button"
              onClick={onStart}
              className="btn-toy flex min-h-[54px] w-full max-w-xs cursor-pointer items-center justify-center gap-2.5 rounded-2xl border-b-4 border-[#1B8A5C] bg-[#2CB67D] px-8 py-3 font-display text-xl font-bold text-white shadow-lg"
            >
              <Play className="h-6 w-6 fill-current" aria-hidden="true" />
              <span>Start Game</span>
            </button>

            <div className="grid w-full max-w-sm grid-cols-3 gap-2.5 pt-1">
              <button
                type="button"
                onClick={onCharacters}
                className="btn-toy min-h-[44px] cursor-pointer rounded-xl border-b-4 border-[#D6A51C] bg-[#FFE89A] px-2.5 py-2 font-display text-xs font-bold text-[#5E4200] sm:text-sm"
              >
                Characters
              </button>
              <button
                type="button"
                onClick={onLevels}
                className="btn-toy min-h-[44px] cursor-pointer rounded-xl border-b-4 border-[#277BB8] bg-[#B8E6F7] px-2.5 py-2 font-display text-xs font-bold text-[#15486E] sm:text-sm"
              >
                Levels
              </button>
              <button
                type="button"
                onClick={onCollection}
                className="btn-toy min-h-[44px] cursor-pointer rounded-xl border-b-4 border-[#8A67D1] bg-[#E5DBFF] px-2.5 py-2 font-display text-xs font-bold text-[#41287A] sm:text-sm"
              >
                Collection
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

interface CharacterScreenProps {
  save: FishingSaveData;
  onSelect: (id: CharacterId) => void;
  onUnlock: (id: CharacterId, cost: number) => void;
  onBack: () => void;
  onPlay: () => void;
}

export const CharacterScreen: React.FC<CharacterScreenProps> = ({
  save,
  onSelect,
  onUnlock,
  onBack,
  onPlay,
}) => {
  return (
    <div className="absolute inset-0 z-20 flex items-center justify-center overflow-y-auto p-4 sm:p-6">
      <div className="w-full max-w-3xl rounded-3xl border-4 border-white bg-[#FAFBFD]/95 p-5 shadow-2xl animate-pop-in sm:p-7">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={onBack}
            className="btn-toy flex min-h-[42px] cursor-pointer items-center gap-1.5 rounded-xl bg-[#EDF1F7] px-4 py-2 font-display text-sm font-bold text-[#2A3142]"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Back
          </button>
          <h2 className="font-display text-2xl font-bold text-[#2A3142] sm:text-3xl">
            Choose Your Fisher
          </h2>
          <div className="flex items-center gap-1.5 rounded-full bg-[#FFF4D6] px-4 py-1.5 font-display text-base font-bold text-[#B36B00]">
            <Coins className="h-4.5 w-4.5 text-[#F5B428]" aria-hidden="true" />
            {save.coins}
          </div>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
          {CHARACTERS.map((char) => {
            const unlocked = save.unlockedCharacters.includes(char.id);
            const active = save.selectedCharacter === char.id;
            const canAfford = save.coins >= char.cost;

            return (
              <div
                key={char.id}
                className={`flex flex-col items-center rounded-2xl border-3 p-4 text-center transition-colors ${
                  active
                    ? 'border-[#2CB67D] bg-[#F2FCF7]'
                    : 'border-white bg-white shadow-sm'
                }`}
              >
                <CharacterPortrait id={char.id} className="h-24 w-24" />
                <h3 className="mt-3 font-display text-lg font-bold text-[#2A3142]">{char.name}</h3>
                <p className="text-xs font-bold text-[#6B7489]">{char.thaiName}</p>
                <p className="mt-2 flex-1 text-xs leading-relaxed text-[#5C6478]">{char.tagline}</p>

                <div className="mt-4 w-full">
                  {active ? (
                    <div className="flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl bg-[#2CB67D]/15 font-display text-sm font-bold text-[#1D8C5E]">
                      <Check className="h-4 w-4" aria-hidden="true" />
                      Selected
                    </div>
                  ) : unlocked ? (
                    <button
                      type="button"
                      onClick={() => onSelect(char.id)}
                      className="btn-toy min-h-[44px] w-full cursor-pointer rounded-xl border-b-4 border-[#277BB8] bg-[#3B9FE6] font-display text-sm font-bold text-white"
                    >
                      Choose
                    </button>
                  ) : (
                    <button
                      type="button"
                      disabled={!canAfford}
                      onClick={() => onUnlock(char.id, char.cost)}
                      className={`btn-toy flex min-h-[44px] w-full items-center justify-center gap-1.5 rounded-xl border-b-4 font-display text-sm font-bold ${
                        canAfford
                          ? 'cursor-pointer border-[#C98A00] bg-[#F5B428] text-white'
                          : 'cursor-not-allowed border-[#CBD2E0] bg-[#E5E9F0] text-[#7A8499]'
                      }`}
                    >
                      {canAfford ? (
                        <Coins className="h-4 w-4" aria-hidden="true" />
                      ) : (
                        <Lock className="h-4 w-4" aria-hidden="true" />
                      )}
                      <span>Unlock · {char.cost}</span>
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        <div className="mt-6 flex justify-center">
          <button
            type="button"
            onClick={onPlay}
            className="btn-toy flex min-h-[50px] cursor-pointer items-center gap-2 rounded-2xl border-b-4 border-[#1B8A5C] bg-[#2CB67D] px-8 py-2.5 font-display text-lg font-bold text-white shadow-md"
          >
            <Play className="h-5 w-5 fill-current" aria-hidden="true" />
            <span>Go Fishing!</span>
          </button>
        </div>
      </div>
    </div>
  );
};

interface LevelSelectProps {
  save: FishingSaveData;
  onPickLevel: (level: LevelId) => void;
  onBack: () => void;
}

export const LevelSelectScreen: React.FC<LevelSelectProps> = ({ save, onPickLevel, onBack }) => {
  const levels: LevelId[] = [1, 2, 3];

  return (
    <div className="absolute inset-0 z-20 flex items-center justify-center overflow-y-auto p-4 sm:p-6">
      <div className="w-full max-w-3xl rounded-3xl border-4 border-white bg-[#FAFBFD]/95 p-5 shadow-2xl animate-pop-in sm:p-7">
        <div className="flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={onBack}
            className="btn-toy flex min-h-[42px] cursor-pointer items-center gap-1.5 rounded-xl bg-[#EDF1F7] px-4 py-2 font-display text-sm font-bold text-[#2A3142]"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Back
          </button>
          <h2 className="font-display text-2xl font-bold text-[#2A3142] sm:text-3xl">
            Pick a Fishing Pond
          </h2>
          <span className="w-16" aria-hidden="true" />
        </div>

        <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
          {levels.map((lvl) => {
            const cfg = LEVEL_CONFIGS[lvl];
            const prog = save.levelProgress[lvl];

            return (
              <div
                key={lvl}
                className="flex flex-col justify-between rounded-2xl border-3 border-white bg-white p-5 shadow-sm"
                style={{ backgroundColor: cfg.softBg }}
              >
                <div>
                  <div className="flex items-center justify-between">
                    <span
                      className="rounded-lg px-2.5 py-1 font-display text-xs font-bold text-white"
                      style={{ backgroundColor: cfg.accent }}
                    >
                      Level {lvl}
                    </span>
                    <div className="flex items-center gap-0.5" aria-label={`${prog.stars} out of 3 stars`}>
                      {[1, 2, 3].map((s) => (
                        <Star
                          key={s}
                          className={`h-4.5 w-4.5 ${
                            s <= prog.stars
                              ? 'fill-[#F5B428] text-[#F5B428]'
                              : 'fill-[#DDE3ED] text-[#CBD2E0]'
                          }`}
                        />
                      ))}
                    </div>
                  </div>
                  <h3 className="mt-3 font-display text-lg font-bold text-[#2A3142]">
                    {cfg.thaiTitle}
                  </h3>
                  <p className="mt-1.5 text-xs font-semibold leading-relaxed text-[#4E5668]">
                    {cfg.description}
                  </p>
                  <p className="mt-3 text-xs font-bold text-[#6B7489]">
                    {cfg.wordsPerRound} words · Best: {prog.bestScore}
                    {cfg.timeLimitSeconds ? ` · ${cfg.timeLimitSeconds}s timer` : ''}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => onPickLevel(lvl)}
                  className="btn-toy mt-5 flex min-h-[46px] w-full cursor-pointer items-center justify-center gap-2 rounded-xl border-b-4 border-black/15 font-display text-base font-bold text-white shadow-sm"
                  style={{ backgroundColor: cfg.accent }}
                >
                  <Play className="h-4.5 w-4.5 fill-current" aria-hidden="true" />
                  <span>Play</span>
                </button>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

interface CollectionProps {
  save: FishingSaveData;
  onSpeak: (word: string) => void;
  onBack: () => void;
}

export const CollectionScreen: React.FC<CollectionProps> = ({ save, onSpeak, onBack }) => {
  const [filterLevel, setFilterLevel] = useState<'all' | LevelId>('all');

  const words = FISHING_WORDS.filter((w) => filterLevel === 'all' || w.level === filterLevel);
  const learnedSet = new Set(save.learnedWordIds);

  return (
    <div className="absolute inset-0 z-20 flex items-center justify-center p-4 sm:p-6">
      <div className="flex max-h-[90vh] w-full max-w-4xl flex-col rounded-3xl border-4 border-white bg-[#FAFBFD]/95 p-5 shadow-2xl animate-pop-in sm:p-7">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={onBack}
            className="btn-toy flex min-h-[42px] cursor-pointer items-center gap-1.5 rounded-xl bg-[#EDF1F7] px-4 py-2 font-display text-sm font-bold text-[#2A3142]"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Back
          </button>
          <h2 className="font-display text-2xl font-bold text-[#2A3142] sm:text-3xl">
            Word Collection
          </h2>
          <span className="rounded-full bg-[#E4FBF1] px-4 py-1.5 font-display text-sm font-bold text-[#1D8C5E]">
            {save.learnedWordIds.length}/{FISHING_WORDS.length} Found
          </span>
        </div>

        {/* Filter buttons */}
        <div className="mt-4 flex flex-wrap gap-2">
          {(['all', 1, 2, 3] as const).map((tab) => {
            const active = filterLevel === tab;
            return (
              <button
                key={String(tab)}
                type="button"
                onClick={() => setFilterLevel(tab)}
                className={`cursor-pointer rounded-xl px-4 py-2 font-display text-xs font-bold transition-colors sm:text-sm ${
                  active
                    ? 'bg-[#3B9FE6] text-white'
                    : 'bg-[#EDF1F7] text-[#5C6478] hover:bg-[#DFE5F0]'
                }`}
              >
                {tab === 'all' ? 'All Words' : `Level ${tab}`}
              </button>
            );
          })}
        </div>

        <div className="mt-4 grid flex-1 grid-cols-2 gap-3 overflow-y-auto pr-1 sm:grid-cols-3 md:grid-cols-4">
          {words.map((w) => {
            const found = learnedSet.has(w.id);
            return (
              <div
                key={w.id}
                className={`flex flex-col items-center rounded-2xl border-2 p-3 text-center ${
                  found
                    ? 'border-white bg-white shadow-sm'
                    : 'border-dashed border-[#CBD2E0] bg-[#F2F5FA]'
                }`}
              >
                {found ? (
                  <>
                    <WordPictureBadge word={w} size="sm" />
                    <p className="mt-2 font-display text-base font-bold text-[#2A3142]">{w.word}</p>
                    <p className="text-xs font-semibold text-[#6B7489]">{w.thai}</p>
                    <button
                      type="button"
                      onClick={() => onSpeak(w.word)}
                      className="btn-toy mt-2 flex min-h-[34px] cursor-pointer items-center gap-1 rounded-lg bg-[#E3F4FF] px-3 py-1 text-xs font-bold text-[#1E6EA8]"
                    >
                      <Volume2 className="h-3.5 w-3.5" aria-hidden="true" />
                      Listen
                    </button>
                  </>
                ) : (
                  <>
                    <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#E1E6F0] font-display text-xl font-bold text-[#94A0B8]">
                      ?
                    </div>
                    <p className="mt-2 font-display text-sm font-bold text-[#8A94A6]">
                      Level {w.level}
                    </p>
                    <p className="text-xs text-[#9AA3B5]">{w.category}</p>
                  </>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

interface SummaryProps {
  level: LevelId;
  score: number;
  maxCombo: number;
  starsEarned: number;
  coinsEarned: number;
  solvedWords: FishingWord[];
  practiceWords: FishingWord[];
  timedOut: boolean;
  onSpeak: (word: string) => void;
  onPlayAgain: () => void;
  onNextLevel: () => void;
  onCollection: () => void;
  onHome: () => void;
}

export const SummaryScreen: React.FC<SummaryProps> = ({
  level,
  score,
  maxCombo,
  starsEarned,
  coinsEarned,
  solvedWords,
  practiceWords,
  timedOut,
  onSpeak,
  onPlayAgain,
  onNextLevel,
  onCollection,
  onHome,
}) => {
  const hasNextLevel = level < 3;

  return (
    <div className="absolute inset-0 z-30 flex items-center justify-center overflow-y-auto p-4 sm:p-6">
      <div className="w-full max-w-2xl rounded-3xl border-4 border-white bg-[#FAFBFD]/95 p-6 text-center shadow-2xl animate-pop-in sm:p-8">
        <div className="inline-flex items-center gap-1.5 rounded-full bg-[#FFF4D6] px-4 py-1.5 font-display text-xs font-bold text-[#B36B00]">
          <Trophy className="h-4 w-4 text-[#F5B428]" aria-hidden="true" />
          <span>{timedOut ? 'Time Up!' : 'Round Complete!'} · Level {level}</span>
        </div>

        <h2 className="mt-3 font-display text-3xl font-bold text-[#2A3142] sm:text-4xl">
          {starsEarned === 3
            ? 'Fantastic Fishing!'
            : starsEarned === 2
              ? 'Great Job!'
              : starsEarned === 1
                ? 'Good Effort!'
                : 'Keep Splashing!'}
        </h2>

        {/* Animated Stars */}
        <div className="mt-4 flex items-center justify-center gap-3">
          {[1, 2, 3].map((idx) => (
            <Star
              key={idx}
              className={`h-12 w-12 ${
                idx <= starsEarned
                  ? 'fill-[#F5B428] text-[#E09B0C] animate-star-pop'
                  : 'fill-[#E1E6F0] text-[#CBD2E0]'
              }`}
              style={{ animationDelay: `${idx * 110}ms` }}
            />
          ))}
        </div>

        {/* Metrics */}
        <div className="mt-5 grid grid-cols-3 gap-3 rounded-2xl bg-white p-4 shadow-sm">
          <div>
            <p className="text-xs font-bold text-[#7A8499]">Score</p>
            <p className="font-display text-2xl font-bold text-[#3B9FE6]">{score}</p>
          </div>
          <div>
            <p className="text-xs font-bold text-[#7A8499]">Coins Earned</p>
            <p className="flex items-center justify-center gap-1 font-display text-2xl font-bold text-[#D98A00]">
              +{coinsEarned}
            </p>
          </div>
          <div>
            <p className="text-xs font-bold text-[#7A8499]">Best Combo</p>
            <p className="font-display text-2xl font-bold text-[#FF758F]">×{maxCombo}</p>
          </div>
        </div>

        {/* Words learned */}
        {solvedWords.length > 0 && (
          <div className="mt-5 text-left">
            <p className="font-display text-sm font-bold text-[#2A3142]">
              Words Caught ({solvedWords.length})
            </p>
            <div className="mt-2 flex flex-wrap gap-2">
              {solvedWords.map((w) => (
                <button
                  key={w.id}
                  type="button"
                  onClick={() => onSpeak(w.word)}
                  className="btn-toy flex cursor-pointer items-center gap-2 rounded-xl border border-[#DCE5F2] bg-white px-3 py-1.5 text-left text-xs font-bold text-[#2A3142]"
                >
                  <span className="text-base">{w.emoji}</span>
                  <span>{w.word}</span>
                  <span className="text-[#7A8499]">{w.thai}</span>
                  <Volume2 className="h-3.5 w-3.5 text-[#3B9FE6]" aria-hidden="true" />
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Words to practice again */}
        {practiceWords.length > 0 && (
          <div className="mt-4 rounded-2xl bg-[#FFF0F3] p-3.5 text-left">
            <p className="font-display text-xs font-bold text-[#C23B5A]">
              Words to Practice Again · คำที่ควรฝึกซ้ำ
            </p>
            <div className="mt-2 flex flex-wrap gap-2">
              {practiceWords.map((w) => (
                <button
                  key={w.id}
                  type="button"
                  onClick={() => onSpeak(w.word)}
                  className="btn-toy flex cursor-pointer items-center gap-1.5 rounded-xl bg-white px-3 py-1.5 text-xs font-bold text-[#2A3142]"
                >
                  <span>{w.emoji}</span>
                  <span>{w.word}</span>
                  <Volume2 className="h-3.5 w-3.5 text-[#FF758F]" aria-hidden="true" />
                </button>
              ))}
            </div>
          </div>
        )}

        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={onHome}
            className="btn-toy min-h-[46px] cursor-pointer rounded-xl bg-[#EDF1F7] px-5 py-2.5 font-display text-sm font-bold text-[#2A3142]"
          >
            Home
          </button>
          <button
            type="button"
            onClick={onCollection}
            className="btn-toy min-h-[46px] cursor-pointer rounded-xl border-b-4 border-[#8A67D1] bg-[#E5DBFF] px-5 py-2.5 font-display text-sm font-bold text-[#41287A]"
          >
            Collection
          </button>
          <button
            type="button"
            onClick={onPlayAgain}
            className="btn-toy flex min-h-[46px] cursor-pointer items-center gap-1.5 rounded-xl border-b-4 border-[#277BB8] bg-[#3B9FE6] px-6 py-2.5 font-display text-sm font-bold text-white"
          >
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
            <span>Play Again</span>
          </button>
          {hasNextLevel && (
            <button
              type="button"
              onClick={onNextLevel}
              className="btn-toy flex min-h-[46px] cursor-pointer items-center gap-1.5 rounded-xl border-b-4 border-[#1B8A5C] bg-[#2CB67D] px-6 py-2.5 font-display text-sm font-bold text-white"
            >
              <Play className="h-4 w-4 fill-current" aria-hidden="true" />
              <span>Level {level + 1}</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
