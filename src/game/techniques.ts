import { BASE } from "./config";
import type { Element } from "./jutsu";

// Les 5 familles de techniques (onglets en jeu) et ce que le joueur prépare dans le PARCHEMIN.
//   KATANA & KUNAÏ : le sabre et le kunaï choisis dans le menu (Forge / Équipements)
//   NINJUTSU       : un jutsu simple par élément choisi
//   GENJUTSU       : illusions (à débloquer)
//   TAÏJUTSU       : poings & pieds, nunchaku (à débloquer)
//   SPECIAL JUTSU  : les combinaisons de 2 éléments choisis (cinématique)

export type TechTab = "katana" | "ninjutsu" | "genjutsu" | "taijutsu" | "special";
export const TABS: { id: TechTab; label: string }[] = [
  { id: "katana", label: "KATANA & KUNAÏ" },
  { id: "ninjutsu", label: "NINJUTSU" },
  { id: "genjutsu", label: "GENJUTSU" },
  { id: "taijutsu", label: "TAÏJUTSU" },
  { id: "special", label: "SPECIAL JUTSU" },
];

export const MAX_SELECTED = 3; // nombre d'éléments qu'on peut emporter dans un niveau

export interface ElementInfo {
  id: Element; name: string; img: string; color: string; cost: number; free?: boolean;
  basic: string; // nom du jutsu simple
  text: string;
}
const img = (n: string) => `${BASE}ui/elements/${n}.webp`; // remplace ces images par les tiennes (même nom) si tu veux
export const ELEMENTS: ElementInfo[] = [
  { id: "feu", name: "Feu", img: img("feu"), color: "#ff6a00", cost: 0, free: true, basic: "Katon · Boule de Feu",
    text: "Des flammes dévorantes. Efficace contre les ennemis de glace et de plante." },
  { id: "eau", name: "Eau", img: img("eau"), color: "#2f8fff", cost: 100, basic: "Suiton · Lame d'Eau",
    text: "Une lame d'eau qui fend l'air. Éteint les flammes de certains ennemis." },
  { id: "vent", name: "Vent", img: img("vent"), color: "#bfe3ff", cost: 150, basic: "Fūton · Vent Tranchant",
    text: "Un tourbillon tranchant qui traverse tout sur son passage." },
  { id: "terre", name: "Terre", img: img("terre"), color: "#a0693f", cost: 150, basic: "Doton · Pics de Pierre",
    text: "La roche jaillit du sol et immobilise brièvement les ennemis." },
  { id: "foudre", name: "Foudre", img: img("foudre"), color: "#ffe14a", cost: 250, basic: "Raiton · Éclairs",
    text: "Des éclairs du ciel qui étourdissent la zone." },
];
export const getElement = (id: string) => ELEMENTS.find((e) => e.id === id);

export interface Skill {
  id: string; page: "genjutsu" | "taijutsu"; name: string; icon: string; text: string; cost: number;
  free?: boolean; warn?: string; soon?: boolean;
}
export const SKILLS: Skill[] = [
  { id: "poings", page: "taijutsu", name: "Poings & pieds", icon: "👊", cost: 0, free: true,
    text: "Enchaîne des coups de poing rapides et termine par un coup de pied. Plus rapide que le sabre, mais la portée est courte." },
  { id: "nunchaku", page: "taijutsu", name: "Nunchaku", icon: "⛓️", cost: 150,
    text: "Des moulinets rapides qui balaient large : touche les ennemis devant toi." },
  { id: "taijutsu3", page: "taijutsu", name: "Compétence à venir", icon: "❔", cost: 0, soon: true, text: "Une nouvelle compétence de combat arrive bientôt." },
  { id: "corbeau", page: "genjutsu", name: "Voix du corbeau", icon: "🐦‍⬛", cost: 200,
    text: "Des cris de corbeau envahissent l'esprit des ennemis : ils restent figés sur place, sans que tu aies besoin de lever le petit doigt.",
    warn: "Ne fonctionne pas sur les boss" },
  { id: "sommeil", page: "genjutsu", name: "Sommeil profond", icon: "😴", cost: 150,
    text: "Endors tes ennemis pour éviter le combat : ils dorment jusqu'à ce qu'on les touche.", warn: "Ne fonctionne pas sur les boss" },
  { id: "genjutsu3", page: "genjutsu", name: "Illusion à venir", icon: "❔", cost: 0, soon: true, text: "Une nouvelle illusion arrive bientôt." },
];
export const getSkill = (id: string) => SKILLS.find((s) => s.id === id);

// ---------- ce que le joueur a débloqué / préparé (sauvegardé à part du reste) ----------
export interface TechState {
  elements: Element[];  // éléments débloqués
  selected: Element[];  // éléments emportés dans le niveau (max MAX_SELECTED)
  skills: string[];     // compétences débloquées
  taijutsu: string;     // style de taïjutsu choisi : "poings" ou "nunchaku"
}
const KEY = "afro-ping-samourai-techniques-v1";
export const freshTech = (): TechState => ({ elements: ["feu"], selected: ["feu"], skills: ["poings"], taijutsu: "poings" });

export function loadTech(): TechState {
  try {
    const raw = JSON.parse(localStorage.getItem(KEY) || "null");
    if (raw && Array.isArray(raw.elements)) {
      const d = freshTech();
      return { ...d, ...raw, selected: (raw.selected ?? d.selected).filter((e: Element) => raw.elements.includes(e)).slice(0, MAX_SELECTED) };
    }
  } catch { /* sauvegarde illisible : on repart de zéro */ }
  return freshTech();
}
export function saveTech(t: TechState) {
  try { localStorage.setItem(KEY, JSON.stringify(t)); } catch { /* stockage indisponible */ }
}

/** MODE TEST : débloque tous les éléments et toutes les compétences (et choisit 3 éléments s'il y en a moins de 2). */
export function unlockAllTechniques() {
  const t = loadTech();
  t.elements = ELEMENTS.map((e) => e.id);
  t.skills = SKILLS.filter((s) => !s.soon).map((s) => s.id);
  if (t.selected.length < 2) t.selected = ["feu", "eau", "terre"]; // de quoi tester les combinaisons (SPECIAL JUTSU)
  saveTech(t);
}

/** « Effacer la sauvegarde » : remet aussi les techniques débloquées à zéro. */
export function resetTech() {
  try { localStorage.removeItem(KEY); } catch { /* stockage indisponible */ }
}
