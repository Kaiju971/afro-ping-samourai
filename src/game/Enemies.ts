import * as THREE from 'three'
import type { Effects } from './Effects'
import type { Projectiles } from './Projectiles'
import type { HitInfo } from './config'
import type { PlayerLike } from './config'
import type { RigTemplate, RiggedActor } from './rigged'

// Soldats ashigaru ARMÉS. Chaque arme a son comportement :
//  katana   : corps à corps, coup précédé d'une levée d'arme (on peut esquiver ou parer)
//  yari     : lance, longue portée mais lente
//  kunai    : lance un kunaï de loin
//  shuriken : lance 3 shurikens en éventail
//  bow      : archer, flèche en cloche, reste à distance
export type Weapon = 'katana' | 'yari' | 'kunai' | 'shuriken' | 'bow'

interface WeaponStats { melee: boolean; reach: number; wind: number; rec: number; cool: number; speed: number; keep?: [number, number]; hat: number }
const STATS: Record<Weapon, WeaponStats> = {
  katana:   { melee: true,  reach: 2.0, wind: 0.55, rec: 0.8, cool: 0.4, speed: 3.1, hat: 0xb8342a },
  yari:     { melee: true,  reach: 3.1, wind: 0.75, rec: 1.0, cool: 0.5, speed: 2.5, hat: 0x2a5ab8 },
  kunai:    { melee: false, reach: 0,   wind: 0.5,  rec: 0.4, cool: 2.0, speed: 2.6, keep: [5.5, 9],  hat: 0x2f8a52 },
  shuriken: { melee: false, reach: 0,   wind: 0.6,  rec: 0.4, cool: 2.6, speed: 2.8, keep: [5, 8.5],  hat: 0x7a3ab8 },
  bow:      { melee: false, reach: 0,   wind: 0.85, rec: 0.4, cool: 3.0, speed: 2.2, keep: [7.5, 11], hat: 0x8a5a2a },
}

/** Arme d'un ennemi selon l'avancée dans le jeu : de plus en plus d'armes à distance. */
export function pickWeapon(levelId: number, r: number): Weapon {
  const pool: [Weapon, number][] =
    levelId <= 2 ? [['katana', 6], ['kunai', 3], ['yari', 1]]
    : levelId <= 5 ? [['katana', 4], ['kunai', 3], ['yari', 2], ['shuriken', 1]]
    : levelId <= 9 ? [['katana', 3], ['kunai', 3], ['yari', 2], ['shuriken', 2], ['bow', 2]]
    : [['katana', 3], ['kunai', 2], ['yari', 2], ['shuriken', 3], ['bow', 3]]
  const total = pool.reduce((a, [, w]) => a + w, 0)
  let k = r * total
  for (const [w, n] of pool) { if ((k -= n) < 0) return w }
  return 'katana'
}

type State = 'patrol' | 'alert' | 'windup' | 'strike' | 'recover'
interface Grunt {
  g: THREE.Group; m: THREE.MeshStandardMaterial; pivot: THREE.Group | null; rig: RiggedActor | null
  x: number; home: number; range: number; dir: number; hp: number; flash: number; vx: number; chase: boolean
  weapon: Weapon; state: State; st: number; cool: number; stun: number; slow: number; seed: number; sleep: boolean
}
export interface AreaOpts { stun?: number; slow?: number; pull?: number; knock?: number; cx?: number; sleep?: boolean }

export class Enemies {
  private list: Grunt[] = []
  onKill: (x: number) => void = () => {}
  /** Appelé quand un coup au corps à corps touche le joueur. */
  onMelee: (x: number, dmg: number) => void = () => {}
  speedMul = 1
  constructor(
    private scene: THREE.Scene, private fx: Effects, private color: number, private projs: Projectiles,
    private levelId = 1, private hpBase = 2, private rigTpl: RigTemplate | null = null,
  ) {}

  get count() { return this.list.length }
  /** Positions des ennemis (pour les effets visuels). */
  positions(): number[] { return this.list.map((e) => e.x) }

  spawn(x: number, range = 4, chase = false, weapon?: Weapon) {
    const w = weapon ?? pickWeapon(this.levelId, Math.random())
    const g = new THREE.Group()
    const col = new THREE.Color(this.color).multiplyScalar(0.7)
    const m = new THREE.MeshStandardMaterial({ color: col })
    let pivot: THREE.Group | null = null
    let rig: RiggedActor | null = null
    if (this.rigTpl) {
      rig = this.rigTpl.instantiate() // ninja rigué déposé dans public/models/enemy_ninja.glb
      g.add(rig.root)
    } else {
      const hat = new THREE.MeshStandardMaterial({ color: STATS[w].hat })
      const eye = new THREE.MeshBasicMaterial({ color: 0xff3030 })
      const body = new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.5, 1.3, 10), m); body.position.y = 0.65
      const head = new THREE.Mesh(new THREE.SphereGeometry(0.35, 12, 10), m); head.position.y = 1.5
      const cap = new THREE.Mesh(new THREE.ConeGeometry(0.7, 0.5, 10), hat); cap.position.y = 1.95
      for (const s of [-0.13, 0.13]) { const e = new THREE.Mesh(new THREE.SphereGeometry(0.06, 6, 6), eye); e.position.set(s, 1.55, 0.3); g.add(e) }
      body.castShadow = head.castShadow = true
      g.add(body, head, cap)
      pivot = buildWeapon(w)
      g.add(pivot)
    }
    this.scene.add(g)
    this.list.push({ g, m, pivot, rig, x, home: x, range, dir: Math.random() < 0.5 ? 1 : -1, hp: this.hpBase, flash: 0, vx: 0, chase,
      weapon: w, state: 'patrol', st: 0, cool: Math.random() * 1.5, stun: 0, slow: 0, seed: Math.random() * 10, sleep: false })
  }

  private damage(e: Grunt, dmg: number, kb: number) {
    if (e.sleep && dmg > 0) { e.sleep = false; e.stun = 0 } // un vrai coup réveille l'ennemi endormi (pas le jutsu lui-même)
    e.hp -= dmg; e.flash = 0.15; e.vx = kb
    this.fx.burst(e.x, 1.2, 0xffd27a, dmg > 1 ? 8 : 3)
    if (e.state === 'windup') { e.state = 'recover'; e.st = 0.5 } // un coup reçu interrompt l'attaque
    if (e.hp <= 0) {
      this.scene.remove(e.g)
      this.list.splice(this.list.indexOf(e), 1)
      this.fx.burst(e.x, 1, 0xff9a3a, 14)
      this.onKill(e.x)
    }
  }

  hit(h: HitInfo): number {
    let n = 0
    for (const e of [...this.list]) {
      const dx = (e.x - h.x) * h.face
      if (dx > -0.3 && dx < h.reach && h.y < 2) { this.damage(e, h.dmg, h.face * (h.heavy ? 9 : 5)); n++ }
    }
    return n
  }

  hitPoint(x: number, y: number, dmg: number): boolean {
    for (const e of this.list) {
      if (Math.abs(e.x - x) < 0.9 && y < 2.2) { this.damage(e, dmg, Math.sign(e.x - x) * 5); return true }
    }
    return false
  }

  /** Zone (jutsu) : dégâts + étourdissement / ralentissement / attraction éventuels. Renvoie le nombre d'ennemis touchés. */
  hitArea(x0: number, x1: number, ymax: number, dmg: number, o: AreaOpts = {}): number {
    if (ymax < 0.4) return 0
    let n = 0
    for (const e of [...this.list]) {
      if (e.x < x0 || e.x > x1) continue
      if (o.stun) e.stun = Math.max(e.stun, o.stun)
      if (o.sleep) e.sleep = true
      if (o.slow) e.slow = Math.max(e.slow, o.slow)
      if (o.pull && o.cx !== undefined) e.vx += Math.sign(o.cx - e.x) * o.pull
      this.damage(e, dmg, o.knock && o.cx !== undefined ? Math.sign(e.x - o.cx) * o.knock : e.vx)
      n++
    }
    return n
  }

  update(dt: number, t: number, p: PlayerLike) {
    for (const e of this.list) {
      e.flash -= dt; e.stun -= dt; e.slow -= dt; e.cool -= dt
      e.vx *= Math.pow(0.01, dt)
      const S = STATS[e.weapon]
      const dx = p.x - e.x, adx = Math.abs(dx)
      const spd = this.speedMul * (e.slow > 0 ? 0.3 : 1)
      let moving = false

      if (e.stun > 0) { // étourdi : ne fait rien
        e.x += e.vx * dt
      } else {
        switch (e.state) {
          case 'patrol':
            if (e.chase && adx < 14) e.dir = Math.sign(dx) || 1
            else if (Math.abs(e.x - e.home) > e.range) e.dir = -Math.sign(e.x - e.home)
            e.x += (e.dir * (e.chase ? 2.6 : 1.8) * spd + e.vx) * dt
            moving = true
            if (adx < 11 && p.y < 3) e.state = 'alert'
            break
          case 'alert': {
            e.dir = Math.sign(dx) || e.dir
            let v = 0
            if (S.melee) { if (adx > S.reach * 0.85) v = e.dir }
            else if (S.keep) { if (adx < S.keep[0]) v = -e.dir; else if (adx > S.keep[1]) v = e.dir }
            e.x += (v * S.speed * spd + e.vx) * dt
            moving = v !== 0
            const inRange = S.melee ? adx <= S.reach * 0.95 : adx >= (S.keep?.[0] ?? 0) - 0.5 && adx <= (S.keep?.[1] ?? 99) + 3
            if (inRange && e.cool <= 0) {
              e.state = 'windup'; e.st = S.wind
              if (e.rig) e.rig.play('attack', { once: true, speed: e.rig.duration('attack') / (S.wind + 0.25) })
            }
            if (adx > 17) e.state = 'patrol'
            break
          }
          case 'windup':
            e.st -= dt; e.dir = Math.sign(dx) || e.dir // il vise : le joueur voit l'attaque venir
            if (e.st <= 0) {
              this.strike(e, p, S)
              e.state = S.melee ? 'strike' : 'recover'; e.st = S.melee ? 0.2 : S.rec
            }
            break
          case 'strike': e.st -= dt; if (e.st <= 0) { e.state = 'recover'; e.st = S.rec } break
          case 'recover': e.st -= dt; if (e.st <= 0) { e.state = 'alert'; e.cool = S.cool } break
        }
      }

      // ----- affichage -----
      const bob = moving ? Math.abs(Math.sin(t * 8 + e.seed)) * 0.08 : 0
      e.g.position.set(e.x, bob, 0)
      e.g.rotation.y = e.dir * Math.PI / 2
      const warn = e.state === 'windup'
      e.m.emissive.setHex(e.flash > 0 ? 0x888888 : e.sleep ? 0x142a66 : e.stun > 0.6 ? 0x3a1a66 : warn && Math.floor(t * 16) % 2 === 0 ? 0xaa1a10 : 0)
      if (e.pivot) poseWeapon(e.pivot, e.weapon, e.state, e.st, S)
      if (e.rig) {
        if (e.stun > 0) e.rig.play('hurt', { once: true })
        else if (e.state === 'patrol' || (e.state === 'alert' && moving)) e.rig.play('run', { speed: Math.max(0.6, spd) })
        else if (e.state === 'alert' || e.state === 'recover') e.rig.play('idle')
        e.rig.update(dt)
      }
    }
  }

  private strike(e: Grunt, p: PlayerLike, S: WeaponStats) {
    if (S.melee) {
      const dx = (p.x - e.x) * e.dir
      if (dx > -0.5 && dx < S.reach + 0.4 && p.y < 1.9) this.onMelee(e.x, 1)
      return
    }
    const y = 1.3
    const aim = Math.sign(p.x - e.x) || e.dir
    const x0 = e.x + aim * 0.7
    if (e.weapon === 'kunai') {
      this.projs.spawn({ shape: 'kunai', color: 0xdfe6f2, x: x0, y, vx: aim * 13, vy: 0.4, life: 1.6, r: 0.3, dmg: 1 })
    } else if (e.weapon === 'shuriken') {
      for (const a of [-0.22, 0, 0.22]) // éventail de trois étoiles
        this.projs.spawn({ shape: 'disc', color: 0xc9b8ff, x: x0, y, vx: aim * 10.5 * Math.cos(a), vy: 10.5 * Math.sin(a) + 0.6, life: 1.8, r: 0.3, dmg: 1, spin: 18, scale: 0.55 })
    } else { // flèche en cloche
      const d = Math.min(Math.abs(p.x - e.x), 14)
      this.projs.spawn({ shape: 'bullet', color: 0xe8d6a0, x: x0, y: 1.6, vx: aim * (6 + d * 0.55), vy: 5.5, grav: 8, life: 2.6, r: 0.3, dmg: 1 })
    }
  }
}

// ---------- armes (formes simples) ----------
function buildWeapon(w: Weapon): THREE.Group {
  const pivot = new THREE.Group()
  pivot.position.set(0.42, 1.15, 0.12)
  const steel = new THREE.MeshStandardMaterial({ color: 0xdfe6f2, metalness: 0.4, roughness: 0.35, emissive: 0x303844 })
  const wood = new THREE.MeshStandardMaterial({ color: 0x5a3a22 })
  const add = (geo: THREE.BufferGeometry, mat: THREE.Material, x: number, y: number, z: number) => {
    const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = true; pivot.add(m); return m
  }
  if (w === 'katana') {
    add(new THREE.BoxGeometry(0.06, 1.2, 0.025), steel, 0, 0.78, 0)
    add(new THREE.BoxGeometry(0.22, 0.04, 0.22), wood, 0, 0.14, 0)
    add(new THREE.BoxGeometry(0.06, 0.34, 0.06), wood, 0, -0.06, 0)
  } else if (w === 'yari') {
    add(new THREE.BoxGeometry(0.05, 2.5, 0.05), wood, 0, 0.5, 0)
    add(new THREE.ConeGeometry(0.1, 0.5, 5), steel, 0, 1.95, 0)
  } else if (w === 'bow') {
    const arc = add(new THREE.TorusGeometry(0.6, 0.035, 6, 14, Math.PI), wood, 0, 0.25, 0.25)
    arc.rotation.set(0, Math.PI / 2, Math.PI / 2)
    add(new THREE.BoxGeometry(0.012, 1.2, 0.012), steel, 0, 0.25, 0.25)
  } else { // kunai / shuriken : petite lame en main
    add(new THREE.ConeGeometry(0.07, 0.4, 4), steel, 0, 0.3, 0.1)
  }
  return pivot
}

/** Pose du bras selon la phase d'attaque : repos -> levée (on voit le coup venir) -> coup. */
function poseWeapon(pv: THREE.Group, w: Weapon, st: State, left: number, S: WeaponStats) {
  const lerp = (a: number, b: number, k: number) => a + (b - a) * Math.max(0, Math.min(1, k))
  let rx: number, z = 0.12
  if (w === 'katana') {
    rx = st === 'windup' ? lerp(0.35, -2.2, 1 - left / S.wind) : st === 'strike' ? 1.7 : st === 'recover' ? lerp(1.7, 0.35, 1 - left / S.rec) : 0.35
  } else if (w === 'yari') {
    rx = 1.45
    z = st === 'windup' ? lerp(0.12, -0.5, 1 - left / S.wind) : st === 'strike' ? 1.1 : 0.12 // recul puis coup d'estoc
  } else if (w === 'bow') {
    rx = 0
  } else {
    rx = st === 'windup' ? lerp(0, -2.1, 1 - left / S.wind) : st === 'recover' ? lerp(0.6, 0, 1 - left / S.rec) : 0
  }
  pv.rotation.x = rx
  pv.position.z = z
}
