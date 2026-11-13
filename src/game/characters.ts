// import { BASE } from "./config";
// export const DEFAULT_CHARACTER: CharacterId = "ping";
// // et dans fresh() de save.ts :  character: "ping",

// // Personnages jouables. L'histoire (qui est disponible quand) viendra plus tard :
// // pour l'instant les trois sont sélectionnables dans le menu.
// export type CharacterId = "yuma" | "ping" | "cassie";

// export interface CharacterDef {
//   id: CharacterId;
//   name: string; // nom affiché
//   title: string; // sous-titre
//   story: string; // courte présentation (carte du menu)
//   art: string; // illustration détourée (menu, et jeu pour les personnages en image)
//   kind: "sprite" | "model"; // en jeu : image (Yuma, Cassie) ou modèle 3D (pingouin)
//   menuHeight: number; // hauteur dans le menu
//   gameHeight: number; // hauteur en jeu (le pingouin 3D mesure ~2)
// }

// export const CHARACTERS: CharacterDef[] = [
//   {
//     id: "yuma",
//     name: "Yuma",
//     title: "Samouraï humain",
//     story:
//       "Un guerrier au sommet de sa force. Mais le combat qui l'attend lui prendra tous ses pouvoirs… et son apparence.",
//     art: BASE + "characters/yuma.webp",
//     kind: "sprite",
//     menuHeight: 2.1,
//     gameHeight: 2.3,
//   },
//   {
//     id: "ping",
//     name: "Yuma",
//     title: "Déchu · pingouin",
//     story:
//       "Privé de ses pouvoirs et de son apparence humaine, il doit surmonter les épreuves pour retrouver sa femme.",
//     art: BASE + "characters/ping.webp",
//     kind: "model",
//     menuHeight: 2.0,
//     gameHeight: 2.0,
//   },
//   {
//     id: "cassie",
//     name: "Cassie",
//     title: "Disparue depuis des mois",
//     story:
//       "Enlevée par une organisation secrète. Quelqu'un doit la retrouver, avant qu'il ne soit trop tard.",
//     art: BASE + "characters/cassie.webp",
//     kind: "sprite",
//     menuHeight: 2.15,
//     gameHeight: 2.2,
//   },
// ];

// // export const DEFAULT_CHARACTER: CharacterId = "yuma";
// export const getCharacter = (id: string | undefined): CharacterDef =>
//   CHARACTERS.find((c) => c.id === id) ?? CHARACTERS[0];


import { BASE } from "./config";

// Personnages jouables. L'histoire (qui est disponible quand) viendra plus tard :
// pour l'instant les trois sont sélectionnables dans le menu.
export type CharacterId = "yuma" | "ping" | "cassie";

export interface CharacterDef {
  id: CharacterId;
  name: string; // nom affiché
  title: string; // sous-titre
  story: string; // courte présentation (carte du menu)
  art: string; // illustration détourée (menu, et jeu pour les personnages en image)
  kind: "sprite" | "model"; // en jeu : image (Yuma, Cassie) ou modèle 3D (pingouin)
  menuHeight: number; // hauteur dans le menu
  gameHeight: number; // hauteur en jeu (le pingouin 3D mesure ~2)
}

export const CHARACTERS: CharacterDef[] = [
  {
    id: "yuma",
    name: "Yuma",
    title: "Samouraï humain",
    story:
      "Un guerrier au sommet de sa force. Mais le combat qui l'attend lui prendra tous ses pouvoirs… et son apparence.",
    art: BASE + "characters/yuma.webp",
    kind: "sprite",
    menuHeight: 2.1,
    gameHeight: 2.3,
  },
  {
    id: "ping",
    name: "Yuma",
    title: "Déchu · pingouin",
    story:
      "Privé de ses pouvoirs et de son apparence humaine, il doit surmonter les épreuves pour retrouver sa femme.",
    art: BASE + "characters/ping.webp",
    kind: "model",
    menuHeight: 2.0,
    gameHeight: 2.0,
  },
  {
    id: "cassie",
    name: "Cassie",
    title: "Disparue depuis des mois",
    story:
      "Enlevée par une organisation secrète. Quelqu'un doit la retrouver, avant qu'il ne soit trop tard.",
    art: BASE + "characters/cassie.webp",
    kind: "sprite",
    menuHeight: 2.15,
    gameHeight: 2.2,
  },
];

export const DEFAULT_CHARACTER: CharacterId = "yuma";
export const getCharacter = (id: string | undefined): CharacterDef =>
  CHARACTERS.find((c) => c.id === id) ?? CHARACTERS[0];
