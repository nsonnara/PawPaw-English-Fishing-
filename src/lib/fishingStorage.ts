import type { CharacterId, LevelId } from '../data/fishingData';

export interface LevelProgress {
  bestScore: number;
  stars: number; // 0..3
  timesPlayed: number;
}

export interface FishingSaveData {
  coins: number;
  selectedCharacter: CharacterId;
  unlockedCharacters: CharacterId[];
  levelProgress: Record<LevelId, LevelProgress>;
  learnedWordIds: string[];
  practiceWordIds: string[];
  muted: boolean;
}

const STORAGE_KEY = 'pawpaw_english_fishing_v1';

const DEFAULT_SAVE: FishingSaveData = {
  coins: 0,
  selectedCharacter: 'cat',
  unlockedCharacters: ['cat'],
  levelProgress: {
    1: { bestScore: 0, stars: 0, timesPlayed: 0 },
    2: { bestScore: 0, stars: 0, timesPlayed: 0 },
    3: { bestScore: 0, stars: 0, timesPlayed: 0 },
  },
  learnedWordIds: [],
  practiceWordIds: [],
  muted: false,
};

export function loadFishingSave(): FishingSaveData {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_SAVE;
    const parsed = JSON.parse(raw) as Partial<FishingSaveData>;
    return {
      coins: typeof parsed.coins === 'number' ? parsed.coins : 0,
      selectedCharacter:
        parsed.selectedCharacter === 'cat' ||
        parsed.selectedCharacter === 'dog' ||
        parsed.selectedCharacter === 'goldfish'
          ? parsed.selectedCharacter
          : 'cat',
      unlockedCharacters: Array.isArray(parsed.unlockedCharacters)
        ? Array.from(new Set(['cat', ...parsed.unlockedCharacters])) as CharacterId[]
        : ['cat'],
      levelProgress: {
        1: parsed.levelProgress?.[1] ?? { bestScore: 0, stars: 0, timesPlayed: 0 },
        2: parsed.levelProgress?.[2] ?? { bestScore: 0, stars: 0, timesPlayed: 0 },
        3: parsed.levelProgress?.[3] ?? { bestScore: 0, stars: 0, timesPlayed: 0 },
      },
      learnedWordIds: Array.isArray(parsed.learnedWordIds) ? parsed.learnedWordIds : [],
      practiceWordIds: Array.isArray(parsed.practiceWordIds) ? parsed.practiceWordIds : [],
      muted: Boolean(parsed.muted),
    };
  } catch {
    return DEFAULT_SAVE;
  }
}

export function writeFishingSave(data: FishingSaveData): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch {
    // Ignore storage quota errors
  }
}
