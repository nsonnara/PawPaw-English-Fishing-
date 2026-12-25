import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  Clock,
  Coins,
  Home,
  Lightbulb,
  Volume2,
  VolumeX,
} from 'lucide-react';
import {
  buildFishLetters,
  LEVEL_CONFIGS,
  pickRoundWords,
  PRAISE_MESSAGES,
  RETRY_MESSAGES,
  type CharacterId,
  type FishingWord,
  type LevelId,
} from './data/fishingData';
import {
  playButtonPop,
  playCastSplash,
  playFishCaughtCorrect,
  playVictoryFanfare,
  playWordComplete,
  playWrongBoop,
  speakEnglishWord,
} from './lib/fishingAudio';
import { loadFishingSave, writeFishingSave, type FishingSaveData } from './lib/fishingStorage';
import { FishingPond3D } from './components/FishingPond3D';
import {
  CharacterScreen,
  CollectionScreen,
  LevelSelectScreen,
  SummaryScreen,
  WelcomeScreen,
} from './components/GameScreens';
import { WordPictureBadge } from './components/WordArt';

type Screen = 'welcome' | 'characters' | 'levels' | 'playing' | 'summary' | 'collection';

const AMBIENT_FISH_LETTERS = ['P', 'A', 'W', 'S', 'F', 'U', 'N'];

export default function App() {
  const [save, setSave] = useState<FishingSaveData>(() => loadFishingSave());
  const [screen, setScreen] = useState<Screen>('welcome');

  // Round state
  const [level, setLevel] = useState<LevelId>(1);
  const [roundWords, setRoundWords] = useState<FishingWord[]>([]);
  const [wordIndex, setWordIndex] = useState(0);
  const [filledIndices, setFilledIndices] = useState<number[]>([]);
  const [fishLetters, setFishLetters] = useState<string[]>(AMBIENT_FISH_LETTERS);

  // Score, combo, rewards
  const [score, setScore] = useState(0);
  const [combo, setCombo] = useState(0);
  const [maxCombo, setMaxCombo] = useState(0);
  const [coinsEarned, setCoinsEarned] = useState(0);
  const [solvedWords, setSolvedWords] = useState<FishingWord[]>([]);
  const [practiceWords, setPracticeWords] = useState<FishingWord[]>([]);
  const [starsEarned, setStarsEarned] = useState(0);
  const [timeLeft, setTimeLeft] = useState<number | null>(null);
  const [timedOut, setTimedOut] = useState(false);

  // UI feedback triggers
  const [wordSolved, setWordSolved] = useState(false);
  const [feedbackToast, setFeedbackToast] = useState<{
    kind: 'praise' | 'retry';
    text: string;
    id: number;
  } | null>(null);
  const [hintLetter, setHintLetter] = useState<string | null>(null);
  const [celebrateTrigger, setCelebrateTrigger] = useState(0);
  const [wrongTrigger, setWrongTrigger] = useState(0);

  const activeWord = roundWords[wordIndex] ?? null;
  const levelConfig = LEVEL_CONFIGS[level];

  const wrongIdsThisRoundRef = useRef<Set<string>>(new Set());
  const toastTimerRef = useRef<number | null>(null);

  const updateSave = useCallback((updater: (prev: FishingSaveData) => FishingSaveData) => {
    setSave((prev) => {
      const next = updater(prev);
      writeFishingSave(next);
      return next;
    });
  }, []);

  const showToast = useCallback((kind: 'praise' | 'retry', text: string) => {
    setFeedbackToast({ kind, text, id: Date.now() });
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => {
      setFeedbackToast(null);
    }, 1500);
  }, []);

  const setupWord = useCallback((word: FishingWord) => {
    setFilledIndices([]);
    setWordSolved(false);
    setHintLetter(null);
    const needed = word.missingIndices.map((idx) => word.word[idx].toUpperCase());
    const fishCount = word.level === 1 ? 5 : word.level === 2 ? 6 : 7;
    setFishLetters(buildFishLetters(needed, fishCount));
  }, []);

  const startLevel = useCallback(
    (targetLevel: LevelId) => {
      playButtonPop(save.muted);
      const cfg = LEVEL_CONFIGS[targetLevel];
      const chosen = pickRoundWords(targetLevel, cfg.wordsPerRound);
      setLevel(targetLevel);
      setRoundWords(chosen);
      setWordIndex(0);
      setScore(0);
      setCombo(0);
      setMaxCombo(0);
      setCoinsEarned(0);
      setSolvedWords([]);
      setPracticeWords([]);
      setStarsEarned(0);
      setTimedOut(false);
      setTimeLeft(cfg.timeLimitSeconds);
      wrongIdsThisRoundRef.current = new Set();
      setFeedbackToast(null);
      if (chosen[0]) {
        setupWord(chosen[0]);
      }
      setScreen('playing');
    },
    [save.muted, setupWord]
  );

  const finishRound = useCallback(
    (
      finalScore: number,
      finalCoins: number,
      finalSolved: FishingWord[],
      didTimeout: boolean
    ) => {
      const thresholds = LEVEL_CONFIGS[level].starThresholds;
      let stars = 0;
      if (finalScore >= thresholds[2]) stars = 3;
      else if (finalScore >= thresholds[1]) stars = 2;
      else if (finalScore >= thresholds[0] || finalSolved.length >= 2) stars = 1;

      setStarsEarned(stars);
      setTimedOut(didTimeout);
      setScreen('summary');
      playVictoryFanfare(save.muted);

      const solvedIds = finalSolved.map((w) => w.id);
      const wrongIds = Array.from(wrongIdsThisRoundRef.current);
      setPracticeWords(
        roundWords.filter((w) => wrongIdsThisRoundRef.current.has(w.id))
      );

      updateSave((prev) => {
        const currentLvl = prev.levelProgress[level];
        return {
          ...prev,
          coins: prev.coins + finalCoins,
          learnedWordIds: Array.from(new Set([...prev.learnedWordIds, ...solvedIds])),
          practiceWordIds: Array.from(new Set([...prev.practiceWordIds, ...wrongIds])),
          levelProgress: {
            ...prev.levelProgress,
            [level]: {
              bestScore: Math.max(currentLvl.bestScore, finalScore),
              stars: Math.max(currentLvl.stars, stars),
              timesPlayed: currentLvl.timesPlayed + 1,
            },
          },
        };
      });
    },
    [level, roundWords, save.muted, updateSave]
  );

  // Level 3 countdown timer
  useEffect(() => {
    if (screen !== 'playing' || levelConfig.timeLimitSeconds === null || wordSolved) return;
    if (timeLeft === null) return;
    if (timeLeft <= 0) {
      finishRound(score, coinsEarned, solvedWords, true);
      return;
    }
    const timer = window.setInterval(() => {
      setTimeLeft((prev) => (prev !== null ? Math.max(0, prev - 1) : null));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [screen, levelConfig.timeLimitSeconds, wordSolved, timeLeft, score, coinsEarned, solvedWords, finishRound]);

  // Remaining missing letter indices for current word
  const remainingMissing = useMemo(() => {
    if (!activeWord) return [];
    return activeWord.missingIndices.filter((idx) => !filledIndices.includes(idx));
  }, [activeWord, filledIndices]);

  // Called by FishingPond3D when player's bobber reaches a letter fish
  const handleCatchLetter = useCallback(
    (letter: string): boolean => {
      if (!activeWord || wordSolved || screen !== 'playing') return false;
      playCastSplash(save.muted);

      const upper = letter.toUpperCase();
      // Match first unfilled blank position that expects this letter
      const matchIdx = activeWord.missingIndices.find(
        (idx) => !filledIndices.includes(idx) && activeWord.word[idx].toUpperCase() === upper
      );

      if (matchIdx !== undefined) {
        const newFilled = [...filledIndices, matchIdx];
        setFilledIndices(newFilled);
        setHintLetter(null);

        const nextCombo = combo + 1;
        setCombo(nextCombo);
        setMaxCombo((prev) => Math.max(prev, nextCombo));
        const bonus = nextCombo >= 2 ? Math.min(nextCombo - 1, 4) * 3 : 0;
        const pointsGained = 10 + bonus;
        setScore((prev) => prev + pointsGained);
        setCelebrateTrigger((c) => c + 1);

        const allDone = activeWord.missingIndices.every((idx) => newFilled.includes(idx));
        if (allDone) {
          setWordSolved(true);
          setCoinsEarned((prev) => prev + levelConfig.coinsPerWord);
          setSolvedWords((prev) => [...prev, activeWord]);
          playWordComplete(save.muted);
          speakEnglishWord(activeWord.word, save.muted);
          const msg = PRAISE_MESSAGES[Math.floor(Math.random() * PRAISE_MESSAGES.length)];
          showToast('praise', bonus > 0 ? `${msg} +${pointsGained} (Combo!)` : `${msg} +${pointsGained}`);
        } else {
          playFishCaughtCorrect(save.muted, nextCombo);
          showToast('praise', bonus > 0 ? `Nice! +${pointsGained} (Combo ×${nextCombo})` : `Nice catch! "${upper}"`);
        }
        return true;
      }

      // Wrong letter caught -> gentle encouragement & record for practice
      setCombo(0);
      setWrongTrigger((w) => w + 1);
      wrongIdsThisRoundRef.current.add(activeWord.id);
      playWrongBoop(save.muted);
      const retryMsg = RETRY_MESSAGES[Math.floor(Math.random() * RETRY_MESSAGES.length)];
      showToast('retry', retryMsg);
      return false;
    },
    [activeWord, wordSolved, screen, save.muted, filledIndices, combo, levelConfig.coinsPerWord, showToast]
  );

  const handleNextWord = useCallback(() => {
    playButtonPop(save.muted);
    if (wordIndex + 1 >= roundWords.length) {
      finishRound(score, coinsEarned, solvedWords, false);
    } else {
      const nextIdx = wordIndex + 1;
      setWordIndex(nextIdx);
      setupWord(roundWords[nextIdx]);
    }
  }, [save.muted, wordIndex, roundWords, finishRound, score, coinsEarned, solvedWords, setupWord]);

  const handleUseHint = useCallback(() => {
    if (!activeWord || wordSolved || remainingMissing.length === 0) return;
    playButtonPop(save.muted);
    const targetIdx = remainingMissing[0];
    setHintLetter(activeWord.word[targetIdx].toUpperCase());
  }, [activeWord, wordSolved, remainingMissing, save.muted]);

  const handleToggleMute = useCallback(() => {
    updateSave((prev) => ({ ...prev, muted: !prev.muted }));
  }, [updateSave]);

  const handleSelectCharacter = useCallback(
    (id: CharacterId) => {
      playButtonPop(save.muted);
      updateSave((prev) => ({ ...prev, selectedCharacter: id }));
    },
    [save.muted, updateSave]
  );

  const handleUnlockCharacter = useCallback(
    (id: CharacterId, cost: number) => {
      if (save.coins < cost || save.unlockedCharacters.includes(id)) return;
      playWordComplete(save.muted);
      updateSave((prev) => ({
        ...prev,
        coins: prev.coins - cost,
        selectedCharacter: id,
        unlockedCharacters: Array.from(new Set([...prev.unlockedCharacters, id])),
      }));
    },
    [save.coins, save.unlockedCharacters, save.muted, updateSave]
  );

  const roundKey = activeWord ? `${level}-${wordIndex}-${activeWord.id}` : `ambient-${screen}`;

  return (
    <div className="relative h-screen w-screen overflow-hidden bg-[#B8E6F7]">
      {/* Live 3D Fantasy Fishing Pond (always mounted at full viewport!) */}
      <FishingPond3D
        characterId={save.selectedCharacter}
        fishLetters={screen === 'playing' ? fishLetters : AMBIENT_FISH_LETTERS}
        roundKey={roundKey}
        interactive={screen === 'playing' && !wordSolved}
        hintLetter={screen === 'playing' ? hintLetter : null}
        celebrateTrigger={celebrateTrigger}
        wrongTrigger={wrongTrigger}
        onCatchLetter={handleCatchLetter}
      />

      {/* WELCOME SCREEN */}
      {screen === 'welcome' && (
        <WelcomeScreen
          save={save}
          onStart={() => startLevel(1)}
          onCharacters={() => {
            playButtonPop(save.muted);
            setScreen('characters');
          }}
          onLevels={() => {
            playButtonPop(save.muted);
            setScreen('levels');
          }}
          onCollection={() => {
            playButtonPop(save.muted);
            setScreen('collection');
          }}
        />
      )}

      {/* CHARACTER SELECTION */}
      {screen === 'characters' && (
        <CharacterScreen
          save={save}
          onSelect={handleSelectCharacter}
          onUnlock={handleUnlockCharacter}
          onBack={() => {
            playButtonPop(save.muted);
            setScreen('welcome');
          }}
          onPlay={() => startLevel(level)}
        />
      )}

      {/* LEVEL SELECTION */}
      {screen === 'levels' && (
        <LevelSelectScreen
          save={save}
          onPickLevel={(lvl) => startLevel(lvl)}
          onBack={() => {
            playButtonPop(save.muted);
            setScreen('welcome');
          }}
        />
      )}

      {/* VOCABULARY COLLECTION */}
      {screen === 'collection' && (
        <CollectionScreen
          save={save}
          onSpeak={(w) => speakEnglishWord(w, save.muted)}
          onBack={() => {
            playButtonPop(save.muted);
            setScreen('welcome');
          }}
        />
      )}

      {/* SUMMARY SCREEN */}
      {screen === 'summary' && (
        <SummaryScreen
          level={level}
          score={score}
          maxCombo={maxCombo}
          starsEarned={starsEarned}
          coinsEarned={coinsEarned}
          solvedWords={solvedWords}
          practiceWords={practiceWords}
          timedOut={timedOut}
          onSpeak={(w) => speakEnglishWord(w, save.muted)}
          onPlayAgain={() => startLevel(level)}
          onNextLevel={() => startLevel(Math.min(3, level + 1) as LevelId)}
          onCollection={() => {
            playButtonPop(save.muted);
            setScreen('collection');
          }}
          onHome={() => {
            playButtonPop(save.muted);
            setScreen('welcome');
          }}
        />
      )}

      {/* ACTIVE GAMEPLAY HUD */}
      {screen === 'playing' && activeWord && (
        <>
          {/* Compact Top HUD Strip */}
          <div className="pointer-events-none absolute inset-x-0 top-0 z-20 flex flex-wrap items-center justify-between gap-2 p-3 sm:p-4">
            <div className="pointer-events-auto flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  playButtonPop(save.muted);
                  setScreen('welcome');
                }}
                aria-label="Home"
                className="btn-toy flex h-11 w-11 cursor-pointer items-center justify-center rounded-2xl border-2 border-white bg-white/95 text-[#2A3142] shadow-md"
              >
                <Home className="h-5 w-5" />
              </button>
              <div className="flex items-center gap-2 rounded-2xl border-2 border-white bg-white/95 px-3.5 py-2 shadow-md">
                <span
                  className="rounded-lg px-2 py-0.5 font-display text-xs font-bold text-white"
                  style={{ backgroundColor: levelConfig.accent }}
                >
                  Lv.{level}
                </span>
                <span className="font-display text-sm font-bold text-[#2A3142]">
                  {wordIndex + 1}/{roundWords.length}
                </span>
              </div>
            </div>

            <div className="pointer-events-auto flex items-center gap-2">
              {timeLeft !== null && (
                <div
                  className={`flex items-center gap-1.5 rounded-2xl border-2 border-white px-3.5 py-2 font-display text-sm font-bold shadow-md ${
                    timeLeft <= 15 ? 'bg-[#FFE3E8] text-[#C23B5A]' : 'bg-white/95 text-[#2A3142]'
                  }`}
                >
                  <Clock className="h-4 w-4" aria-hidden="true" />
                  <span>{timeLeft}s</span>
                </div>
              )}
              {combo >= 2 && (
                <div className="hidden rounded-2xl border-2 border-white bg-[#FFE89A] px-3 py-2 font-display text-xs font-bold text-[#6E4900] shadow-md sm:block">
                  Combo ×{combo}
                </div>
              )}
              <div className="flex items-center gap-3 rounded-2xl border-2 border-white bg-white/95 px-4 py-2 font-display text-sm font-bold shadow-md">
                <span className="text-[#3B9FE6]">Score {score}</span>
                <span className="h-4 w-px bg-[#E3E8F2]" aria-hidden="true" />
                <span className="flex items-center gap-1 text-[#C27803]">
                  <Coins className="h-4 w-4 text-[#F5B428]" aria-hidden="true" />
                  {save.coins + coinsEarned}
                </span>
              </div>
              <button
                type="button"
                onClick={handleToggleMute}
                aria-label={save.muted ? 'Unmute sounds' : 'Mute sounds'}
                className="btn-toy flex h-11 w-11 cursor-pointer items-center justify-center rounded-2xl border-2 border-white bg-white/95 text-[#2A3142] shadow-md"
              >
                {save.muted ? <VolumeX className="h-5 w-5 text-[#9AA3B5]" /> : <Volume2 className="h-5 w-5 text-[#3B9FE6]" />}
              </button>
            </div>
          </div>

          {/* Top-Center Compact Word Target Card (keeps center 3D pond completely open!) */}
          <div className="pointer-events-none absolute inset-x-0 top-16 z-20 flex flex-col items-center px-3 sm:top-[72px]">
            <div
              className={`pointer-events-auto flex max-w-2xl flex-wrap items-center justify-center gap-3 rounded-3xl border-3 border-white bg-white/95 px-4 py-3 shadow-xl sm:flex-nowrap sm:gap-4 sm:px-6 sm:py-3.5 ${
                feedbackToast?.kind === 'retry' ? 'animate-wobble-no' : ''
              }`}
            >
              {/* Show picture clue prominently on Level 1 & 2, and always once solved */}
              {(level <= 2 || wordSolved) && (
                <WordPictureBadge word={activeWord} size="sm" />
              )}

              <div className="flex flex-col items-center sm:items-start">
                {/* Blank Word Tiles */}
                <div className="flex flex-wrap items-center justify-center gap-1.5 sm:justify-start">
                  {activeWord.word.split('').map((ch, idx) => {
                    const isBlank = activeWord.missingIndices.includes(idx);
                    const isFilled = !isBlank || filledIndices.includes(idx) || wordSolved;
                    return (
                      <span
                        key={idx}
                        className={`flex h-10 w-9 items-center justify-center rounded-xl border-b-4 font-display text-xl font-bold sm:h-12 sm:w-11 sm:text-2xl ${
                          isFilled
                            ? isBlank
                              ? 'border-[#1B8A5C] bg-[#D9FBE8] text-[#146E48] animate-pop-in'
                              : 'border-[#DCE5F2] bg-[#F4F7FC] text-[#2A3142]'
                            : 'border-[#F5B428] bg-[#FFF8DC] text-[#C27803]'
                        }`}
                      >
                        {isFilled ? ch.toUpperCase() : '?'}
                      </span>
                    );
                  })}
                </div>
                <p className="mt-1 text-xs font-bold text-[#5C6478]">
                  {activeWord.thai} · <span className="font-semibold text-[#7A8499]">{activeWord.hintEn}</span>
                </p>
              </div>

              {/* Action buttons: Listen + Hint */}
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => speakEnglishWord(activeWord.word, save.muted)}
                  aria-label="Listen to word"
                  className="btn-toy flex h-11 cursor-pointer items-center gap-1.5 rounded-xl border-b-4 border-[#277BB8] bg-[#3B9FE6] px-3.5 font-display text-xs font-bold text-white"
                >
                  <Volume2 className="h-4 w-4" aria-hidden="true" />
                  <span className="hidden sm:inline">Listen</span>
                </button>
                {!wordSolved && (
                  <button
                    type="button"
                    onClick={handleUseHint}
                    aria-label="Show hint"
                    className="btn-toy flex h-11 cursor-pointer items-center gap-1.5 rounded-xl border-b-4 border-[#C98A00] bg-[#FFE07D] px-3.5 font-display text-xs font-bold text-[#5E4200]"
                  >
                    <Lightbulb className="h-4 w-4" aria-hidden="true" />
                    <span className="hidden sm:inline">Hint</span>
                  </button>
                )}
              </div>
            </div>

            {/* Compact encouragement toast */}
            {feedbackToast && !wordSolved && (
              <div
                key={feedbackToast.id}
                role="status"
                className={`mt-2.5 rounded-full border-2 border-white px-5 py-1.5 font-display text-sm font-bold shadow-md animate-pop-in ${
                  feedbackToast.kind === 'praise'
                    ? 'bg-[#2CB67D] text-white'
                    : 'bg-[#FF758F] text-white'
                }`}
              >
                {feedbackToast.text}
              </div>
            )}
          </div>

          {/* Word Completed Celebration Card */}
          {wordSolved && (
            <div className="pointer-events-none absolute inset-x-0 bottom-5 z-30 flex justify-center px-4">
              <div className="pointer-events-auto flex w-full max-w-md items-center gap-4 rounded-3xl border-4 border-white bg-white p-4 shadow-2xl animate-pop-in sm:p-5">
                <WordPictureBadge word={activeWord} size="md" />
                <div className="min-w-0 flex-1">
                  <p className="font-display text-xs font-bold text-[#2CB67D]">
                    {feedbackToast?.text || 'Great Job!'}
                  </p>
                  <p className="font-display text-2xl font-bold text-[#2A3142]">
                    {activeWord.word}
                  </p>
                  <p className="truncate text-sm font-bold text-[#5C6478]">
                    {activeWord.thai} · +{levelConfig.coinsPerWord} coins
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleNextWord}
                  className="btn-toy flex min-h-[48px] shrink-0 cursor-pointer items-center gap-1.5 rounded-2xl border-b-4 border-[#1B8A5C] bg-[#2CB67D] px-5 font-display text-sm font-bold text-white shadow-md"
                >
                  <span>{wordIndex + 1 >= roundWords.length ? 'Finish' : 'Next'}</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </div>
          )}

          {/* Subtle bottom gameplay instruction strip */}
          {!wordSolved && (
            <div className="pointer-events-none absolute inset-x-0 bottom-3 z-20 flex justify-center px-4">
              <div className="rounded-full border border-white/80 bg-white/90 px-4 py-1.5 text-center text-xs font-bold text-[#414B61] shadow-sm">
                {hintLetter
                  ? `Hint: Look for the glowing "${hintLetter}" fish in the pond!`
                  : 'Tap or click a swimming letter fish · or press A–Z on your keyboard'}
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}
