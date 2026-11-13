import type { SwordSpecial, SwordStats } from "./config";

export interface SwordDef {
  id: string;
  name: string;
  legend: string;
  power: string;
  color: number;
  dmg: number;
  reach: number;
  speed: number;
  special: SwordSpecial;
  unlockBoss: number | null; // niveau dont il faut battre le boss
}

// Le sabre est sacré : chaque lame est liée à une légende japonaise.
export const SWORDS: SwordDef[] = [
  {
    id: "bokken",
    name: "Bokken Sacré",
    color: 0xfff2c0,
    dmg: 1,
    reach: 2.2,
    speed: 1,
    special: "none",
    unlockBoss: null,
    legend:
      "Sabre de bois du dojo, béni par les kamis. Toute légende commence ici.",
    power: "Équilibré",
  },
  {
    id: "kusanagi",
    name: "Kusanagi-no-Tsurugi",
    color: 0x9dffb0,
    dmg: 1.3,
    reach: 2.4,
    speed: 1,
    special: "wave",
    unlockBoss: 2,
    legend:
      "Le sabre trouvé dans la queue du serpent Yamata no Orochi. Il commande le vent.",
    power: "3e coup : lance une lame de vent",
  },
  {
    id: "masamune",
    name: "Masamune",
    color: 0x9fd8ff,
    dmg: 1.5,
    reach: 2.6,
    speed: 0.82,
    special: "lifesteal",
    unlockBoss: 4,
    legend: "Forgé par le plus pur des maîtres, il ne connaît que la justice.",
    power: "Très rapide · une parade réussie soigne",
  },
  {
    id: "kagutsuchi",
    name: "Kagutsuchi",
    color: 0xff8a3d,
    dmg: 1.8,
    reach: 2.5,
    speed: 0.95,
    special: "fire",
    unlockBoss: 6,
    legend: "Lame du dieu du feu, née de la flamme qui a emporté sa mère.",
    power: "Brûle : +25% de dégâts",
  },
  {
    id: "totsuka",
    name: "Totsuka-no-Tsurugi",
    color: 0xb9a0ff,
    dmg: 3,
    reach: 2.8,
    speed: 1.3,
    special: "heavy",
    unlockBoss: 8,
    legend:
      "Le sabre de Susanoo, dieu des tempêtes, qui terrassa le serpent à huit têtes.",
    power: "Lent mais dévastateur",
  },
  {
    id: "muramasa",
    name: "Muramasa",
    color: 0xff3b5c,
    dmg: 4,
    reach: 2.4,
    speed: 0.9,
    special: "curse",
    unlockBoss: 10,
    legend: "La lame maudite : elle réclame du sang… y compris le tien.",
    power: "Dégâts énormes · tu subis x2",
  },
  {
    id: "amaterasu",
    name: "Lame d\u2019Amaterasu",
    color: 0xffe36b,
    dmg: 3.2,
    reach: 3,
    speed: 0.8,
    special: "light",
    unlockBoss: 13,
    legend:
      "Le sabre de la déesse du soleil. Sa lumière dissipe toutes les ténèbres.",
    power: "Rapide · 3e coup : onde de lumière",
  },
];

export const MAX_SWORD_LEVEL = 5;
export const swordCost = (level: number) => 25 * level * level;
export const MAX_HP = 10;
export const heartCost = (maxHp: number) => 40 * (maxHp - 4);

export function swordStats(def: SwordDef, level: number): SwordStats {
  return {
    id: def.id,
    dmg: def.dmg * (1 + 0.15 * (level - 1)),
    reach: def.reach,
    speed: def.speed,
    color: def.color,
    special: def.special,
    takeMult: def.special === "curse" ? 2 : 1,
  };
}
