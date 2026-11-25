// Réglages du joueur : touches, audio, graphismes, aide. Enregistrés dans le navigateur (localStorage).
export type ActionId = 'left' | 'right' | 'jump' | 'down' | 'attack' | 'kunai' | 'special' | 'dash' | 'parry'

export const ACTIONS: { id: ActionId; label: string }[] = [
  { id: 'left', label: 'Déplacement Gauche' },
  { id: 'right', label: 'Déplacement Droit' },
  { id: 'jump', label: 'Saut' },
  { id: 'attack', label: 'Attaque Katana' },
  { id: 'kunai', label: 'Lancer Kunaï' },
  { id: 'special', label: 'Attaque Spéciale' },
  { id: 'dash', label: 'Dash / Esquive' },
  { id: 'parry', label: 'Parade' },
  { id: 'down', label: 'S\u2019accroupir' },
]

// Codes physiques des touches ("KeyA" = la touche à la place du A d'un clavier QWERTY, donc le Q d'un AZERTY).
export const DEFAULT_KEYS: Record<ActionId, string> = {
  left: 'KeyA', right: 'KeyD', jump: 'Space', down: 'KeyS',
  attack: 'Mouse0', kunai: 'Mouse2', special: 'KeyE', dash: 'ShiftLeft', parry: 'KeyC',
}
// Touches supplémentaires toujours actives (flèches, etc.)
export const ALT_KEYS: Record<ActionId, string[]> = {
  left: ['ArrowLeft'], right: ['ArrowRight'], jump: ['ArrowUp', 'KeyW'], down: ['ArrowDown'],
  attack: ['KeyJ', 'KeyX'], kunai: ['KeyI'], special: ['KeyU'], dash: ['ShiftRight', 'KeyL'], parry: ['KeyK'],
}

export type Quality = 'low' | 'medium' | 'high'
export interface Settings {
  keys: Record<ActionId, string>
  music: number        // 0..1
  voice: number        // 0..2,5 : voix des techniques (au-dessus de 1 = amplifiée)
  duckMusic: boolean   // baisse la musique pendant qu'une voix parle
  quality: Quality
  shadows: boolean
  showHelp: boolean    // aide des touches affichée en jeu
}
const KEY = 'afro-ping-samourai-settings-v1'
export const defaultSettings = (): Settings => ({ keys: { ...DEFAULT_KEYS }, music: 0.6, voice: 1.5, duckMusic: true, quality: 'high', shadows: true, showHelp: true })

let current: Settings = (() => {
  try {
    const raw = localStorage.getItem(KEY)
    if (!raw) return defaultSettings()
    const p = JSON.parse(raw)
    return { ...defaultSettings(), ...p, keys: { ...DEFAULT_KEYS, ...(p.keys ?? {}) } }
  } catch { return defaultSettings() }
})()

export const getSettings = (): Settings => current
export function saveSettings(s: Settings) {
  current = { ...s, keys: { ...s.keys } }
  try { localStorage.setItem(KEY, JSON.stringify(current)) } catch { /* stockage indisponible */ }
}

// Nom lisible d'une touche, selon la disposition du clavier quand le navigateur sait la donner.
let layout: { get(code: string): string | undefined } | null = null
try { (navigator as unknown as { keyboard?: { getLayoutMap?: () => Promise<typeof layout> } }).keyboard?.getLayoutMap?.().then(m => { layout = m }) } catch { /* non supporté */ }
const NAMES: Record<string, string> = {
  Mouse0: 'CLIC G', Mouse1: 'CLIC MOLETTE', Mouse2: 'CLIC D', Space: 'ESPACE', ShiftLeft: 'MAJ G', ShiftRight: 'MAJ D',
  ControlLeft: 'CTRL G', ControlRight: 'CTRL D', AltLeft: 'ALT G', AltRight: 'ALT D',
  ArrowLeft: '←', ArrowRight: '→', ArrowUp: '↑', ArrowDown: '↓', Enter: 'ENTRÉE', Tab: 'TAB',
}
export function keyLabel(code: string): string {
  if (NAMES[code]) return NAMES[code]
  const m = layout?.get(code)
  if (m) return m.toUpperCase()
  return code.replace(/^Key/, '').replace(/^Digit/, '')
}
