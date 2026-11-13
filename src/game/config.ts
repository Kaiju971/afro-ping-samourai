// // Réglages du jeu : tout ce qu'on ajuste pour le "game feel" est ici.
// export const BASE = import.meta.env.BASE_URL
// export const MODEL_URL = BASE + "models/afro_ping_samourai_light.glb"
// export const ANIM_MODEL_URL = BASE + "models/afro_ping_samourai_anim.glb";
// export const WALK_ANIM_MODEL_URL = BASE + "models/afro_ping_samourai_walk_anim.glb";
// export const MUSIC_URL = (file: string) => BASE + 'audio/' + file

// export const PHYS = {
//   gravity: 32,
//   gravityCut: 52,
//   run: 6.5,
//   jump: 13,
//   doubleJump: 11.5,
//   dash: 16,
//   dashTime: 0.18,
//   dashCooldown: 0.55,
//   hitStop: 0.07,
// }

// export type PlayerState =
//   | 'idle' | 'run' | 'jump' | 'doubleJump'
//   | 'attack' | 'dash' | 'parry' | 'crouch' | 'dead'

// export interface Platform { x: number; y: number; w: number }
// export interface PlayerLike { x: number; y: number; face: number; parry: boolean }

// export type SwordSpecial = 'none' | 'wave' | 'fire' | 'lifesteal' | 'heavy' | 'curse' | 'light'
// export interface SwordStats {
//   id: string; dmg: number; reach: number; speed: number // speed < 1 = plus rapide
//   color: number; special: SwordSpecial; takeMult: number
// }
// export interface HitInfo {
//   x: number; y: number; face: number; combo: number
//   reach: number; dmg: number; heavy: boolean; fire: boolean
// }


// Réglages du jeu : tout ce qu'on ajuste pour le "game feel" est ici.
export const BASE = import.meta.env.BASE_URL
export const MODEL_URL = BASE + "models/yuma-pingouin.glb"
export const ANIM_MODEL_URL = BASE + "models/yuma-pingouin.glb";
export const WALK_ANIM_MODEL_URL = BASE + "models/yuma-pingouin.glb";
export const MUSIC_URL = (file: string) => BASE + 'audio/' + file

export const PHYS = {
  gravity: 32,
  gravityCut: 52,
  run: 6.5,
  jump: 13,
  doubleJump: 11.5,
  dash: 16,
  dashTime: 0.18,
  dashCooldown: 0.55,
  hitStop: 0.07,
}

export type PlayerState =
  | 'idle' | 'run' | 'jump' | 'doubleJump'
  | 'attack' | 'dash' | 'parry' | 'crouch' | 'dead'

export interface Platform { x: number; y: number; w: number }
export interface PlayerLike { x: number; y: number; face: number; parry: boolean }

export type SwordSpecial = 'none' | 'wave' | 'fire' | 'lifesteal' | 'heavy' | 'curse' | 'light'
export interface SwordStats {
  id: string; dmg: number; reach: number; speed: number // speed < 1 = plus rapide
  color: number; special: SwordSpecial; takeMult: number
}
export interface HitInfo {
  x: number; y: number; face: number; combo: number
  reach: number; dmg: number; heavy: boolean; fire: boolean
}
