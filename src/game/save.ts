import { SWORDS } from "./swords";

export interface Save {
  kobans: number;
  owned: Record<string, number>; // id du sabre -> niveau (0/absent = verrouillé)
  equipped: string;
  equippedArmor: string;
  equippedJutsu: string;
  equippedKunai: string;
  character: string; // personnage jouable choisi dans le menu (yuma, ping, cassie)
  cleared: number[];
  maxHp: number;
  afro: string;
  gifts: string[]; // coiffures débloquées (cadeaux du mode extra)
  extraBest: number;
  ultra: boolean;
}

export const AFROS = [
  { id: "noir", name: "Noir Éternel", color: 0x1a1210 },
  { id: "rouge", name: "Rouge Oni", color: 0x8a1c1c },
  { id: "or", name: "Or Sacré", color: 0xd9a520 },
  { id: "bleu", name: "Bleu Raijin", color: 0x1f4fd8 },
  { id: "sakura", name: "Rose Sakura", color: 0xe88bb4 },
  { id: "blanc", name: "Blanc Kami", color: 0xe8e8f0 },
];

const KEY = "afro-ping-samourai-save-v1";

const fresh = (): Save => ({
  kobans: 60,
  owned: { bokken: 1, basic_armor: 1, vent: 1, kunai_base: 1 },
  equipped: "bokken",
  equippedArmor: "basic_armor",
  equippedJutsu: "vent",
  equippedKunai: "kunai_base",
  character: "yuma",
  cleared: [],
  maxHp: 5,
  afro: "noir",
  gifts: ["noir"],
  extraBest: 0,
  ultra: false,
});

export function loadSave(): Save {
  try {
    const raw = localStorage.getItem(KEY);
    let save = fresh();

    if (raw) {
      const parsed = JSON.parse(raw);
      save = {
        ...fresh(),
        ...parsed,
        owned: { ...fresh().owned, ...(parsed.owned || {}) },
        gifts: parsed.gifts
          ? Array.from(new Set([...fresh().gifts, ...parsed.gifts]))
          : fresh().gifts,
      };
    }

    // Débloque automatiquement les sabres si le niveau du boss a été réussi
    SWORDS.forEach((sword) => {
      if (
        sword.unlockBoss !== null &&
        save.cleared.includes(sword.unlockBoss)
      ) {
        if (!save.owned[sword.id] || save.owned[sword.id] === 0) {
          save.owned[sword.id] = 1;
        }
      }
    });

    return save;
  } catch {
    return fresh();
  }
}

export function persist(s: Save) {
  try {
    localStorage.setItem(KEY, JSON.stringify(s));
  } catch {
    /* stockage indisponible */
  }
}

export const resetSave = (): Save => {
  const s = fresh();
  persist(s);
  return s;
};

export const extraUnlocked = (s: Save) => s.cleared.includes(1);
export const ultraUnlocked = (s: Save) => s.cleared.length >= 13;
