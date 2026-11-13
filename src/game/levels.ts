// import { EXTRA_MUSIC, MUSIC } from './music'

// export type PropKind =
//   | 'bamboo' | 'dunes' | 'cave' | 'acid' | 'graves' | 'dreams' | 'temple'
//   | 'ruins' | 'western' | 'shrine' | 'neon' | 'pumpkins'
// export type FxKind = 'rain' | 'dust' | 'snow' | 'sparks' | 'petals' | 'bubbles'
// export type BossKind =
//   | 'phantom' | 'dj' | 'flute' | 'papagun' | 'acid' | 'doll' | 'liar'
//   | 'temple' | 'jericho' | 'western' | 'human' | 'badboy' | 'halloween'

// export interface Theme {
//   sky: number; fog: number; ground: number; plat: number
//   prop: PropKind; propColor: number; sun: number; fx?: FxKind
// }
// export interface BossDef { kind: BossKind; name: string; power: string; hp: number; music: string; color: number }
// export interface LevelDef {
//   id: number; name: string; subtitle: string
//   stages: { theme: Theme; music: string }[] // le niveau 8 a 2 stages (porte secrète)
//   boss: BossDef | null
//   length: number; grunts: number
// }

// const th = (sky: number, fog: number, ground: number, plat: number, prop: PropKind,
//   propColor: number, sun: number, fx?: FxKind): Theme => ({ sky, fog, ground, plat, prop, propColor, sun, fx })
// const L = (id: number, name: string, subtitle: string, stages: [Theme, string?][],
//   boss: Omit<BossDef, 'music' | 'hp'>): LevelDef => ({
//   id, name, subtitle,
//   stages: stages.map(([theme, m], i) => ({
//     theme, music: m ?? MUSIC[id].adventure[i] ?? MUSIC[id].adventure[0],
//   })),
//   boss: { ...boss, hp: 20 + id * 3, music: MUSIC[id].boss },
//   length: (70 + id * 3) * 3, grunts: (6 + id) * 3, // niveaux 3x plus longs (et 3x plus d'ennemis)
// })

// export const LEVELS: LevelDef[] = [
//   L(1, 'Bambouseraie Lunaire', 'Aventure 1', [[th(0x1b1838, 0x1b1838, 0x2c2a4a, 0x5a4a7a, 'bamboo', 0x2f5d4a, 0xfff0d8, 'petals')]],
//     { kind: 'phantom', name: 'Le Spectre', power: 'Disparition + projectiles', color: 0x8aa0ff }),
//   L(2, 'Forêt Mystérieuse', 'Aventure 2', [[th(0x0e1f2b, 0x123040, 0x1c3a3a, 0x3e6a6a, 'bamboo', 0x1f7a6a, 0x9de6ff, 'bubbles')]],
//     { kind: 'dj', name: 'DJ Tourne-Disque', power: 'Lanceur de platines + overboard', color: 0xb04bff }),
//   L(3, 'Desert Land', 'Aventure 3', [[th(0xe6a45c, 0xe8b070, 0xc9964f, 0x9a6f3a, 'dunes', 0xd9aa60, 0xfff2c0, 'dust')]],
//     { kind: 'flute', name: 'Maître Ninpo', power: 'Flûte · notes de musique', color: 0x4fd6a8 }),
//   L(4, 'Grotte de Papagun', 'Aventure 4 · horreur', [[th(0x0b0608, 0x120a0c, 0x2a1a1a, 0x4a2a2a, 'cave', 0x4a2e2e, 0xff6a6a)]],
//     { kind: 'papagun', name: 'PAPAGUN', power: 'Horreur : charge dans le noir', color: 0x5a0f12 }),
//   L(5, 'Pluie Acide', 'Aventure 5', [[th(0x1a2a14, 0x243818, 0x2a3a22, 0x4d6a32, 'acid', 0x394a2a, 0xbfff7a, 'rain')]],
//     { kind: 'acid', name: 'Seigneur Acide', power: 'Pluie acide', color: 0x8cff3a }),
//   L(6, 'Cimetière', 'Aventure 6 · à la recherche de la poupée', [[th(0x14121c, 0x1c1828, 0x2a2838, 0x4a4660, 'graves', 0x5a5870, 0xc9c4ff, 'snow')]],
//     { kind: 'doll', name: 'La Poupée Revenante', power: 'Revient une fois à la vie', color: 0xe8c9bd }),
//   L(7, 'Pays des Rêves', 'Aventure 7', [[th(0x3a2a6a, 0x4a3a80, 0x5a4a9a, 0x8a7acb, 'dreams', 0xc9a8ff, 0xffe0ff, 'bubbles')]],
//     { kind: 'liar', name: 'Robot Dormeur', power: 'Dort et ment (leurres)', color: 0x9aa4b8 }),
//   L(8, 'Temple Bouddhiste', 'Aventure 8 · porte secrète', [
//     [th(0x2a1a14, 0x3a2418, 0x4a3426, 0x7a5a3a, 'temple', 0x9a2a1a, 0xffd9a0, 'petals')],
//     [th(0x1a1208, 0x2a1c0c, 0x3a2c1a, 0x6a5028, 'temple', 0xd9a520, 0xffe9a0, 'sparks')]],
//     { kind: 'temple', name: 'Gardien du Temple', power: 'Séisme + ondes sacrées', color: 0xd9a520 }),
//   L(9, 'Jéricho', 'Aventure Jéricho', [[th(0xc98a4a, 0xd89a58, 0xa8743a, 0x8a5a2a, 'ruins', 0xb98a5a, 0xfff0c0, 'dust')]],
//     { kind: 'jericho', name: 'Le Sonneur de Jéricho', power: 'Trompette : les murs tombent', color: 0xe8b84a }),
//   L(10, 'Far West', 'Aventure 10 · western', [[th(0xd9825a, 0xe09a6a, 0xb0703a, 0x7a4a2a, 'western', 0x5a8a3a, 0xffd9a0, 'dust')]],
//     { kind: 'western', name: 'Le Hors-la-loi', power: 'Duel : balles visées', color: 0x8a4a2a }),
//   L(11, 'Lieu Culte', 'Redevenir humain', [[th(0x20243a, 0x2a3050, 0x343c5a, 0x6a74a0, 'shrine', 0xc9302a, 0xe0e8ff, 'petals')]],
//     { kind: 'human', name: 'Test Humain', power: 'Épreuve : parade nécessaire', color: 0xf0f0ff }),
//   L(12, 'Reggaeton', 'Aventure 12', [[th(0x2a0a3a, 0x3a1050, 0x3a1a5a, 0x7a3aa0, 'neon', 0xff3ac8, 0xff9ae8, 'sparks')]],
//     { kind: 'badboy', name: 'Bad Boy', power: 'Beats rythmés + charges', color: 0xffcc1a }),
//   L(13, 'Halloween', 'Aventure 13', [[th(0x1a0a1a, 0x2a1020, 0x2a1a2a, 0x5a3a2a, 'pumpkins', 0xff8a1a, 0xffb060, 'sparks')]],
//     { kind: 'halloween', name: 'Roi Citrouille', power: 'Chauves-souris + bombes', color: 0xff7a1a }),
// ]

// // Mode extra : arène bonus pour gagner des récompenses.
// export const EXTRA_LEVEL: LevelDef = {
//   id: 0, name: 'Mode Extra', subtitle: 'Bonus · cadeaux · récompenses',
//   stages: [{ theme: th(0x16082a, 0x24104a, 0x2a1a50, 0x6a3ab0, 'neon', 0x3ad0ff, 0xd9b0ff, 'sparks'), music: EXTRA_MUSIC }],
//   boss: null, length: 0, grunts: 0,
// }


import { EXTRA_MUSIC, MUSIC } from "./music";

export type PropKind =
  | "bamboo"
  | "dunes"
  | "cave"
  | "acid"
  | "graves"
  | "dreams"
  | "temple"
  | "ruins"
  | "western"
  | "shrine"
  | "neon"
  | "pumpkins";
export type FxKind = "rain" | "dust" | "snow" | "sparks" | "petals" | "bubbles";
export type BossKind =
  | "phantom"
  | "dj"
  | "flute"
  | "papagun"
  | "acid"
  | "doll"
  | "liar"
  | "temple"
  | "jericho"
  | "western"
  | "human"
  | "badboy"
  | "halloween";

export interface Theme {
  sky: number;
  fog: number;
  ground: number;
  plat: number;
  prop: PropKind;
  propColor: number;
  sun: number;
  fx?: FxKind;
}
export interface BossDef {
  kind: BossKind;
  name: string;
  power: string;
  hp: number;
  music: string;
  color: number;
}
export interface LevelDef {
  id: number;
  name: string;
  subtitle: string;
  stages: { theme: Theme; music: string }[]; // le niveau 8 a 2 stages (porte secrète)
  boss: BossDef | null;
  length: number;
  grunts: number;
}

const th = (
  sky: number,
  fog: number,
  ground: number,
  plat: number,
  prop: PropKind,
  propColor: number,
  sun: number,
  fx?: FxKind,
): Theme => ({ sky, fog, ground, plat, prop, propColor, sun, fx });
const L = (
  id: number,
  name: string,
  subtitle: string,
  stages: [Theme, string?][],
  boss: Omit<BossDef, "music" | "hp">,
): LevelDef => ({
  id,
  name,
  subtitle,
  stages: stages.map(([theme, m], i) => ({
    theme,
    music: m ?? MUSIC[id].adventure[i] ?? MUSIC[id].adventure[0],
  })),
  boss: { ...boss, hp: 20 + id * 3, music: MUSIC[id].boss },
  length: (70 + id * 3) * 3,
  grunts: (6 + id) * 3, // niveaux 3x plus longs (et 3x plus d'ennemis)
});

export const LEVELS: LevelDef[] = [
  L(
    1,
    "Bambouseraie Lunaire",
    "Aventure 1",
    [
      [
        th(
          0x1b1838,
          0x1b1838,
          0x2c2a4a,
          0x5a4a7a,
          "bamboo",
          0x2f5d4a,
          0xfff0d8,
          "petals",
        ),
      ],
    ],
    {
      kind: "phantom",
      name: "Oboro 朧, le Spectre des Brumes d'Irakusa",
      power: "Disparition + projectiles",
      color: 0x8aa0ff,
    },
  ),
  L(
    2,
    "Forêt Mystérieuse",
    "Aventure 2",
    [
      [
        th(
          0x0e1f2b,
          0x123040,
          0x1c3a3a,
          0x3e6a6a,
          "bamboo",
          0x1f7a6a,
          0x9de6ff,
          "bubbles",
        ),
      ],
    ],
    {
      kind: "dj",
      name: "Shiden 紫電, le Mixeur d'Âmes",
      power: "Lanceur de platines + overboard",
      color: 0xb04bff,
    },
  ),
  L(
    3,
    "Desert Land",
    "Aventure 3",
    [
      [
        th(
          0xe6a45c,
          0xe8b070,
          0xc9964f,
          0x9a6f3a,
          "dunes",
          0xd9aa60,
          0xfff2c0,
          "dust",
        ),
      ],
    ],
    {
      kind: "flute",
      name: "Otoya 音矢, le Conteur de Symphonies Funèbres",
      power: "Flûte · notes de musique",
      color: 0x4fd6a8,
    },
  ),
  L(
    4,
    "Grotte de Papagun",
    "Aventure 4 · horreur",
    [[th(0x0b0608, 0x120a0c, 0x2a1a1a, 0x4a2a2a, "cave", 0x4a2e2e, 0xff6a6a)]],
    {
      kind: "papagun",
      name: "Papagun, le Juggernaut des Ruines",
      power: "Horreur : charge dans le noir",
      color: 0x5a0f12,
    },
  ),
  L(
    5,
    "Pluie Acide",
    "Aventure 5",
    [
      [
        th(
          0x1a2a14,
          0x243818,
          0x2a3a22,
          0x4d6a32,
          "acid",
          0x394a2a,
          0xbfff7a,
          "rain",
        ),
      ],
    ],
    {
      kind: "acid",
      name: "Zankoku 残酷",
      power: "Pluie acide",
      color: 0x8cff3a,
    },
  ),
  L(
    6,
    "Cimetière",
    "Aventure 6 · à la recherche de la poupée",
    [
      [
        th(
          0x14121c,
          0x1c1828,
          0x2a2838,
          0x4a4660,
          "graves",
          0x5a5870,
          0xc9c4ff,
          "snow",
        ),
      ],
    ],
    {
      kind: "doll",
      name: "Ningyô 人形, le Pantin de Porcelaine aux Yeux d'Émeraude",
      power: "Revient une fois à la vie",
      color: 0xe8c9bd,
    },
  ),
  L(
    7,
    "Pays des Rêves",
    "Aventure 7",
    [
      [
        th(
          0x3a2a6a,
          0x4a3a80,
          0x5a4a9a,
          0x8a7acb,
          "dreams",
          0xc9a8ff,
          0xffe0ff,
          "bubbles",
        ),
      ],
    ],
    {
      kind: "liar",
      name: "Fudō-Myō",
      power: "Dort et ment (leurres)",
      color: 0x9aa4b8,
    },
  ),
  L(
    8,
    "Temple Bouddhiste",
    "Aventure 8 · porte secrète",
    [
      [
        th(
          0x2a1a14,
          0x3a2418,
          0x4a3426,
          0x7a5a3a,
          "temple",
          0x9a2a1a,
          0xffd9a0,
          "petals",
        ),
      ],
      [
        th(
          0x1a1208,
          0x2a1c0c,
          0x3a2c1a,
          0x6a5028,
          "temple",
          0xd9a520,
          0xffe9a0,
          "sparks",
        ),
      ],
    ],
    {
      kind: "temple",
      name: "Kongō-Riku 金剛力,Le Titan Divin aux Mille Bras",
      power: "Séisme + ondes sacrées",
      color: 0xd9a520,
    },
  ),
  L(
    9,
    "Jéricho",
    "Aventure Jéricho",
    [
      [
        th(
          0xc98a4a,
          0xd89a58,
          0xa8743a,
          0x8a5a2a,
          "ruins",
          0xb98a5a,
          0xfff0c0,
          "dust",
        ),
      ],
    ],
    {
      kind: "jericho",
      name: "Iwado 岩戸,le Titan Sismique des Terres Brisées",
      power: "Trompette : les murs tombent",
      color: 0xe8b84a,
    },
  ),
  L(
    10,
    "Far West",
    "Aventure 10 · western",
    [
      [
        th(
          0xd9825a,
          0xe09a6a,
          0xb0703a,
          0x7a4a2a,
          "western",
          0x5a8a3a,
          0xffd9a0,
          "dust",
        ),
      ],
    ],
    {
      kind: "western",
      name: "Raiga 雷牙, le Shogun aux Lames de Foudre",
      power: "Duel : balles visées",
      color: 0x8a4a2a,
    },
  ),
  L(
    11,
    "Lieu Culte",
    "Redevenir humain",
    [
      [
        th(
          0x20243a,
          0x2a3050,
          0x343c5a,
          0x6a74a0,
          "shrine",
          0xc9302a,
          0xe0e8ff,
          "petals",
        ),
      ],
    ],
    {
      kind: "human",
      name: "Test Humain",
      power: "Épreuve : parade nécessaire",
      color: 0xf0f0ff,
    },
  ),
  L(
    12,
    "Reggaeton",
    "Aventure 12",
    [
      [
        th(
          0x2a0a3a,
          0x3a1050,
          0x3a1a5a,
          0x7a3aa0,
          "neon",
          0xff3ac8,
          0xff9ae8,
          "sparks",
        ),
      ],
    ],
    {
      kind: "badboy",
      name: 'Kenji "Neon-Blade",le Mercenaire de Néo-Tokyo',
      power: "Beats rythmés + charges",
      color: 0xffcc1a,
    },
  ),
  L(
    13,
    "Halloween",
    "Aventure 13",
    [
      [
        th(
          0x1a0a1a,
          0x2a1020,
          0x2a1a2a,
          0x5a3a2a,
          "pumpkins",
          0xff8a1a,
          0xffb060,
          "sparks",
        ),
      ],
    ],
    {
      kind: "halloween",
      name: "Kabucha, Suprêmatie Souverain de l'Organisation Irakusa",
      power: "Chauves-souris + bombes",
      color: 0xff7a1a,
    },
  ),
];

// Mode extra : arène bonus pour gagner des récompenses.
export const EXTRA_LEVEL: LevelDef = {
  id: 0,
  name: "Mode Extra",
  subtitle: "Bonus · cadeaux · récompenses",
  stages: [
    {
      theme: th(
        0x16082a,
        0x24104a,
        0x2a1a50,
        0x6a3ab0,
        "neon",
        0x3ad0ff,
        0xd9b0ff,
        "sparks",
      ),
      music: EXTRA_MUSIC,
    },
  ],
  boss: null,
  length: 0,
  grunts: 0,
};
