import { markHeard } from './archives'
import { MUSIC_URL } from './config'

// Un seul lecteur de musique : change de piste proprement et signale les fichiers introuvables.
class AudioManager {
  private el: HTMLAudioElement | null = null
  private current = ''
  private token = 0
  volume = 0.6
  private duckF = 1 // 1 = normal ; < 1 = musique baissée pendant une voix
  private duckTimer = 0

  play(file: string, onFail?: (file: string) => void) {
    if (file === this.current) return
    markHeard(file) // la musique rejoint la section Musique des Archives
    this.stop()
    this.current = file
    const mine = this.token
    const url = encodeURI(MUSIC_URL(file))
    const fail = (why: unknown) => {
      console.warn(`[musique] impossible de lire "${file}" (${url})`, why)
      if (mine === this.token) onFail?.(file)
    }
    // Vite renvoie une page HTML (au lieu d'une erreur 404) quand le fichier n'existe pas : on le détecte ici.
    fetch(url, { method: 'HEAD' }).then(r => {
      const type = r.headers.get('content-type') || ''
      if (!r.ok || type.includes('text/html')) return fail('fichier absent de public/audio/')
      if (mine !== this.token) return
      const a = new Audio(url)
      a.loop = true
      a.volume = this.volume * this.duckF
      this.el = a
      a.play().catch(err => {
        if (err?.name !== 'NotAllowedError') return fail(err)
        // Le navigateur bloque le son tant que tu n'as pas cliqué : on relance au premier clic / touche.
        const resume = () => {
          removeEventListener('pointerdown', resume); removeEventListener('keydown', resume)
          if (this.el === a) a.play().catch(() => {})
        }
        addEventListener('pointerdown', resume); addEventListener('keydown', resume)
      })
    }).catch(fail)
  }

  setVolume(v: number) { this.volume = v; if (this.el) this.el.volume = v * this.duckF }

  /** Baisse la musique (on = true) puis la rétablit en douceur (on = false) : sert à bien entendre les voix. */
  duck(on: boolean) {
    clearInterval(this.duckTimer)
    const target = on ? 0.22 : 1
    this.duckTimer = window.setInterval(() => {
      this.duckF += (target - this.duckF) * 0.35
      if (Math.abs(target - this.duckF) < 0.02) { this.duckF = target; clearInterval(this.duckTimer) }
      if (this.el) this.el.volume = this.volume * this.duckF
    }, 40)
    if (on) setTimeout(() => this.duck(false), 7000) // sécurité : la musique revient toujours
  }

  stop() {
    this.token++
    if (this.el) { this.el.pause(); this.el = null }
    this.current = ''
  }
}
export const audio = new AudioManager()
