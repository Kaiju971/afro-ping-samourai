// ✏️ ICI : écris le NOM EXACT de tes fichiers audio (placés dans public/audio/).
// Exemple : si ton fichier s'appelle "Aventure 1.mp3", écris 'Aventure 1.mp3'.
// Majuscules, espaces et extension (.mp3, .ogg, .wav) doivent être identiques.
// Niveau 8 : 2 musiques d'aventure (niveau 1, puis porte secrète).

export const MUSIC: Record<number, { adventure: string[]; boss: string }> = {
  1: { adventure: ['level01_adventure.mp3'], boss: 'level01_boss.mp3' },
  2: { adventure: ['level02_adventure.mp3'], boss: 'level02_boss.mp3' },
  3: { adventure: ['level03_adventure.mp3'], boss: 'level03_boss.mp3' },
  4: { adventure: ['level04_adventure.mp3'], boss: 'level04_boss.mp3' },
  5: { adventure: ['level05_adventure.mp3'], boss: 'level05_boss.mp3' },
  6: { adventure: ['level06_adventure.mp3'], boss: 'level06_boss.mp3' },
  7: { adventure: ['level07_adventure.mp3'], boss: 'level07_boss.mp3' },
  8: { adventure: ['level08_adventure_1.mp3', 'level08_adventure_2.mp3'], boss: 'level08_boss.mp3' },
  9: { adventure: ['level09_adventure.mp3'], boss: 'level09_boss.mp3' },
  10: { adventure: ['level10_adventure.mp3'], boss: 'level10_boss.mp3' },
  11: { adventure: ['level11_adventure.mp3'], boss: 'level11_boss.mp3' },
  12: { adventure: ['level12_adventure.mp3'], boss: 'level12_boss.mp3' },
  13: { adventure: ['level13_adventure.mp3'], boss: 'level13_boss.mp3' },
}
export const INTRO = "intro.mp3";
export const EXTRA_MUSIC = 'extra_mode.mp3'
export const MENU_MUSIC = 'menu.mp3'         // menus (accueil, niveaux, forge, extra)
export const RETRY_MUSIC = 'retry.mp3'       // écran "continuer ici" après une défaite
export const GAMEOVER_MUSIC = 'gameover.mp3' // game over : plus de continues, retour au début
