import { CHARACTERS } from "./characters";
import { LEVELS } from "./levels";
import { MUSIC, MENU_MUSIC, RETRY_MUSIC, GAMEOVER_MUSIC } from "./music";

// LES ARCHIVES : la bibliothèque de l'univers d'Afro Ping Samouraï. Les entrées se débloquent au fil du jeu.
export type SectionId = "personnages" | "ennemis" | "boss" | "histoire" | "cinematiques" | "musique" | "illustrations" | "secrets";
export const SECTIONS: { id: SectionId; name: string; emoji: string; side: "left" | "right"; intro: string }[] = [
  { id: "personnages", name: "Personnages", emoji: "👥", side: "left", intro: "Yuma, Cassie et leur enfant." },
  { id: "ennemis", name: "Ennemis", emoji: "🥷", side: "left", intro: "Irakusa et ses soldats." },
  { id: "boss", name: "Boss", emoji: "👹", side: "left", intro: "Historique des combats, capacités et informations débloquées." },
  { id: "histoire", name: "Histoire", emoji: "📖", side: "left", intro: "La chronologie de l'aventure." },
  { id: "cinematiques", name: "Cinématiques", emoji: "🎬", side: "right", intro: "Revoir les scènes." },
  { id: "musique", name: "Musique", emoji: "🎵", side: "right", intro: "Écouter les musiques débloquées." },
  { id: "illustrations", name: "Illustrations", emoji: "🖼️", side: "right", intro: "Concepts, artworks et images." },
  { id: "secrets", name: "Secrets", emoji: "🗝️", side: "right", intro: "Informations cachées découvertes au fil du jeu." },
];

export interface Entry {
  id: string;
  title: string;
  text: string;
  locked: boolean;
  img?: string; // illustration
  file?: string;
  video?: string; // musique (dans public/audio/)
  action?: "intro" | "ending"; // cinématique à relancer
  hint?: string; // comment le débloquer
}

// ---------- ce que le joueur a déjà entendu / vu (sauvegardé à part) ----------
interface ArchState { heard: string[] }
const KEY = "afro-ping-samourai-archives-v1";
export function loadArch(): ArchState {
  try { const r = JSON.parse(localStorage.getItem(KEY) || "null"); if (r && Array.isArray(r.heard)) return r; } catch { /* illisible */ }
  return { heard: [] };
}
const saveArch = (a: ArchState) => { try { localStorage.setItem(KEY, JSON.stringify(a)); } catch { /* indisponible */ } };
/** Appelé à chaque musique jouée : elle rejoint la section Musique. */
export function markHeard(file: string) {
  const a = loadArch();
  if (!a.heard.includes(file)) { a.heard.push(file); saveArch(a); }
}
export const resetArchives = () => { try { localStorage.removeItem(KEY); } catch { /* indisponible */ } };
export function allTracks(): { file: string; title: string }[] {
  const out = [{ file: MENU_MUSIC, title: "Menu principal" }, { file: RETRY_MUSIC, title: "Continuer ?" }, { file: GAMEOVER_MUSIC, title: "Game over" }];
  for (const l of LEVELS) {
    const m = MUSIC[l.id]; if (!m) continue;
    m.adventure.forEach((f, i) => out.push({ file: f, title: `${l.name} — aventure${m.adventure.length > 1 ? ` ${i + 1}` : ""}` }));
    out.push({ file: m.boss, title: `${l.name} — boss` });
  }
  return out;
}
/** MODE TEST : toutes les musiques sont débloquées. */
export function unlockAllArchives() { saveArch({ heard: allTracks().map((t) => t.file) }); }

const SOLDIERS: [string, string, string][] = [
  ["Soldat au katana", "Corps à corps. Il lève son arme avant de frapper : esquive ou pare.", "katana"],
  ["Soldat à la lance (yari)", "Longue portée mais lent : reste hors de sa pointe.", "yari"],
  ["Lanceur de kunaï", "Reste à distance et lance un kunaï.", "kunai"],
  ["Lanceur de shuriken", "Lance trois étoiles en éventail.", "shuriken"],
  ["Archer", "Tire des flèches en cloche et garde ses distances.", "bow"],
];

export function entriesFor(section: SectionId, ctx: { cleared: number[]; heard: string[] }): Entry[] {
  const won = (id: number) => ctx.cleared.includes(id);
  const all = ctx.cleared.length >= LEVELS.filter((l) => l.boss).length;
  switch (section) {
    case "personnages":
      return [
        ...CHARACTERS.map((c): Entry => ({ id: c.id, title: `${c.name} — ${c.title}`, text: c.story, locked: false, img: c.art })),
        { id: "amane", title: "Amane", locked: !all, hint: "Termine l'aventure", text: "La fille de Yuma et Cassie. Son histoire commencera quand elle sera plus grande." },
      ];
    case "ennemis":
      return [
        { id: "irakusa", title: "Irakusa — l'organisation secrète", locked: false, text: "L'organisation secrète qui a enlevé Cassie il y a plusieurs mois." },
        ...SOLDIERS.map(([title, text, id]): Entry => ({ id, title, text, locked: false })),
      ];
    case "boss":
      return LEVELS.filter((l) => l.boss).map((l): Entry => ({
        id: `boss${l.id}`, locked: !won(l.id), hint: `Bats le boss du niveau ${l.id}`, img: `${import.meta.env.BASE_URL}ui/archives/boss/boss${String(l.id).padStart(2, "0")}.webp`,
        title: won(l.id) ? l.boss!.name : "???", text: won(l.id) ? `${l.name} — ${l.subtitle}\nPouvoir : ${l.boss!.power}` : "",
      }));
    case "histoire":
      return [
        { id: "h1", title: "Le samouraï au sommet de sa force", locked: false, text: "Yuma est un guerrier au sommet de sa force… (texte provisoire)" },
        { id: "h2", title: "La disparition de Cassie", locked: false, text: "Cassie est enlevée par une organisation secrète. (texte provisoire)" },
        { id: "h3", title: "Déchu : le pingouin", locked: false, text: "Privé de ses pouvoirs et de son apparence humaine, Yuma doit surmonter des épreuves pour retrouver sa femme. (texte provisoire)" },
        { id: "h4", title: "Le retour", locked: !all, hint: "Termine l'aventure", text: "À écrire." },
      ];
    case "cinematiques":{
      const base = `${import.meta.env.BASE_URL}ui/archives/cinematiques/`;
      return [
        {
          id: "intro",
          title: "Introduction",
          locked: false,
          action: "intro",
          video: `${base}intro.mp4`,
          text: "Revoir l'histoire de Yuma.",
        },
        {
          id: "fin",
          title: "Fin de l'aventure",
          locked: !all,
          action: "ending",
          video: `${base}fin.mp4`,
          hint: "Termine l'aventure",
          text: "Revoir la cinématique de fin.",
        },
      ];
    }
    case "musique": {
      return allTracks().map((t): Entry => {
        const heard = ctx.heard.includes(t.file);
        return { id: t.file, title: heard ? t.title : "???", file: t.file, locked: !heard, hint: "Écoute-la une première fois en jouant", text: heard ? t.file : "" };
      });
    }
    case "illustrations":
      return LEVELS.filter((l) => l.boss).map((l): Entry => ({
        id: `illu${l.id}`, locked: !won(l.id), hint: `Termine le niveau ${l.id}`, title: won(l.id) ? l.name : "???", text: won(l.id) ? l.subtitle : "",
        img: `${import.meta.env.BASE_URL}levels/level${String(l.id).padStart(2, "0")}.jpg`,
      }));
    case "secrets":
      return [1, 2, 3].map((n): Entry => ({ id: `s${n}`, title: "???", locked: true, hint: "Un secret reste à découvrir…", text: "" }));
  }
}
