export type CharacterId = 'cat' | 'dog' | 'goldfish';
export type LevelId = 1 | 2 | 3;

export interface CharacterInfo {
  id: CharacterId;
  name: string;
  thaiName: string;
  cost: number;
  tagline: string;
  accent: string;
  softBg: string;
}

export const CHARACTERS: CharacterInfo[] = [
  {
    id: 'cat',
    name: 'Milo the Cat',
    thaiName: 'น้องแมวไมโล',
    cost: 0,
    tagline: 'Cheerful calico fisher who loves catching sunny words.',
    accent: '#F59E0B',
    softBg: '#FFF4D6',
  },
  {
    id: 'dog',
    name: 'Biscuit the Dog',
    thaiName: 'น้องหมาบิสกิต',
    cost: 60,
    tagline: 'Loyal puppy with a blue bandana and wagging tail.',
    accent: '#3B9FE6',
    softBg: '#E1F4FF',
  },
  {
    id: 'goldfish',
    name: 'Pip the Goldfish',
    thaiName: 'น้องปลาทองปิ๊บ',
    cost: 120,
    tagline: 'Sparkly bubble-hat captain who knows every pond secret!',
    accent: '#FF758F',
    softBg: '#FFE8EE',
  },
];

export type WordCategory = 'Animals' | 'Food' | 'Objects' | 'Nature';

export interface FishingWord {
  id: string;
  word: string;
  missingIndices: number[];
  level: LevelId;
  category: WordCategory;
  thai: string;
  hintEn: string;
  hintTh: string;
  emoji: string;
  bg: string;
}

export interface LevelConfig {
  id: LevelId;
  title: string;
  thaiTitle: string;
  description: string;
  wordsPerRound: number;
  timeLimitSeconds: number | null;
  coinsPerWord: number;
  starThresholds: [number, number, number];
  accent: string;
  softBg: string;
}

export const LEVEL_CONFIGS: Record<LevelId, LevelConfig> = {
  1: {
    id: 1,
    title: 'Level 1 · Beginner',
    thaiTitle: 'ระดับเริ่มต้น',
    description: 'Easy 3–4 letter words with picture clues. Catch the first letter!',
    wordsPerRound: 5,
    timeLimitSeconds: null,
    coinsPerWord: 10,
    starThresholds: [20, 40, 50],
    accent: '#2CB67D',
    softBg: '#E4FBF1',
  },
  2: {
    id: 2,
    title: 'Level 2 · Intermediate',
    thaiTitle: 'ระดับกลาง',
    description: '4–6 letter words across animals, food, objects, and nature.',
    wordsPerRound: 6,
    timeLimitSeconds: null,
    coinsPerWord: 15,
    starThresholds: [30, 50, 70],
    accent: '#3B9FE6',
    softBg: '#E3F4FF',
  },
  3: {
    id: 3,
    title: 'Level 3 · Advanced',
    thaiTitle: 'ระดับท้าทาย',
    description: '6–8 letter words with multiple blanks and a 75-second timer!',
    wordsPerRound: 6,
    timeLimitSeconds: 75,
    coinsPerWord: 20,
    starThresholds: [40, 70, 95],
    accent: '#FF758F',
    softBg: '#FFE8EE',
  },
};

export const FISHING_WORDS: FishingWord[] = [
  // LEVEL 1: Beginner (3–4 letters, missing first letter)
  { id: 'cat', word: 'CAT', missingIndices: [0], level: 1, category: 'Animals', thai: 'แมว', hintEn: 'A cute pet that says meow', hintTh: 'สัตว์เลี้ยงน่ารักที่ร้องเหมียว', emoji: '🐱', bg: '#FFF0C9' },
  { id: 'dog', word: 'DOG', missingIndices: [0], level: 1, category: 'Animals', thai: 'สุนัข', hintEn: 'A friendly pet that barks', hintTh: 'สัตว์เลี้ยงแสนดีที่ชอบเห่า', emoji: '🐶', bg: '#E3F2FF' },
  { id: 'fish', word: 'FISH', missingIndices: [0], level: 1, category: 'Animals', thai: 'ปลา', hintEn: 'It swims inside the pond', hintTh: 'สัตว์ที่ว่ายน้ำอยู่ในบ่อ', emoji: '🐟', bg: '#D8F5FF' },
  { id: 'book', word: 'BOOK', missingIndices: [0], level: 1, category: 'Objects', thai: 'หนังสือ', hintEn: 'You open it to read stories', hintTh: 'เปิดอ่านนิทานและความรู้ได้', emoji: '📖', bg: '#EFE6FF' },
  { id: 'sun', word: 'SUN', missingIndices: [0], level: 1, category: 'Nature', thai: 'พระอาทิตย์', hintEn: 'Shines brightly in the daytime', hintTh: 'ส่องแสงสว่างในตอนกลางวัน', emoji: '☀️', bg: '#FFF3BD' },
  { id: 'cup', word: 'CUP', missingIndices: [0], level: 1, category: 'Objects', thai: 'ถ้วย', hintEn: 'Hold milk or juice in it', hintTh: 'ใช้ใส่นมหรือน้ำผลไม้ดื่ม', emoji: '🥤', bg: '#FFE6EE' },
  { id: 'hat', word: 'HAT', missingIndices: [0], level: 1, category: 'Objects', thai: 'หมวก', hintEn: 'Wear this on your head', hintTh: 'สวมใส่บนศีรษะกันแดด', emoji: '🧢', bg: '#E0F7EE' },
  { id: 'bed', word: 'BED', missingIndices: [0], level: 1, category: 'Objects', thai: 'เตียงนอน', hintEn: 'A soft place to sleep', hintTh: 'ที่นอนนุ่มๆ สำหรับพักผ่อน', emoji: '🛏️', bg: '#EAE8FF' },
  { id: 'bus', word: 'BUS', missingIndices: [0], level: 1, category: 'Objects', thai: 'รถเมล์', hintEn: 'A big vehicle that drives kids to school', hintTh: 'รถคันใหญ่พาเด็กๆ ไปโรงเรียน', emoji: '🚌', bg: '#FFF2CC' },
  { id: 'duck', word: 'DUCK', missingIndices: [0], level: 1, category: 'Animals', thai: 'เป็ด', hintEn: 'A yellow bird that says quack', hintTh: 'นกตัวเหลืองว่ายน้ำร้องก้าบๆ', emoji: '🦆', bg: '#FFF7CE' },
  { id: 'frog', word: 'FROG', missingIndices: [0], level: 1, category: 'Animals', thai: 'กบ', hintEn: 'A green hopper near lily pads', hintTh: 'สัตว์ตัวเขียวกระโดดบนใบบัว', emoji: '🐸', bg: '#DFF9E6' },
  { id: 'star', word: 'STAR', missingIndices: [0], level: 1, category: 'Nature', thai: 'ดาว', hintEn: 'Twinkles high in the night sky', hintTh: 'ส่องแสงระยิบระยับบนท้องฟ้ากลางคืน', emoji: '⭐', bg: '#FFF4C2' },
  { id: 'tree', word: 'TREE', missingIndices: [0], level: 1, category: 'Nature', thai: 'ต้นไม้', hintEn: 'Tall plant with green leaves', hintTh: 'พืชสูงใหญ่มีกิ่งก้านและใบสีเขียว', emoji: '🌳', bg: '#DDF6E4' },
  { id: 'cake', word: 'CAKE', missingIndices: [0], level: 1, category: 'Food', thai: 'เค้ก', hintEn: 'Sweet birthday treat with candles', hintTh: 'ขนมหวานสำหรับงานวันเกิด', emoji: '🎂', bg: '#FFE5EC' },
  { id: 'ball', word: 'BALL', missingIndices: [0], level: 1, category: 'Objects', thai: 'ลูกบอล', hintEn: 'Round toy you can kick or throw', hintTh: 'ของเล่นทรงกลมใช้เตะหรือโยนเล่น', emoji: '⚽', bg: '#E3F0FF' },
  { id: 'milk', word: 'MILK', missingIndices: [0], level: 1, category: 'Food', thai: 'นม', hintEn: 'White healthy drink for kids', hintTh: 'เครื่องดื่มสีขาวมีประโยชน์ต่อร่างกาย', emoji: '🥛', bg: '#F0F6FF' },
  { id: 'bird', word: 'BIRD', missingIndices: [0], level: 1, category: 'Animals', thai: 'นก', hintEn: 'Has wings and sings in trees', hintTh: 'มีปีกบินได้และร้องเพลงบนต้นไม้', emoji: '🐦', bg: '#E0F5FF' },
  { id: 'lion', word: 'LION', missingIndices: [0], level: 1, category: 'Animals', thai: 'สิงโต', hintEn: 'King of the jungle with a big mane', hintTh: 'เจ้าป่าตัวใหญ่มีแผงคอสวยงาม', emoji: '🦁', bg: '#FFEDC9' },

  // LEVEL 2: Intermediate (4–6 letters, varied single missing letter)
  { id: 'apple', word: 'APPLE', missingIndices: [0], level: 2, category: 'Food', thai: 'แอปเปิล', hintEn: 'A crunchy red or green fruit', hintTh: 'ผลไม้กรอบรสหวานอมเปรี้ยวสีแดงหรือเขียว', emoji: '🍎', bg: '#FFE4E6' },
  { id: 'bread', word: 'BREAD', missingIndices: [1], level: 2, category: 'Food', thai: 'ขนมปัง', hintEn: 'Soft food used to make sandwiches', hintTh: 'อาหารเนื้อนุ่มใช้ทำแซนด์วิช', emoji: '🍞', bg: '#FFF1D6' },
  { id: 'cloud', word: 'CLOUD', missingIndices: [2], level: 2, category: 'Nature', thai: 'ก้อนเมฆ', hintEn: 'Fluffy white shape floating in the sky', hintTh: 'ก้อนสีขาวนุ่มลอยอยู่บนท้องฟ้า', emoji: '☁️', bg: '#E2F3FF' },
  { id: 'flower', word: 'FLOWER', missingIndices: [1], level: 2, category: 'Nature', thai: 'ดอกไม้', hintEn: 'Pretty colorful bloom in a garden', hintTh: 'พืชมีกลีบสีสันสวยงามในสวน', emoji: '🌸', bg: '#FFE6F2' },
  { id: 'grape', word: 'GRAPE', missingIndices: [2], level: 2, category: 'Food', thai: 'องุ่น', hintEn: 'Small purple fruit in bunches', hintTh: 'ผลไม้ลูกกลมเล็กสีม่วงเป็นพวง', emoji: '🍇', bg: '#F0E4FF' },
  { id: 'house', word: 'HOUSE', missingIndices: [0], level: 2, category: 'Objects', thai: 'บ้าน', hintEn: 'The cozy place where a family lives', hintTh: 'ที่อยู่อาศัยอันอบอุ่นของครอบครัว', emoji: '🏡', bg: '#E1F7EC' },
  { id: 'lemon', word: 'LEMON', missingIndices: [3], level: 2, category: 'Food', thai: 'เลมอน', hintEn: 'A sour bright yellow citrus fruit', hintTh: 'ผลไม้สีเหลืองสดรสเปรี้ยว', emoji: '🍋', bg: '#FFF9C9' },
  { id: 'moon', word: 'MOON', missingIndices: [1], level: 2, category: 'Nature', thai: 'พระจันทร์', hintEn: 'Shines gently in the night sky', hintTh: 'ส่องแสงนวลตาในเวลากลางคืน', emoji: '🌙', bg: '#ECE8FF' },
  { id: 'orange', word: 'ORANGE', missingIndices: [2], level: 2, category: 'Food', thai: 'ส้ม', hintEn: 'Juicy round fruit named after its color', hintTh: 'ผลไม้รสเปรี้ยวหวานสีเดียวกับชื่อ', emoji: '🍊', bg: '#FFEBCC' },
  { id: 'panda', word: 'PANDA', missingIndices: [2], level: 2, category: 'Animals', thai: 'แพนด้า', hintEn: 'Black and white bear that eats bamboo', hintTh: 'หมีสีขาวดำชอบกินใบไผ่', emoji: '🐼', bg: '#EEF2F7' },
  { id: 'rabbit', word: 'RABBIT', missingIndices: [3], level: 2, category: 'Animals', thai: 'กระต่าย', hintEn: 'Fluffy bunny with long ears', hintTh: 'สัตว์ตัวนุ่มหูยาวชอบกินแครอท', emoji: '🐰', bg: '#FFEBF3' },
  { id: 'river', word: 'RIVER', missingIndices: [2], level: 2, category: 'Nature', thai: 'แม่น้ำ', hintEn: 'Long flowing stream of fresh water', hintTh: 'สายน้ำยาวที่ไหลผ่านแผ่นดิน', emoji: '🏞️', bg: '#DCF4FF' },
  { id: 'school', word: 'SCHOOL', missingIndices: [4], level: 2, category: 'Objects', thai: 'โรงเรียน', hintEn: 'Where students go to learn with friends', hintTh: 'สถานที่ที่คุณครูสอนนักเรียน', emoji: '🏫', bg: '#FFF0D9' },
  { id: 'table', word: 'TABLE', missingIndices: [2], level: 2, category: 'Objects', thai: 'โต๊ะ', hintEn: 'Flat furniture for meals or homework', hintTh: 'เฟอร์นิเจอร์ใช้วางอาหารหรือทำการบ้าน', emoji: '🪑', bg: '#F3ECE4' },
  { id: 'tiger', word: 'TIGER', missingIndices: [1], level: 2, category: 'Animals', thai: 'เสือ', hintEn: 'Big orange cat with dark stripes', hintTh: 'สัตว์ตระกูลแมวตัวใหญ่มีลายพาดกลอน', emoji: '🐯', bg: '#FFE7CC' },
  { id: 'water', word: 'WATER', missingIndices: [2], level: 2, category: 'Nature', thai: 'น้ำ', hintEn: 'Clear liquid that fish swim in', hintTh: 'ของเหลวใสที่ดื่มได้และปลาว่ายอยู่', emoji: '💧', bg: '#DAF3FF' },
  { id: 'zebra', word: 'ZEBRA', missingIndices: [0], level: 2, category: 'Animals', thai: 'ม้าลาย', hintEn: 'Horse with black and white stripes', hintTh: 'สัตว์คล้ายม้าที่มีลายขาวดำทั้งตัว', emoji: '🦓', bg: '#EEF1F5' },
  { id: 'heart', word: 'HEART', missingIndices: [2], level: 2, category: 'Objects', thai: 'หัวใจ', hintEn: 'Shape that means love and kindness', hintTh: 'สัญลักษณ์แทนความรักและห่วงใย', emoji: '💖', bg: '#FFE3EE' },

  // LEVEL 3: Advanced (6–8 letters, multiple blanks + timer)
  { id: 'banana', word: 'BANANA', missingIndices: [1, 4], level: 3, category: 'Food', thai: 'กล้วย', hintEn: 'Long yellow fruit monkeys love', hintTh: 'ผลไม้สีเหลืองเรียวยาวของโปรดลิง', emoji: '🍌', bg: '#FFF8C4' },
  { id: 'dolphin', word: 'DOLPHIN', missingIndices: [1, 5], level: 3, category: 'Animals', thai: 'โลมา', hintEn: 'Smart playful ocean swimmer', hintTh: 'สัตว์ทะเลฉลาดน่ารักชอบกระโดดเหนือน้ำ', emoji: '🐬', bg: '#D6F3FF' },
  { id: 'elephant', word: 'ELEPHANT', missingIndices: [2, 5], level: 3, category: 'Animals', thai: 'ช้าง', hintEn: 'Huge gentle giant with a long trunk', hintTh: 'สัตว์บกขนาดใหญ่ที่มีงวงยาว', emoji: '🐘', bg: '#E6EDF5' },
  { id: 'garden', word: 'GARDEN', missingIndices: [1, 4], level: 3, category: 'Nature', thai: 'สวน', hintEn: 'Sunny yard full of flowers and plants', hintTh: 'บริเวณบ้านที่ปลูกต้นไม้และดอกไม้', emoji: '🌷', bg: '#E0F7E6' },
  { id: 'guitar', word: 'GUITAR', missingIndices: [1, 4], level: 3, category: 'Objects', thai: 'กีตาร์', hintEn: 'Musical instrument with six strings', hintTh: 'เครื่องดนตรีมีสายให้ดีดเป็นเพลง', emoji: '🎸', bg: '#FFECD6' },
  { id: 'island', word: 'ISLAND', missingIndices: [0, 4], level: 3, category: 'Nature', thai: 'เกาะ', hintEn: 'Land surrounded completely by water', hintTh: 'ผืนดินที่มีทะเลหรือน้ำล้อมรอบ', emoji: '🏝️', bg: '#D9F7F1' },
  { id: 'kitchen', word: 'KITCHEN', missingIndices: [2, 5], level: 3, category: 'Objects', thai: 'ห้องครัว', hintEn: 'Room where yummy meals are cooked', hintTh: 'ห้องสำหรับปรุงอาหารแสนอร่อย', emoji: '🍳', bg: '#FFF1DA' },
  { id: 'monkey', word: 'MONKEY', missingIndices: [1, 4], level: 3, category: 'Animals', thai: 'ลิง', hintEn: 'Playful climber with a curly tail', hintTh: 'สัตว์ขี้เล่นชอบปีนต้นไม้', emoji: '🐒', bg: '#F5E9D6' },
  { id: 'penguin', word: 'PENGUIN', missingIndices: [1, 5], level: 3, category: 'Animals', thai: 'เพนกวิน', hintEn: 'Black and white bird that loves ice', hintTh: 'นกตัวขาวดำชอบเดินบนหิมะและว่ายน้ำ', emoji: '🐧', bg: '#E3F2FA' },
  { id: 'planet', word: 'PLANET', missingIndices: [2, 4], level: 3, category: 'Nature', thai: 'ดาวเคราะห์', hintEn: 'Big round world orbiting the sun', hintTh: 'ดวงดาวขนาดใหญ่โคจรรอบดวงอาทิตย์', emoji: '🪐', bg: '#ECE4FF' },
  { id: 'rainbow', word: 'RAINBOW', missingIndices: [1, 5], level: 3, category: 'Nature', thai: 'รุ้งกินน้ำ', hintEn: 'Seven-colored arch after rain', hintTh: 'แสงโค้งเจ็ดสีบนท้องฟ้าหลังฝนตก', emoji: '🌈', bg: '#FFF0F5' },
  { id: 'rocket', word: 'ROCKET', missingIndices: [1, 4], level: 3, category: 'Objects', thai: 'จรวด', hintEn: 'Fast spaceship that blasts into space', hintTh: 'ยานอวกาศพุ่งทะยานขึ้นสู่ดวงดาว', emoji: '🚀', bg: '#E3EAFF' },
  { id: 'sunset', word: 'SUNSET', missingIndices: [1, 4], level: 3, category: 'Nature', thai: 'พระอาทิตย์ตก', hintEn: 'Orange sky when evening begins', hintTh: 'ท้องฟ้าสีส้มทองยามเย็นใกล้ค่ำ', emoji: '🌅', bg: '#FFE2D1' },
  { id: 'turtle', word: 'TURTLE', missingIndices: [1, 4], level: 3, category: 'Animals', thai: 'เต่า', hintEn: 'Cute swimmer carrying a hard shell', hintTh: 'สัตว์ใจเย็นที่มีกระดองแข็งบนหลัง', emoji: '🐢', bg: '#DCF7E5' },
  { id: 'unicorn', word: 'UNICORN', missingIndices: [0, 4], level: 3, category: 'Animals', thai: 'ยูนิคอร์น', hintEn: 'Magical horse with a rainbow horn', hintTh: 'ม้าน่ารักในเทพนิยายที่มีเขาวิเศษ', emoji: '🦄', bg: '#F7E6FF' },
  { id: 'window', word: 'WINDOW', missingIndices: [1, 4], level: 3, category: 'Objects', thai: 'หน้าต่าง', hintEn: 'Glass frame to look outside', hintTh: 'ช่องกระจกของบ้านไว้มองวิวข้างนอก', emoji: '🪟', bg: '#E2F5FF' },
];

export const PRAISE_MESSAGES = ['Great Job!', 'Excellent!', 'Awesome!', 'Super Catch!', 'You Did It!'];
export const RETRY_MESSAGES = ['Try Again!', 'Almost there!', 'You can do it!', 'Good try, splash again!'];

export function pickRoundWords(level: LevelId, count: number): FishingWord[] {
  const pool = FISHING_WORDS.filter((w) => w.level === level);
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  return pool.slice(0, Math.min(count, pool.length));
}

export function buildFishLetters(targetLetters: string[], totalCount: number): string[] {
  const ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
  const result = [...targetLetters.map((l) => l.toUpperCase())];
  const usedSet = new Set(result);

  // Add friendly distractor letters so the pond feels lively (no duplicates unless needed)
  let guard = 0;
  while (result.length < totalCount && guard < 200) {
    guard++;
    const candidate = ALPHABET[Math.floor(Math.random() * ALPHABET.length)];
    if (!usedSet.has(candidate)) {
      usedSet.add(candidate);
      result.push(candidate);
    }
  }

  // Shuffle order
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}
