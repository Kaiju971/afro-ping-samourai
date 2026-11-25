// Tailles des modèles rigués (en unités du jeu ; un humain mesure ~2,3 ; le pingouin 1,5).
// Personnages : voir characters.ts (gameHeight / menuHeight).
// Ennemis : tous la même taille. Boss : une taille par niveau (la poupée n'a pas la taille du roi final).

export const ENEMY_HEIGHT = 2.0;

/** Hauteur du boss de chaque niveau. Ajoute une ligne quand tu as le modèle : { 1: 2.6, 5: 3.4, 13: 5.5 } */
export const BOSS_HEIGHTS: Record<number, number> = {};
export const DEFAULT_BOSS_HEIGHT = 3.2;
export const bossHeight = (levelId: number) => BOSS_HEIGHTS[levelId] ?? DEFAULT_BOSS_HEIGHT;
