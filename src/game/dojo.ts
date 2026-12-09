import { ELEMENTS, loadTech, saveTech } from "./techniques";
import { JUTSUS, type Element } from "./jutsu";

// LE DOJO : Yuma ne redevient pas un ninja expert d'un coup. Chaque compétence suit ce cycle :
//   Découverte (histoire) -> Déblocage du Dojo -> Démonstration -> Entraînement -> Validation (épreuve) -> Acquisition
// et reste utilisable dans l'aventure seulement une fois MAÎTRISÉE.

export type Mastery = "unknown" | "discovered" | "learning" | "mastered" | "expert" | "ultimate";
export const MASTERY: Record<Mastery, { label: string; icon: string; color: string; rank: number }> = {
  unknown: { label: "Inconnue", icon: "🔒", color: "#7c7c8a", rank: 0 },
  discovered: { label: "Découverte", icon: "🔴", color: "#d9302a", rank: 1 },
  learning: { label: "En apprentissage", icon: "🟠", color: "#f08a00", rank: 2 },
  mastered: { label: "Maîtrisée", icon: "🟢", color: "#19b83a", rank: 3 },
  expert: { label: "Expertise", icon: "🔵", color: "#2f8fff", rank: 4 },
  ultimate: { label: "Maîtrise ultime", icon: "🟣", color: "#b06aff", rank: 5 },
};
export const isMastered = (m: Mastery) => MASTERY[m].rank >= 3;

export type DisciplineId = "kunai" | "taijutsu" | "elements" | "ninjutsu" | "genjutsu" | "secret";
export interface Discipline { id: DisciplineId; name: string; room: string; side: "left" | "right"; intro: string }
export const DISCIPLINES: Discipline[] = [
  { id: "kunai", name: "Kunaï", room: "Salle des armes", side: "left", intro: "Kunaï, katana, lancer et téléportation." },
  { id: "taijutsu", name: "Taïjutsu", room: "Salle de combat", side: "left", intro: "Combos, esquives et parades au corps-à-corps." },
  { id: "elements", name: "Éléments", room: "Salle élémentaire", side: "left", intro: "Feu, eau, vent, terre et foudre : cinq niveaux de maîtrise chacun." },
  { id: "ninjutsu", name: "Ninjutsu", room: "Salle principale", side: "right", intro: "Les techniques spéciales de Yuma : la combinaison de deux éléments." },
  { id: "genjutsu", name: "Genjutsu", room: "Salle de méditation", side: "right", intro: "Illusions et manipulation de l'ennemi : réfléchir plutôt que simplement attaquer." },
  { id: "secret", name: "Techniques secrètes", room: "Salle secrète", side: "right", intro: "Techniques avancées, pouvoirs rares et ultimes." },
];

export interface Skill {
  id: string; discipline: DisciplineId; name: string; text: string; trial: string;
  group?: string;                 // sous-titre de regroupement (ex. l'élément)
  start?: Mastery;                // état au début de la partie
  soon?: boolean;                 // pas encore dans le jeu
  needs?: string[];               // compétences à maîtriser avant
  auto?: boolean;                 // devient "découverte" toute seule quand les prérequis sont maîtrisés
  unlocks?: { element?: Element; skill?: string }; // ce que la maîtrise débloque pour le Parchemin / le jeu
}

const LEVEL_NAMES = ["Apprentissage de l'élément", "Technique offensive", "Technique avancée", "Maîtrise", "Technique ultime"];
const elementSkills: Skill[] = ELEMENTS.flatMap((e) =>
  LEVEL_NAMES.map((n, i): Skill => ({
    id: `${e.id}_${i + 1}`, discipline: "elements", group: e.name, name: `${e.name} · Niveau ${i + 1} — ${n}`,
    text: i === 0 ? `Apprendre à canaliser l'élément ${e.name.toLowerCase()}. ${e.text}` : `${n} de l'élément ${e.name.toLowerCase()}.`,
    trial: i === 0 ? "Enchaîner plusieurs lancers de l'élément sur des cibles d'entraînement." : "Épreuve de maîtrise du niveau (à venir).",
    start: e.id === "feu" && i === 0 ? "mastered" : "unknown",
    needs: i > 0 ? [`${e.id}_${i}`] : undefined, auto: i > 0, unlocks: i === 0 ? { element: e.id } : undefined,
  })),
);

const comboSkills: Skill[] = JUTSUS.map((j): Skill => ({
  id: `nin_${j.id}`, discipline: "ninjutsu", name: `${j.romaji} — ${j.fr}`, text: j.effect,
  trial: "Réussir la technique sur un groupe de cibles d'entraînement.",
  needs: j.elements.map((e) => `${e}_1`), auto: true,
}));

export const SKILLS: Skill[] = [
  { id: "kunai_throw", discipline: "kunai", name: "Lancer de kunaï",
    text: "Lancer un kunaï, viser un ennemi, gérer la distance, comprendre les dégâts et le nombre de kunaï disponibles.",
    trial: "Toucher plusieurs cibles en mouvement, puis éliminer un ennemi d'entraînement." },
  { id: "kunai_teleport", discipline: "kunai", name: "Lancer de kunaï + téléportation", needs: ["kunai_throw"],
    text: "Utiliser son kunaï comme point de déplacement : lancer le kunaï, choisir le point, se téléporter, réapparaître derrière l'adversaire et enchaîner avec une attaque.",
    trial: "Atteindre plusieurs positions sans se faire toucher, puis effectuer une téléportation suivie d'un combo." },
  { id: "poings", discipline: "taijutsu", name: "Poings & pieds", start: "mastered", unlocks: { skill: "poings" },
    text: "Enchaîner des coups de poing rapides et terminer par un coup de pied.", trial: "Enchaîner un combo complet sur un mannequin." },
  { id: "nunchaku", discipline: "taijutsu", name: "Nunchaku", unlocks: { skill: "nunchaku" },
    text: "Des moulinets rapides qui balaient large : touche les ennemis devant toi.", trial: "Éliminer plusieurs mannequins avec un seul enchaînement." },
  { id: "taijutsu_dodge", discipline: "taijutsu", name: "Esquives et parades", soon: true,
    text: "Esquiver et parer au bon moment.", trial: "À venir." },
  ...elementSkills,
  ...comboSkills,
  { id: "corbeau", discipline: "genjutsu", name: "Voix du corbeau", unlocks: { skill: "corbeau" },
    text: "Des cris de corbeau envahissent l'esprit des ennemis : ils restent figés sur place.",
    trial: "Le dojo place Yuma dans une illusion où plusieurs ennemis apparaissent : repérer le véritable adversaire grâce à certains indices, puis appliquer le genjutsu au bon moment." },
  { id: "sommeil", discipline: "genjutsu", name: "Sommeil profond", unlocks: { skill: "sommeil" },
    text: "Endors tes ennemis pour éviter le combat : ils dorment jusqu'à ce qu'on les touche.", trial: "Traverser une salle pleine de gardes sans en réveiller un seul." },
  ...["Confusion", "Illusion d'un clone", "Immobilisation temporaire", "Hallucination", "Perturbation de la perception", "Dissimulation de Yuma"].map(
    (n, i): Skill => ({ id: `genjutsu_soon_${i}`, discipline: "genjutsu", name: n, soon: true, text: "Technique envisagée : à venir.", trial: "À venir." })),
  { id: "secret_yogan", discipline: "secret", name: "Yōgan no Hōkō — Rugissement du Magma Ancestral", needs: ["feu_3", "terre_3"],
    text: "La maîtrise ultime Feu + Terre : Yuma abat sa lame embrasée dans la roche pour faire jaillir une éruption de lave.",
    trial: "Épreuve secrète (à venir)." },
  ...[1, 2, 3].map((n): Skill => ({ id: `secret_soon_${n}`, discipline: "secret", name: `Technique secrète ${n}`, soon: true, text: "Pouvoir rare : à découvrir.", trial: "À venir." })),
];
export const getSkill = (id: string) => SKILLS.find((s) => s.id === id);

/** Compétences révélées par l'histoire : quand le boss d'un niveau est vaincu. (Provisoire : à adapter à ton scénario.) */
export const DISCOVERY: Record<number, string[]> = {
  1: ["kunai_throw"], 2: ["kunai_teleport"], 3: ["eau_1"], 4: ["nunchaku"], 5: ["vent_1"], 6: ["sommeil"],
  7: ["terre_1"], 8: ["corbeau"], 9: ["foudre_1"], 10: ["secret_yogan"],
};

// ---------- sauvegarde (à part du reste) ----------
export type DojoState = Record<string, Mastery>;
const KEY = "afro-ping-samourai-dojo-v1";
export function freshDojo(): DojoState {
  return Object.fromEntries(SKILLS.map((s) => [s.id, s.start ?? "unknown"]));
}
export function loadDojo(): DojoState {
  try {
    const raw = JSON.parse(localStorage.getItem(KEY) || "null");
    if (raw && typeof raw === "object") return { ...freshDojo(), ...raw };
  } catch { /* sauvegarde illisible */ }
  return freshDojo();
}
export const saveDojo = (d: DojoState) => { try { localStorage.setItem(KEY, JSON.stringify(d)); } catch { /* stockage indisponible */ } };
export const resetDojo = () => { try { localStorage.removeItem(KEY); } catch { /* stockage indisponible */ } };

/** État affiché : une compétence "auto" devient découverte dès que ses prérequis sont maîtrisés. */
export function effective(skill: Skill, d: DojoState): Mastery {
  const m = d[skill.id] ?? "unknown";
  if (m === "unknown" && skill.auto && prereqsMet(skill, d)) return "discovered";
  return m;
}
export const prereqsMet = (skill: Skill, d: DojoState) => (skill.needs ?? []).every((id) => isMastered(d[id] ?? "unknown"));

/** La maîtrise débloque l'élément / la compétence correspondante dans le Parchemin et en jeu. */
function applyUnlocks(skill: Skill) {
  if (!skill.unlocks) return;
  const t = loadTech();
  if (skill.unlocks.element && !t.elements.includes(skill.unlocks.element)) t.elements.push(skill.unlocks.element);
  if (skill.unlocks.skill && !t.skills.includes(skill.unlocks.skill)) t.skills.push(skill.unlocks.skill);
  saveTech(t);
}

export function discover(id: string): boolean {
  const d = loadDojo(), s = getSkill(id);
  if (!s || s.soon || d[id] !== "unknown") return false;
  d[id] = "discovered"; saveDojo(d); return true;
}
/** Appelé quand un boss est vaincu : renvoie les compétences nouvellement découvertes. */
export function discoverForLevel(levelId: number): string[] {
  return (DISCOVERY[levelId] ?? []).filter((id) => discover(id));
}
export function train(id: string): boolean {
  const d = loadDojo(), s = getSkill(id);
  if (!s || effective(s, d) !== "discovered") return false;
  d[id] = "learning"; saveDojo(d); return true;
}
/** Épreuve réussie : la compétence est définitivement acquise. */
export function validate(id: string): boolean {
  const d = loadDojo(), s = getSkill(id);
  if (!s || !prereqsMet(s, d) || (d[id] !== "learning" && d[id] !== "discovered")) return false;
  d[id] = "mastered"; saveDojo(d); applyUnlocks(s); return true;
}
/** MODE TEST : tout est maîtrisé. */
export function unlockAllDojo() {
  const d = loadDojo();
  for (const s of SKILLS) if (!s.soon) { d[s.id] = "mastered"; applyUnlocks(s); }
  saveDojo(d);
}

export interface Summary { mastered: number; total: number; state: Mastery }
export function summary(id: DisciplineId, d: DojoState): Summary {
  const list = SKILLS.filter((s) => s.discipline === id && !s.soon);
  const st = list.map((s) => effective(s, d));
  const mastered = st.filter(isMastered).length;
  let state: Mastery = "unknown";
  if (mastered === list.length && list.length) state = "mastered";
  else if (mastered > 0 || st.includes("learning")) state = "learning";
  else if (st.includes("discovered")) state = "discovered";
  return { mastered, total: list.length, state };
}
