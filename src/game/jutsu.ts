import { BASE } from "./config";
import { audio } from "./audio";
import { getSettings } from "./settings";

// TECHNIQUES DE COMBAT (JUTSU) : chaque jutsu associe deux éléments et a un effet unique.
// Voix : public/audio/voices/<id>.mp3 (ex. tenchi_raijin.mp3). Si le fichier n'existe pas, default.mp3 est joué.

export type Element = "foudre" | "terre" | "eau" | "vent" | "feu";
export type FxKind =
  | "spikes"
  | "bolts"
  | "tornado"
  | "blast"
  | "vortex"
  | "blade"
  | "dragon"
  | "mud"
  | "geyser"
  | "lava"
  | "crows"
  | "sleep";

export interface JutsuDef {
  id: string;
  elements: [Element, Element];
  kanji: string;
  romaji: string;
  fr: string; // sous-titre français
  effect: string; // description
  fx: FxKind; // animation / comportement
  color: number; // couleur principale
  color2: number; // couleur secondaire
  cooldown: number; // secondes avant de pouvoir le relancer
  power: number; // part de la barre de vie d'un boss retirée si tout touche (0.16 = 16 %)
  lite?: boolean; // jutsu simple : animation plus petite, pas de cinématique
}

export const ELEMENT_NAMES: Record<Element, string> = {
  foudre: "FOUDRE",
  terre: "TERRE",
  eau: "EAU",
  vent: "VENT",
  feu: "FEU",
};

export const JUTSUS: JutsuDef[] = [
  // A) Maîtrises de la Foudre
  {
    id: "tenchi_raijin",
    elements: ["foudre", "terre"],
    kanji: "天地雷神",
    romaji: "Tenchi Raijin",
    fr: "Le Jugement Tellurique",
    effect:
      "Une lame de foudre frappe le sol et fait jaillir des pics de pierre cataclysmiques.",
    fx: "spikes",
    color: 0xc9a8ff,
    color2: 0x9a7a5a,
    cooldown: 11,
    power: 0.16,
  },
  {
    id: "raiko_suijin",
    elements: ["foudre", "eau"],
    kanji: "雷光水神",
    romaji: "Raikō Suijin",
    fr: "L'Averse du Dieu Tonnerre",
    effect:
      "Les gouttes de pluie conduisent l'électricité pour zébrer la zone d'éclairs multiples.",
    fx: "bolts",
    color: 0xfff27a,
    color2: 0x3aa0ff,
    cooldown: 12,
    power: 0.15,
  },
  {
    id: "shiden_no_arashi",
    elements: ["foudre", "vent"],
    kanji: "紫電の嵐",
    romaji: "Shiden no Arashi",
    fr: "La Tempête de l'Éclair Violet",
    effect:
      "Un ouragan de vent tranchant suralimenté en plasma qui lacère l'adversaire à pleine vitesse.",
    fx: "tornado",
    color: 0xb06aff,
    color2: 0x9affc8,
    cooldown: 10,
    power: 0.14,
  },
  {
    id: "goka_hekireki",
    elements: ["foudre", "feu"],
    kanji: "業火霹靂",
    romaji: "Gōka Hekireki",
    fr: "Le Brasier du Tonnerre Céleste",
    effect:
      "Une frappe explosive combinant des flammes dévorantes et une décharge fulgurante.",
    fx: "blast",
    color: 0xff6a1a,
    color2: 0xfff27a,
    cooldown: 12,
    power: 0.17,
  },
  // B) Maîtrises du Vent
  {
    id: "fujin_no_ryuboku",
    elements: ["vent", "terre"],
    kanji: "風神の流木",
    romaji: "Fūjin no Ryūboku",
    fr: "La Prison de Jade Tourbillonnante",
    effect:
      "Un vortex de poussière et de débris rocheux qui emprisonne et désoriente la cible.",
    fx: "vortex",
    color: 0x9affc8,
    color2: 0xb08a5a,
    cooldown: 11,
    power: 0.12,
  },
  {
    id: "hisho_suiga",
    elements: ["vent", "eau"],
    kanji: "飛翔水牙",
    romaji: "Hishō Suiga",
    fr: "La Lame d'Écume Céleste",
    effect:
      "Une entaille de vent enveloppée d'une brume glacée qui fend l'air en silence.",
    fx: "blade",
    color: 0xcfeaff,
    color2: 0x9affc8,
    cooldown: 8,
    power: 0.11,
  },
  {
    id: "karyu_gufu",
    elements: ["vent", "feu"],
    kanji: "火竜颶風",
    romaji: "Karyū Gufū",
    fr: "La Tornade Infernale du Dragon",
    effect:
      "Un souffle ardent amplifié par un cyclone qui incinère tout sur son passage.",
    fx: "dragon",
    color: 0xff7a1a,
    color2: 0xffd24a,
    cooldown: 12,
    power: 0.16,
  },
  // C) Maîtrises de l'Eau
  {
    id: "doryu_sobaku",
    elements: ["eau", "terre"],
    kanji: "泥流葬縛",
    romaji: "Doryū Sōbaku",
    fr: "Sépulture des Abysses Boueux",
    effect:
      "L'eau et la terre fusionnent sous les pieds de l'ennemi pour l'engloutir dans une glaise lourde et l'immobiliser.",
    fx: "mud",
    color: 0x7a5a3a,
    color2: 0x3aa0ff,
    cooldown: 12,
    power: 0.13,
  },
  {
    id: "kisho_kagero",
    elements: ["eau", "feu"],
    kanji: "汽翔陽炎",
    romaji: "Kishō Kagerō",
    fr: "Le Mirage de Vapeur Ardente",
    effect:
      "Un choc thermique instantané qui libère un geyser de vapeur brûlante, aveuglant et consumant le spectre.",
    fx: "geyser",
    color: 0xe8f4ff,
    color2: 0xff7a3a,
    cooldown: 11,
    power: 0.14,
  },
  // D) La Maîtrise Ultime (Feu + Terre)
  {
    id: "yogan_no_hoko",
    elements: ["feu", "terre"],
    kanji: "溶岩の咆哮",
    romaji: "Yōgan no Hōkō",
    fr: "Le Rugissement du Magma Ancestral",
    effect:
      "Yuma abat sa lame embrasée dans la roche pour faire jaillir une éruption de lave sous les pieds du Spectre.",
    fx: "lava",
    color: 0xff4a0a,
    color2: 0xffc23a,
    cooldown: 14,
    power: 0.2,
  },
];

// ---- NINJUTSU : un jutsu simple par élément (onglet NINJUTSU) ----
const basic = (
  id: string,
  e: Element,
  kanji: string,
  romaji: string,
  fr: string,
  fx: FxKind,
  color: number,
  color2: number,
): JutsuDef => ({
  id,
  elements: [e, e],
  kanji,
  romaji,
  fr,
  effect: fr,
  fx,
  color,
  color2,
  cooldown: 5,
  power: 0.05,
  lite: true,
});
export const BASIC_JUTSUS: Record<Element, JutsuDef> = {
  feu: basic(
    "enjin",
    "feu",
    "火遁",
    "Enjin",
    "Zone ardente",
    "dragon",
    0xff6a1a,
    0xffd24a,
  ),
  eau: basic(
    "suijin",
    "eau",
    "水遁",
    "Suijin",
    "Vague acqueuse",
    "blade",
    0x6ab8ff,
    0xcfeaff,
  ),
  vent: basic(
    "fujin",
    "vent",
    "風遁",
    "Füjin",
    "Bourrasque",
    "tornado",
    0x9affc8,
    0xe8fff4,
  ),
  terre: basic(
    "chijin",
    "terre",
    "土遁",
    "Chijin",
    "Assice Telleurique",
    "spikes",
    0xb08a5a,
    0x8a7a6a,
  ),
  foudre: basic(
    "raijin",
    "foudre",
    "雷遁",
    "Raijin",
    "Emprise de foudre",
    "bolts",
    0xfff27a,
    0xc9a8ff,
  ),
};

// ---- GENJUTSU : la voix du corbeau (onglet GENJUTSU) ----
export const GENJUTSU_CROW: JutsuDef = {
  id: "corbeau",
  elements: ["vent", "vent"],
  kanji: "鴉の声",
  romaji: "Karasu no Koe",
  fr: "La Voix du Corbeau",
  effect: "Des cris de corbeau figent l'esprit des ennemis.",
  fx: "crows",
  color: 0xb06aff,
  color2: 0x2a1040,
  cooldown: 9,
  power: 0,
};

let voiceCtx: AudioContext | null = null;

/** Lit un fichier de voix : volume réglable (au-dessus de 100 % = amplifié), la musique baisse pendant ce temps. */
function speak(
  url: string,
  volume: number,
  duck: boolean,
  onMissing?: () => void,
) {
  const a = new Audio(url);
  let finished = false,
    missed = false;
  const done = () => {
    if (!finished) {
      finished = true;
      if (duck) audio.duck(false);
    }
  };
  const miss = () => {
    done();
    if (!missed) {
      missed = true;
      onMissing?.();
    }
  }; // fichier absent : on passe à la voix de secours (une seule fois)
  a.volume = Math.min(1, volume);
  if (volume > 1) {
    // le navigateur plafonne le volume à 100 % : on amplifie avec un gain
    try {
      voiceCtx ??= new AudioContext();
      void voiceCtx.resume();
      const g = voiceCtx.createGain();
      g.gain.value = volume;
      voiceCtx
        .createMediaElementSource(a)
        .connect(g)
        .connect(voiceCtx.destination);
      a.volume = 1;
    } catch {
      /* amplification indisponible : volume normal */
    }
  }
  a.onended = done;
  a.onerror = miss;
  if (duck) audio.duck(true);
  a.play().catch(miss);
}

export const GENJUTSU_SLEEP: JutsuDef = {
  id: "sommeil",
  elements: ["eau", "eau"],
  kanji: "眠りの術",
  romaji: "Nemuri no Jutsu",
  fr: "Le Sommeil Profond",
  effect:
    "Les ennemis s'endorment : ils ne se réveillent que si on les touche.",
  fx: "sleep",
  color: 0x7a9aff,
  color2: 0x1a1a55,
  cooldown: 10,
  power: 0,
};

/** Tous les genjutsu : chacun se débloque dans le Parchemin (compétence `skill`) et s'appelle comme un ninjutsu (onglet 3, Tab pour changer). */
export const GENJUTSU_LIST: { skill: string; def: JutsuDef }[] = [
  { skill: "corbeau", def: GENJUTSU_CROW },
  { skill: "sommeil", def: GENJUTSU_SLEEP },
];

/** Cri de corbeau (genjutsu) : fichier public/audio/voices/corbeau.mp3 s'il existe, sinon un cri synthétisé. */
export function playCaw() {
  const { voice, duckMusic } = getSettings();
  const synth = () => {
    try {
      const ctx = new AudioContext();
      for (let i = 0; i < 3; i++) {
        const t0 = ctx.currentTime + i * 0.34;
        const osc = ctx.createOscillator(),
          filt = ctx.createBiquadFilter(),
          g = ctx.createGain();
        osc.type = "sawtooth";
        osc.frequency.setValueAtTime(560 - i * 40, t0);
        osc.frequency.exponentialRampToValueAtTime(300, t0 + 0.24);
        filt.type = "bandpass";
        filt.frequency.value = 1100;
        filt.Q.value = 3;
        g.gain.setValueAtTime(0.0001, t0);
        g.gain.exponentialRampToValueAtTime(
          Math.max(0.0002, 0.3 * voice),
          t0 + 0.04,
        );
        g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.28);
        osc.connect(filt).connect(g).connect(ctx.destination);
        osc.start(t0);
        osc.stop(t0 + 0.3);
      }
      setTimeout(() => void ctx.close(), 1500);
    } catch {
      /* pas d'audio disponible */
    }
  };
  speak(`${BASE}audio/voices/corbeau.mp3`, voice, duckMusic, synth);
}

const norm = (s: string) =>
  s
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]/g, "");

/** Retrouve un jutsu à partir d'un identifiant ou d'un nom (id, romaji, nom français…), quelle que soit l'écriture. */
export function resolveJutsu(name?: string): JutsuDef | null {
  if (!name) return null;
  const n = norm(name);
  return (
    JUTSUS.find((j) =>
      [j.id, j.romaji, j.fr, j.kanji].some((v) => norm(v) === n),
    ) ?? null
  );
}

/**
 * Joue la voix d'un jutsu : public/audio/voices/<id>.mp3. Sans ce fichier, default.mp3 est joué
 * (sauf avec { fallback: false }). Le volume vient des Paramètres (« Voix des techniques »).
 */
export function playVoice(def: JutsuDef, o: { fallback?: boolean } = {}) {
  const { voice, duckMusic } = getSettings();
  const fallback = o.fallback !== false;
  speak(
    `${BASE}audio/voices/${def.id}.mp3`,
    voice,
    duckMusic,
    fallback
      ? () => speak(`${BASE}audio/voices/default.mp3`, voice, duckMusic)
      : undefined,
  );
}

/** Aperçu dans les Paramètres, avec le volume en cours de réglage (pas encore enregistré). */
export function previewVoice(volume: number, duck: boolean) {
  speak(`${BASE}audio/voices/default.mp3`, volume, duck);
}
