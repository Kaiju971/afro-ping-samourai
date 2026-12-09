import * as THREE from 'three'
import { PHYS, type HitInfo, type PlayerState, type SwordStats } from './config'
import { Input } from './input'
import { audio } from './audio'
import { buildWorld, type World } from './world'
import { Effects } from './Effects'
import { Enemies, type AreaOpts } from './Enemies'
import { Projectiles, type Proj } from './Projectiles'
import { Pickups, type PickKind } from './Pickups'
import { Boss, SWORD_VS_BOSS } from './Boss'
import { Player } from './Player'
import { getCharacter } from './characters'
import { JutsuFx } from './jutsuFx'
import { JUTSUS, BASIC_JUTSUS, GENJUTSU_LIST, playVoice, playCaw, type Element, type JutsuDef } from './jutsu'
import { TABS, loadTech, type TechState, type TechTab } from './techniques'
import { discoverRig, type RigTemplate } from './rigged'
import { ENEMY_HEIGHT, bossHeight } from './sizes'
import { Backdrop } from './backdrop'
import { EXTRA_LEVEL, LEVELS, type LevelDef } from './levels'
import { SWORDS, swordStats } from './swords'
import { AFROS, type Save } from './save'
import { getSettings } from './settings'
import { GAMEOVER_MUSIC, RETRY_MUSIC } from './music'

export interface HudState {
  state: PlayerState; hp: number; maxHp: number; kobans: number; hits: number
  title: string; bossName: string; bossHp: number; bossMax: number
  timer: number; score: number; msg: string
  lives: number; over: '' | 'retry'; special: number; jutsu: string; tab: TechTab; els: Element[]; elActive: Element[]; locked: TechTab[]
}
export type EndResult =
  | { type: 'win'; levelId: number; kobans: number; sword: string | null }
  | { type: 'lose'; kobans: number }
  | { type: 'extra'; score: number; kobans: number; gift: string | null; shard: boolean }

export interface GameOpts {
  mode: 'level' | 'extra'; levelId: number; save: Save
  onHud: (h: HudState) => void; onEnd: (r: EndResult) => void; onJutsu?: (d: JutsuDef) => void
}

type Phase = 'run' | 'arena' | 'victory' | 'dying' | 'retry' | 'done'
const CONTINUES = 3 // nombre de "rejouer ici" par partie
const rand = (a: number, b: number) => a + Math.random() * (b - a)

// Orchestre tout : renderer, boucle, niveaux (stages), boss, mode extra, caméra, HUD.
export class Game {
  private renderer = new THREE.WebGLRenderer({ antialias: true })
  private camera = new THREE.PerspectiveCamera(40, 1, 0.1, 200)
  private input = new Input()
  private player = new Player()
  private def: LevelDef
  private sword: SwordStats
  private extra: boolean
  private ultra: boolean

  private world!: World
  private fx!: Effects
  private enemies!: Enemies
  private projs!: Projectiles
  private pickups!: Pickups
  private boss: Boss | null = null
  private backdrop: Backdrop | null = null
  private stage = 0
  private phase: Phase = 'run'

  private raf = 0
  private t = 0
  private hitStop = 0
  private hits = 0
  private run = 0 // kobans ramassés pendant la partie
  private score = 0
  private msg = ''
  private msgT = 0
  private endT = 0
  private disposed = false
  private lives = CONTINUES
  private kunaiCd = 0
  private specialCd = 0
  private tab: TechTab = 'katana' // onglet de technique actif (touches 1 à 5)
  private tech: TechState = loadTech() // ce que le joueur a préparé dans le Parchemin
  private sub = 0 // quelle technique de l'onglet (touche Tab)
  private jutsuFx!: JutsuFx
  private cine = -1 // cinématique du jutsu : -1 = aucune, sinon temps écoulé
  private shakeT = 0
  private enemyRig: RigTemplate | null = null
  private bossRig: RigTemplate | null = null
  private wasArena = false
  private lastHud = ''
  private ex = { time: 60, wave: 2, gift: 4, gifts: 0 }

  constructor(private container: HTMLElement, private o: GameOpts) {
    this.extra = o.mode === 'extra'
    this.ultra = this.extra && o.save.ultra
    this.def = this.extra ? EXTRA_LEVEL : LEVELS[o.levelId - 1]
    const sd = SWORDS.find(s => s.id === o.save.equipped) ?? SWORDS[0]
    this.sword = swordStats(sd, o.save.owned[sd.id] || 1)
    this.player.sword = this.sword
    this.player.maxHp = o.save.maxHp
    this.player.onStrike = this.strike

    const st = getSettings()
    this.renderer.setPixelRatio(Math.min(devicePixelRatio, st.quality === 'low' ? 1 : st.quality === 'medium' ? 1.5 : 2))
    this.renderer.shadowMap.enabled = st.shadows
    container.appendChild(this.renderer.domElement)
    this.resize()
    addEventListener('resize', this.resize)
  }

  async init() {
    await this.player.load(getCharacter(this.o.save.character))
    this.tech = loadTech()
    this.tab = 'katana'
    this.enemyRig = await discoverRig('enemy_ninja', ENEMY_HEIGHT) // ninja rigué : public/models/enemy_ninja.glb (optionnel)
    if (this.disposed) return
    const afro = AFROS.find(a => a.id === this.o.save.afro)
    if (afro) this.player.setAfroColor(afro.color)
    this.input.attach()
    this.begin()
    let last = performance.now()
    const loop = (now: number) => {
      this.raf = requestAnimationFrame(loop)
      const dt = Math.min((now - last) / 1000, 1 / 30)
      last = now
      this.tick(dt)
    }
    this.raf = requestAnimationFrame(loop)
  }

  // ---------- Construction d'un niveau / stage ----------
  private begin() {
    this.run = 0; this.score = 0; this.hits = 0; this.stage = 0; this.lives = CONTINUES; this.kunaiCd = 0; this.specialCd = 0
    this.phase = 'run'
    this.ex = { time: this.ultra ? 90 : 60, wave: 2, gift: 4, gifts: 0 }
    this.startStage(0)
  }

  private startStage(i: number) {
    this.stage = i
    const st = this.def.stages[i]
    const last = i === this.def.stages.length - 1
    const arenaW = this.extra ? 34 : 22
    this.world = buildWorld(st.theme, this.def.length, arenaW, this.def.id * 101 + i)
    const sc = this.world.scene
    this.fx = new Effects(sc)
    this.projs = new Projectiles(sc)
    this.pickups = new Pickups(sc)
    this.enemies = new Enemies(sc, this.fx, st.theme.propColor, this.projs, this.def.id, 3 + Math.floor(this.def.id / 3), this.enemyRig)
    this.enemies.onMelee = (x, d) => this.hurtPlayer(d, x)
    this.enemies.speedMul = this.extra ? 1 : 1.1
    this.jutsuFx = new JutsuFx(sc)
    this.bossRig = null
    if (this.def.boss) void discoverRig('boss_' + String(this.def.id).padStart(2, '0'), bossHeight(this.def.id)).then(t => { this.bossRig = t })
    this.enemies.onKill = x => { this.pickups.spawn('koban', x, 0.9, this.extra ? 3 : 5); this.score += 10 }
    this.player.bind(sc, this.world.platforms, this.fx, this.world.pits)
    this.player.onFall = () => this.say('Plouf ! Tu es tombé à l\u2019eau : −1 cœur', 2)
    this.player.reset()
    this.boss = null

    // Fonds peints : public/backgrounds/level01_bg, level01_mid, level01_fg (.png/.jpg/.webp)
    // Niveau 8, 2e partie : level08_s2_bg... (repli sur level08_bg...). Mode extra : extra_bg...
    this.backdrop?.dispose()
    const bd = new Backdrop(sc, this.camera, true)
    this.backdrop = bd
    const nm = this.extra ? 'extra' : `level${String(this.def.id).padStart(2, '0')}`
    const pre = i > 0 ? `${nm}_s2` : nm
    const w = this.world
    bd.load([
      { name: `${pre}_bg`, alt: `${nm}_bg`, role: 'bg', z: -60, speed: 0.08 },
      { name: `${pre}_mid`, alt: `${nm}_mid`, role: 'mid', z: -25, speed: 0.4 },
      { name: `${pre}_fg`, alt: `${nm}_fg`, role: 'fg', z: 4, speed: 1.4 },
    ], { mist: st.theme.fog }).then(r => {
      if (r.bg || r.mid) { w.decor.visible = false; w.setStrip(true, bd.groundTint) } // fond peint : sol réduit à une bande, teinté comme l'image
    })
    this.phase = 'run'

    const { x0, x1 } = this.world.arena
    if (this.extra) {
      this.player.x = x0 + 4; this.player.minX = x0 + 1; this.player.maxX = x1 - 1
      this.enemies.speedMul = this.ultra ? 1.3 : 1
    } else {
      this.player.maxX = last ? x1 - 1 : x0 + 3
      const n = this.def.grunts
      const pits = this.world.pits
      const inWater = (x: number, m = 0) => pits.some(p => x > p.x0 - m && x < p.x1 + m)
      for (let k = 0; k < n; k++) { // les ennemis patrouillent sur la terre ferme, jamais au-dessus d'un étang
        const bx = 14 + ((x0 - 24) * (k + 0.5)) / n, range = rand(3, 5)
        for (const off of [0, 4, -4, 8, -8, 12, -12]) {
          if (!inWater(bx + off, range + 1)) { this.enemies.spawn(bx + off, range); break }
        }
      }
      for (let x = 8; x < x0 - 4; x += 7) this.pickups.spawn('koban', x, inWater(x, 0.5) ? 2.6 : 1, 1) // au-dessus de l'eau : récompense du saut
      for (const f of this.world.platforms) if (f.x < x0) this.pickups.spawn('koban', f.x, f.y + 1, 1)
      if (!last) {
        const door = new THREE.Mesh(new THREE.BoxGeometry(2.4, 4, 0.4), new THREE.MeshBasicMaterial({ color: 0xffd24a }))
        door.position.set(x0 + 2, 2, 0)
        sc.add(door)
      }
    }
    audio.play(st.music, this.musicFail)
    this.say(this.extra ? 'Mode Extra : survis, collecte, gagne des cadeaux !' : st.theme && `${this.def.name} — ${this.def.subtitle}`, 3)
  }

  private musicFail = (f: string) => this.say(`Musique introuvable : public/audio/${f}`, 6)

  /** "Rejouer ici" : le joueur repart là où il est tombé (le boss garde sa vie). */
  continueHere() {
    if (this.phase !== 'retry') return
    this.lives--
    this.player.revive()
    this.projs.clear()
    this.phase = this.wasArena ? 'arena' : 'run'
    const b = this.def.boss
    audio.play(this.wasArena && b ? b.music : this.def.stages[this.stage].music, this.musicFail)
    this.say('On y retourne !', 2)
  }

  // ---------- TECHNIQUES : onglets 1 à 5, Tab pour changer de technique, touche "spécial" pour la lancer ----------
  private pairs(): JutsuDef[] { // combinaisons possibles entre les éléments choisis
    const sel = this.tech.selected, out: JutsuDef[] = []
    for (let i = 0; i < sel.length; i++) for (let j = i + 1; j < sel.length; j++) {
      const d = JUTSUS.find(x => x.elements.includes(sel[i]) && x.elements.includes(sel[j]))
      if (d) out.push(d)
    }
    return out
  }

  private currentJutsu(): JutsuDef | null {
    const sel = this.tech.selected
    if (this.tab === 'ninjutsu') return sel.length ? BASIC_JUTSUS[sel[this.sub % sel.length]] : null
    if (this.tab === 'special') { const p = this.pairs(); return p.length ? p[this.sub % p.length] : null }
    if (this.tab === 'genjutsu') { const g = this.genjutsus(); return g.length ? g[this.sub % g.length] : null }
    return null
  }

  private techLabel(): string {
    if (this.tab === 'taijutsu') return this.tech.taijutsu === 'nunchaku' ? 'Nunchaku' : 'Poings & pieds'
    const j = this.currentJutsu()
    return j ? `${j.romaji} · ${j.fr}` : ''
  }

  private activeElements(): Element[] {
    if (this.tab === 'ninjutsu') { const sel = this.tech.selected; return sel.length ? [sel[this.sub % sel.length]] : [] }
    if (this.tab === 'special') { const j = this.currentJutsu(); return j ? [...j.elements] : [] }
    return []
  }

  private tabBlocked(t: TechTab): string | null {
    const n = this.tech.selected.length
    if (t === 'ninjutsu' && n < 1) return 'Aucun élément choisi : prépare-les dans le Parchemin'
    if (t === 'special' && n < 2) return 'Il faut 2 éléments choisis pour les combiner (Parchemin)'
    if (t === 'genjutsu' && this.genjutsus().length === 0) return 'Genjutsu pas encore débloqué (Parchemin)'
    return null
  }

  private setTab(n: number) {
    const def = TABS[n - 1]
    if (!def) return
    const why = this.tabBlocked(def.id)
    if (why) { this.say(why, 2.5); return }
    this.tab = def.id
    this.sub = 0
    this.applyStyle()
    this.say(def.label, 1.2)
  }

  /** Genjutsu débloqués : ils s'appellent comme les ninjutsu (onglet 3, Tab pour passer de l'un à l'autre). */
  private genjutsus(): JutsuDef[] {
    return GENJUTSU_LIST.filter((g) => this.tech.skills.includes(g.skill)).map((g) => g.def)
  }

  /**
   * Tab = technique suivante, Maj+Tab = précédente. La liste traverse les onglets :
   * katana -> chaque élément (ninjutsu) -> chaque genjutsu -> taïjutsu -> chaque combinaison (spécial) -> katana...
   */
  private nextTechnique(dir: number) {
    type Slot = { tab: TechTab; sub: number; style?: string }
    const slots: Slot[] = [{ tab: 'katana', sub: 0 }]
    this.tech.selected.forEach((_, i) => slots.push({ tab: 'ninjutsu', sub: i }))
    this.genjutsus().forEach((_, i) => slots.push({ tab: 'genjutsu', sub: i }))
    slots.push({ tab: 'taijutsu', sub: 0, style: 'poings' })
    if (this.tech.skills.includes('nunchaku')) slots.push({ tab: 'taijutsu', sub: 1, style: 'nunchaku' })
    this.pairs().forEach((_, i) => slots.push({ tab: 'special', sub: i }))
    const count = (t: TechTab) => Math.max(1, slots.filter((q) => q.tab === t).length)
    let cur = slots.findIndex((s) => s.tab === this.tab && (s.style ? s.style === this.tech.taijutsu : s.sub === this.sub % count(s.tab)))
    if (cur < 0) cur = 0
    const next = slots[(cur + dir + slots.length) % slots.length]
    this.tab = next.tab
    this.sub = next.sub
    if (next.style) this.tech.taijutsu = next.style
    this.applyStyle()
    const tabLabel = TABS.find((t) => t.id === this.tab)?.label ?? ''
    const l = this.techLabel()
    this.say(l ? `${tabLabel} · ${l}` : tabLabel, 1.6)
  }

  /** Taïjutsu : les attaques ne sont plus celles du sabre (poings & pieds rapides, ou nunchaku large). */
  private applyStyle() {
    const b = this.sword
    if (this.tab !== 'taijutsu') { this.player.sword = b; return }
    this.player.sword = this.tech.taijutsu === 'nunchaku'
      ? { ...b, id: 'nunchaku', dmg: b.dmg * 1.05, reach: 2.7, speed: 0.7, color: 0xffb24a, special: 'none' }
      : { ...b, id: 'poings', dmg: b.dmg * 0.8, reach: 1.6, speed: 0.55, color: 0xffe0b0, special: 'none' }
  }

  /** Dégâts d'un jutsu dans une zone : ennemis (petits groupes à terre) et boss (part de sa barre de vie). */
  private jutsuHit = (power: number, lite: boolean) => (x0: number, x1: number, ymax: number, k: number, o?: AreaOpts) => {
    this.enemies.hitArea(x0, x1, ymax, k * (lite ? 12 : 28), o)
    const b = this.boss
    if (b && !b.dead && power > 0 && b.x + 1.2 > x0 && b.x - 1.2 < x1 && b.y < ymax) b.damage(b.maxHp * power * k, 1)
  }

  private castTechnique() {
    const j = this.currentJutsu()
    if (!j) { this.say('Rien à lancer ici : choisis l\'onglet 2, 3 ou 5', 2); return }
    this.castJutsuDef(j)
  }

  private castJutsuDef(j: JutsuDef) {
    const p = this.player
    this.specialCd = j.cooldown
    if (j.lite) { // jutsu simple : petit message, pas de cinématique
      this.say(`${j.kanji}  ${j.romaji}`, 1.4)
      p.grantInvuln(0.4)
    } else { // jutsu spécial / genjutsu : cinématique complète
      this.cine = 0
      p.grantInvuln(2.6)
      this.o.onJutsu?.(j)
    }
    if (j.id === 'corbeau') playCaw()
    else playVoice(j, { fallback: !j.lite }) // jutsu simple : voix seulement si le fichier <id>.mp3 existe
    this.jutsuFx.cast(j, {
      x: p.x, y: p.y, face: p.face, hit: this.jutsuHit(j.power, !!j.lite),
      sparks: (x, y, c, n) => this.fx.burst(x, y, c, n),
      foes: this.enemies.positions(),
      shake: a => { this.shakeT = Math.max(this.shakeT, a) },
    })
  }

  private say(m: string, s: number) { this.msg = m; this.msgT = s }

  // ---------- Combat ----------
  private strike = (h: HitInfo) => {
    let n = this.enemies.hit(h)
    if (this.boss?.hit(h)) n++
    if (h.combo === 3 && (this.sword.special === 'wave' || this.sword.special === 'light')) {
      this.projs.spawn({ shape: 'blade', color: this.sword.color, x: h.x + h.face * 1, y: h.y + 1.1, vx: h.face * 13,
        friendly: true, dmg: h.dmg * 0.8, life: 1.3, r: 0.9, scale: this.sword.special === 'light' ? 1.5 : 1 })
    }
    if (h.fire && n) this.fx.burst(h.x + h.face * 1.5, h.y + 1.2, 0xff6a1a, 10)
    if (n) { this.hitStop = PHYS.hitStop * (h.heavy ? 2 : 1); this.hits += n }
  }

  private hurtPlayer = (d: number, x: number) => {
    if (this.player.hurt(d, x)) this.hitStop = 0.05
  }

  private collect = (k: PickKind, v: number) => {
    if (k === 'koban') { this.run += v; this.score += v }
    else { this.run += 20; this.score += 50; this.ex.gifts++; this.say('Cadeau ! +50 points', 1.5) }
  }

  // ---------- Boucle ----------
  private tick(dt: number) {
    // Récupère les entrées clavier, souris et manette à chaque frame
    this.input.poll();
    this.t += dt;
    if (this.phase === "retry" && this.input.pressConfirm) this.continueHere();
    if (this.phase === "done" || this.phase === "retry") {
      this.input.endFrame();
      this.render(dt);
      return;
    }
    let sd = dt;
    if (this.hitStop > 0) {
      this.hitStop -= dt;
      sd = 0;
    }
    if (this.cine >= 0) {
      // jutsu : arrêt sur image, puis ralenti pour bien voir l'attaque
      this.cine += dt;
      sd = this.cine < 0.4 ? 0 : this.cine < 1.5 ? sd * 0.3 : sd;
      if (this.cine >= 1.5) this.cine = -1;
    }
    const p = this.player;
    if (this.msgT > 0 && (this.msgT -= dt) <= 0) this.msg = "";
    if (this.input.pressReset) {
      this.begin();
    }

    // Kunaï (clic droit) et attaque spéciale (E) : tirs alliés
    this.kunaiCd -= sd;
    this.specialCd -= sd;
    if (!p.dead && (this.phase === "run" || this.phase === "arena")) {
      if (this.input.pressKunai && this.kunaiCd <= 0) {
        this.kunaiCd = 0.45;
        this.projs.spawn({
          shape: "kunai",
          color: 0xdfe6f2,
          x: p.x + p.face * 0.8,
          y: p.y + 1,
          vx: p.face * 18,
          friendly: true,
          dmg: Math.max(0.6, this.sword.dmg * 0.5),
          life: 1.2,
          r: 0.3,
        });
      }
      if (this.input.pressDigit) this.setTab(this.input.pressDigit);
      if (this.input.pressTab) this.nextTechnique(this.input.tabBack ? -1 : 1);
      if (this.input.pressSpecial && this.specialCd <= 0 && this.cine < 0)
        this.castTechnique();
    }
    p.update(sd, this.input, this.t);
    this.world.update(sd, this.camera.position.x);
    this.enemies.update(sd, this.t, p);

    const { x0, x1 } = this.world.arena;
    this.projs.update(sd, {
      player: p,
      x0: x0 - 25,
      x1: x1 + 25,
      hurt: this.hurtPlayer,
      onParry: () => {
        this.fx.burst(p.x + p.face, p.y + 1, 0x6ad0ff, 14);
        if (this.sword.special === "lifesteal") {
          p.heal(1);
          this.say("Masamune : la parade te soigne", 1.2);
        }
      },
      hitFoe: (q: Proj) => {
        if (this.boss?.contains(q.x, q.y)) {
          this.boss.damage(q.dmg, q.dmg >= 3 ? 1 : SWORD_VS_BOSS);
          return true;
        }
        return this.enemies.hitPoint(q.x, q.y, q.dmg);
      },
    });
    this.pickups.update(sd, this.t, p, this.collect);

    if (this.extra) this.tickExtra(sd);
    else this.tickLevel(sd);

    if (p.dead && (this.phase === "run" || this.phase === "arena")) {
      this.wasArena = this.phase === "arena";
      this.phase = "dying";
      this.endT = 1.4;
      audio.stop();
    }
    if (this.phase === "dying" && (this.endT -= dt) <= 0) {
      if (this.lives > 0) {
        this.phase = "retry";
        audio.play(RETRY_MUSIC); // choix : rejouer ici
      } else {
        this.phase = "done";
        audio.play(GAMEOVER_MUSIC); // vraiment fini : on recommence depuis le début
        this.o.onEnd({ type: "lose", kobans: Math.floor(this.run / 2) });
      }
    }

    this.jutsuFx.update(sd);
    this.fx.update(sd, this.t, {
      x: p.x,
      y: p.y,
      face: p.face,
      parry: p.parry,
    });
    this.input.endFrame();
    this.render(dt);
  }

  private tickLevel(dt: number) {
    const p = this.player
    const { x0 } = this.world.arena
    const last = this.stage === this.def.stages.length - 1

    if (!last && p.x > x0 + 1.5) { this.startStage(this.stage + 1); this.say('Porte secrète découverte…', 3); return }

    if (last && this.phase === 'run' && p.x > x0 + 2 && this.def.boss && !p.dead) {
      this.phase = 'arena'
      p.minX = x0 + 1
      this.boss = new Boss(this.world.scene, this.def.boss, this.world.arena, this.projs, this.fx, this.bossRig)
      audio.play(this.def.boss.music, this.musicFail)
      this.say(`BOSS : ${this.def.boss.name} — ${this.def.boss.power}`, 4)
    }

    const b = this.boss
    if (b) {
      b.update(dt, this.t, p)
      if (b.touch(p) && !p.dead) this.hurtPlayer(1, b.x)
      if (b.revivedMsg) { b.revivedMsg = false; this.say('La poupée revient à la vie !', 3) }
      const f = this.world.scene.fog as THREE.Fog
      f.far = this.world.fogFar * (1 - 0.8 * b.dark)
      if (b.dead && this.phase === 'arena') {
        this.phase = 'victory'; this.endT = 2.8; audio.stop()
        this.say('BOSS VAINCU !', 3)
        this.fx.burst(b.x, 2, 0xffe36b, 40)
      }
    }
    if (this.phase === 'victory' && (this.endT -= dt) <= 0) {
      this.phase = 'done'
      const id = this.def.id
      const unlock = SWORDS.find(s => s.unlockBoss === id && !(this.o.save.owned[s.id] > 0))
      this.o.onEnd({ type: 'win', levelId: id, kobans: 30 + id * 10 + this.run, sword: unlock?.id ?? null })
    }
  }

  private tickExtra(dt: number) {
    const x = this.ex
    const { x0, x1 } = this.world.arena
    x.time -= dt
    if ((x.wave -= dt) <= 0) {
      x.wave = this.ultra ? 3.5 : 5
      const n = 2 + Math.floor((60 - x.time) / 20)
      for (let i = 0; i < n && this.enemies.count < 14; i++) this.enemies.spawn(i % 2 ? x0 + 2 : x1 - 2, 40, true)
    }
    if ((x.gift -= dt) <= 0) {
      x.gift = 7
      const f = this.world.platforms[Math.floor(Math.random() * this.world.platforms.length)]
      this.pickups.spawn('gift', f ? f.x : (x0 + x1) / 2, (f ? f.y : 0) + 1.2, 50)
    }
    if (x.time <= 0 && this.phase === 'run') {
      this.phase = 'done'; audio.stop()
      const s = this.o.save
      const mul = this.ultra ? 2 : 1
      const kobans = Math.floor(this.score / 3) * mul + this.run
      const locked = AFROS.filter(a => !s.gifts.includes(a.id)).map(a => a.id)
      const giftRoll = this.score >= 100 && locked.length > 0 && Math.random() < (this.ultra ? 0.8 : 0.5)
      const gift = giftRoll ? locked[Math.floor(Math.random() * locked.length)] : null
      this.o.onEnd({ type: 'extra', score: this.score, kobans, gift, shard: !gift && this.score >= 150 })
    }
  }

  // ---------- Rendu ----------
  private render(dt: number) {
    const p = this.player, c = this.camera
    const fixed = this.extra || this.phase === 'arena' || this.phase === 'victory'
    const { x0, x1 } = this.world.arena
    const tx = fixed ? (x0 + x1) / 2 : p.x + p.face * 2
    c.position.x += (tx - c.position.x) * Math.min(1, 4 * dt)
    const tz = this.extra ? 25 : fixed ? 17 : 13
    c.position.z += (tz - c.position.z) * Math.min(1, 3 * dt)
    c.position.y = 3.4 + p.y * 0.3
    c.lookAt(c.position.x, 2.2 + p.y * 0.3, 0)
    if (this.shakeT > 0) { // secousse (jutsu)
      c.position.x += (Math.random() - 0.5) * this.shakeT * 0.7
      c.position.y += (Math.random() - 0.5) * this.shakeT * 0.7
      this.shakeT = Math.max(0, this.shakeT - dt * 2.4)
    }
    this.backdrop?.update(dt, this.t, c.position.x, c.position.y, 2.2 + p.y * 0.3)
    this.world.sun.position.set(p.x + 6, 12, 10)
    this.world.sun.target.position.set(p.x, 0, 0)

    const b = this.boss
    const h: HudState = {
      state: p.state, hp: p.hp, maxHp: p.maxHp, kobans: this.run, hits: this.hits,
      title: this.def.name, bossName: b ? this.def.boss!.name : '', bossHp: b ? Math.max(0, Math.ceil(b.hp)) : 0, bossMax: b ? b.maxHp : 0,
      timer: this.extra ? Math.max(0, Math.ceil(this.ex.time)) : 0, score: this.score, msg: this.msg,
      lives: this.lives, over: this.phase === 'retry' ? 'retry' : '', special: Math.max(0, Math.ceil(this.specialCd)), jutsu: this.techLabel(), tab: this.tab, els: this.tech.selected, elActive: this.activeElements(), locked: TABS.filter(t => this.tabBlocked(t.id)).map(t => t.id),
    }
    const key = JSON.stringify(h)
    if (key !== this.lastHud) { this.lastHud = key; this.o.onHud(h) }
    this.renderer.render(this.world.scene, c)
  }

  private resize = () => {
    const w = this.container.clientWidth || innerWidth
    const h = this.container.clientHeight || innerHeight
    this.renderer.setSize(w, h)
    this.camera.aspect = w / h
    this.camera.updateProjectionMatrix()
  }

  dispose() {
    this.disposed = true
    cancelAnimationFrame(this.raf)
    removeEventListener('resize', this.resize)
    this.input.detach()
    this.backdrop?.dispose()
    audio.stop()
    this.renderer.dispose()
    this.renderer.domElement.remove()
  }
}
