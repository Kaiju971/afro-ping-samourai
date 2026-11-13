// import * as THREE from 'three'
// import type { BossDef, BossKind } from './levels'
// import type { HitInfo, PlayerLike } from './config'
// import type { Projectiles } from './Projectiles'
// import type { Effects } from './Effects'

// // Chaque boss = une liste d'attaques qui tournent en boucle (et accélèrent avec sa phase).
// type Atk = 'shot' | 'ring' | 'wave' | 'lob' | 'rain' | 'charge' | 'shock' | 'sleep' | 'draw' | 'bats' | 'dark' | 'vanish'

// const PATTERNS: Record<BossKind, Atk[]> = {
//   phantom: ['vanish', 'shot', 'vanish', 'ring'],        // disparition + projectiles
//   dj: ['lob', 'shock', 'lob', 'ring'],                  // lanceur de platines + overboard (onde de basse)
//   flute: ['wave', 'wave', 'rain', 'shot'],              // notes de musique
//   papagun: ['dark', 'charge', 'charge', 'shock'],       // horreur
//   acid: ['rain', 'rain', 'shot', 'rain'],               // pluie acide
//   doll: ['shot', 'vanish', 'charge', 'shot'],           // + revient à la vie une fois
//   liar: ['sleep', 'shot', 'sleep', 'lob'],              // dort et ment (leurres)
//   temple: ['shock', 'ring', 'rain', 'shock'],
//   jericho: ['shock', 'shock', 'ring', 'rain'],          // les murs tombent
//   western: ['draw', 'draw', 'charge', 'draw'],          // duel
//   human: ['charge', 'shot', 'shock', 'shot'],
//   badboy: ['ring', 'charge', 'ring', 'lob'],            // beats
//   halloween: ['bats', 'rain', 'shot', 'lob'],
// }
// const DUR: Record<Atk, number> = {
//   shot: 1, ring: 1.5, wave: 2.2, lob: 1.7, rain: 2.4, charge: 2, shock: 1.5,
//   sleep: 3.6, draw: 1.6, bats: 1.4, dark: 2.6, vanish: 2.2,
// }
// const SIZE: Partial<Record<BossKind, number>> = { papagun: 1.5, doll: 0.8, temple: 1.3 }

// interface Act { name: Atk; t: number; dur: number; f: number; f2: number }

// function buildBoss(kind: BossKind, color: number) {
//   const g = new THREE.Group()
//   const mats: THREE.MeshStandardMaterial[] = []
//   const M = (c = color, o?: Partial<THREE.MeshStandardMaterialParameters>) => {
//     const m = new THREE.MeshStandardMaterial({ color: c, roughness: 0.7, ...o }); mats.push(m); return m
//   }
//   const add = (geo: THREE.BufferGeometry, x: number, y: number, z: number, m?: THREE.Material) => {
//     const o = new THREE.Mesh(geo, m ?? M()); o.position.set(x, y, z); o.castShadow = true; g.add(o); return o
//   }
//   const cyl = (a: number, b: number, h: number, s = 12) => new THREE.CylinderGeometry(a, b, h, s)
//   const sph = (r: number) => new THREE.SphereGeometry(r, 16, 12)
//   const light = new THREE.Color(color).offsetHSL(0, 0, 0.3).getHex()

//   // corps + tête
//   if (kind === 'doll') { add(cyl(0.5, 0.7, 1.3), 0, 0.65, 0); add(sph(0.85), 0, 2, 0, M(0xf2d8c8)) }
//   else if (kind === 'halloween') add(sph(1), 0, 1.2, 0).scale.set(1.4, 1.1, 1.3)
//   else if (kind === 'phantom') { add(new THREE.ConeGeometry(1.1, 2.4, 12), 0, 1.2, 0, M(color, { transparent: true, opacity: 0.8 })); add(sph(0.7), 0, 2.5, 0) }
//   else { add(cyl(0.9, 1.1, 2.2), 0, 1.1, 0); add(sph(0.75), 0, 2.7, 0) }

//   // yeux
//   const eyeM = new THREE.MeshBasicMaterial({ color: kind === 'papagun' || kind === 'halloween' ? 0xff2a2a : 0xffffff })
//   const eyes: THREE.Mesh[] = []
//   const ey = kind === 'halloween' ? 1.4 : kind === 'doll' ? 2.1 : kind === 'phantom' ? 2.55 : 2.75
//   for (const s of [-0.28, 0.28]) { const e = new THREE.Mesh(sph(0.12), eyeM); e.position.set(s, ey, kind === 'halloween' ? 1.2 : 0.7); g.add(e); eyes.push(e) }

//   // accessoires propres à chaque boss
//   switch (kind) {
//     case 'dj': add(new THREE.TorusGeometry(0.8, 0.12, 8, 20), 0, 2.8, 0, M(0x222222)).rotation.y = Math.PI / 2; add(new THREE.BoxGeometry(1.6, 0.3, 1), 0, 1.3, 1.1, M(0x111111)); add(cyl(0.45, 0.45, 0.06), 0, 1.5, 1.1, M(light)); break
//     case 'flute': add(cyl(0.07, 0.07, 2.4, 8), 0.5, 2.2, 0.9, M(0xffe9a0)).rotation.z = Math.PI / 2; break
//     case 'papagun': add(new THREE.BoxGeometry(0.9, 0.35, 0.2), 0, 2.4, 0.72, M(0x200000)); break
//     case 'acid': for (let i = 0; i < 4; i++) add(new THREE.ConeGeometry(0.15, 0.6, 6), -0.6 + i * 0.4, 0.2, 0.9, M(0x9dff4a, { emissive: 0x2a5a00 })).rotation.x = Math.PI; break
//     case 'liar': add(cyl(0.04, 0.04, 0.8, 6), 0, 3.4, 0); add(sph(0.14), 0, 3.85, 0, M(0xff4040, { emissive: 0xaa0000 })); break
//     case 'temple': add(new THREE.TorusGeometry(0.95, 0.08, 6, 24), 0, 3.5, -0.3, M(0xffe36b, { emissive: 0x886600 })); break
//     case 'jericho': add(new THREE.ConeGeometry(0.6, 1.8, 10), 0.9, 1.8, 0.8, M(0xffd24a)).rotation.z = -Math.PI / 2.4; break
//     case 'western': add(cyl(0.9, 0.9, 0.08, 16), 0, 3.3, 0, M(0x4a2a14)); add(cyl(0.45, 0.5, 0.45, 12), 0, 3.5, 0, M(0x4a2a14)); break
//     case 'badboy': add(new THREE.BoxGeometry(0.9, 0.2, 0.12), 0, 2.78, 0.72, M(0x111111)); add(new THREE.TorusGeometry(0.7, 0.07, 6, 20), 0, 2, 0.4, M(0xffd24a)).rotation.x = 1.5; break
//     case 'halloween': add(cyl(0.12, 0.18, 0.6, 6), 0, 2.4, 0, M(0x2f5d2a)); break
//     default: break
//   }
//   return { g, mats, eyes }
// }

// export class Boss {
//   readonly group = new THREE.Group()
//   x: number
//   y = 0
//   hp: number
//   readonly maxHp: number
//   dark = 0 // 0..1 : le jeu assombrit l'écran (boss d'horreur)
//   revivedMsg = false
//   private vy = 0
//   private dir = -1
//   private act: Act | null = null
//   private cd = 1.8
//   private idx = 0
//   private flash = 0
//   private revived = false
//   private vanished = false
//   private sleeping = false
//   private dmgMult = 1
//   private landed = false
//   private chargeV = 0
//   private telegraph = false
//   private scl = 1
//   private squash = 1
//   private readonly size: number
//   private readonly pc: number
//   private mats: THREE.MeshStandardMaterial[]
//   private eyes: THREE.Mesh[]
//   private marks: THREE.Mesh[] = []
//   private aim: THREE.Mesh

//   constructor(
//     private scene: THREE.Scene, readonly def: BossDef,
//     private arena: { x0: number; x1: number }, private projs: Projectiles, private fx: Effects,
//   ) {
//     const b = buildBoss(def.kind, def.color)
//     this.mats = b.mats; this.eyes = b.eyes
//     this.group.add(b.g)
//     this.size = SIZE[def.kind] ?? 1.1
//     this.pc = new THREE.Color(def.color).offsetHSL(0, 0, 0.25).getHex()
//     this.hp = this.maxHp = def.hp
//     this.x = arena.x1 - 4
//     this.aim = new THREE.Mesh(new THREE.BoxGeometry(30, 0.06, 0.06), new THREE.MeshBasicMaterial({ color: 0xff2a2a }))
//     this.aim.visible = false
//     scene.add(this.group, this.aim)
//   }

//   get dead() { return this.hp <= 0 }
//   contains(x: number, y: number) { return !this.vanished && Math.abs(x - this.x) < 1.3 * this.size && y < 3.2 * this.size + this.y }
//   touch(p: PlayerLike) { return !this.dead && !this.vanished && Math.abs(p.x - this.x) < 1.1 * this.size && p.y < 2.2 * this.size + this.y }

//   hit(h: HitInfo): boolean {
//     const dx = (this.x - h.x) * h.face
//     if (dx > -0.3 && dx < h.reach + 0.8 && h.y < 3) return this.damage(h.dmg)
//     return false
//   }

//   damage(n: number): boolean {
//     if (this.vanished || this.dead) return false
//     this.hp -= n * this.dmgMult
//     this.flash = 0.12
//     this.fx.burst(this.x, 1.8 * this.size, this.pc, 10)
//     if (this.hp <= 0 && this.def.kind === 'doll' && !this.revived) {
//       this.revived = true; this.revivedMsg = true
//       this.hp = this.maxHp * 0.4
//       this.fx.burst(this.x, 2, 0xff4040, 30)
//     }
//     return true
//   }

//   update(dt: number, t: number, p: PlayerLike) {
//     if (this.dead) {
//       this.group.rotation.z = Math.min(1.5, this.group.rotation.z + dt * 2)
//       this.dark = 0; this.aim.visible = false
//       return
//     }
//     this.flash -= dt
//     this.telegraph = false; this.scl = 1; this.squash = 1
//     const ratio = this.hp / this.maxHp
//     const phase = ratio < 0.33 ? 3 : ratio < 0.66 ? 2 : 1

//     if (!this.act || this.act.name !== 'charge' || this.act.t < 0.6) this.dir = p.x < this.x ? -1 : 1
//     if (!this.act) {
//       this.cd -= dt * (1 + (phase - 1) * 0.35)
//       if (this.cd <= 0) {
//         const list = PATTERNS[this.def.kind]
//         const name = list[this.idx++ % list.length]
//         this.act = { name, t: 0, dur: DUR[name], f: 0, f2: 0 }
//       }
//     } else {
//       this.run(dt, p, phase)
//       if (this.act && this.act.t >= this.act.dur) this.endAct(phase)
//     }

//     if (this.y > 0 || this.vy > 0) {
//       this.vy -= 28 * dt; this.y += this.vy * dt
//       if (this.y <= 0) { this.y = 0; this.vy = 0; this.landed = true }
//     }

//     const bob = Math.sin(t * 2) * 0.08
//     this.group.position.set(this.x, this.y + bob, 0)
//     this.group.rotation.set(0, this.dir * Math.PI / 2, 0)
//     const s = this.size * this.scl
//     this.group.scale.set(s, s * this.squash, s)
//     this.group.visible = !(this.vanished && this.scl <= 0.02)
//     for (const m of this.mats) m.emissive.setHex(this.flash > 0 ? 0x666666 : this.telegraph && Math.floor(t * 14) % 2 === 0 ? 0x772211 : 0)
//     for (const e of this.eyes) e.scale.set(1, this.sleeping ? 0.1 : 1 + this.dark * 1.2, 1)
//   }

//   private endAct(phase: number) {
//     this.act = null
//     this.cd = Math.max(0.5, 1.6 - phase * 0.3)
//     this.vanished = false; this.sleeping = false; this.dmgMult = 1; this.dark = 0
//     this.aim.visible = false
//     for (const m of this.marks) { this.scene.remove(m); m.geometry.dispose() }
//     this.marks = []
//   }

//   private ang(p: PlayerLike) { return Math.atan2(p.y + 1 - (this.y + 1.6), p.x - this.x) }

//   private fan(p: PlayerLike, n: number, spread: number) {
//     const base = this.ang(p)
//     for (let i = 0; i < n; i++) {
//       const a = base + (i - (n - 1) / 2) * spread
//       const fake = this.def.kind === 'liar' && i % 2 === 1 // le menteur mélange vrais et faux tirs
//       this.projs.spawn({ shape: 'sphere', color: fake ? this.pc : 0xff5050, x: this.x, y: this.y + 1.6,
//         vx: Math.cos(a) * 8, vy: Math.sin(a) * 8, life: 4, fake })
//     }
//   }

//   private radial(n: number, off = 0) {
//     for (let k = 0; k < n; k++) {
//       const a = (k / n) * Math.PI * 2 + off
//       this.projs.spawn({ shape: 'sphere', color: this.pc, x: this.x, y: this.y + 1.6, vx: Math.cos(a) * 5.5, vy: Math.sin(a) * 5.5, life: 3.5 })
//     }
//   }

//   private run(dt: number, p: PlayerLike, phase: number) {
//     const a = this.act!
//     a.t += dt
//     const { x0, x1 } = this.arena
//     switch (a.name) {
//       case 'shot':
//         this.telegraph = a.t < 0.5
//         if (!a.f && a.t >= 0.5) { a.f = 1; this.fan(p, phase + 1, 0.25) }
//         break
//       case 'ring':
//         this.telegraph = a.t < 0.4
//         if (!a.f && a.t >= 0.4) { a.f = 1; this.radial(6 + phase * 2) }
//         if (!a.f2 && a.t >= 0.9) { a.f2 = 1; this.radial(6 + phase * 2, 0.3) }
//         break
//       case 'wave':
//         if (a.t < 1.6 && a.t >= a.f * 0.3) {
//           a.f++
//           this.projs.spawn({ shape: 'note', color: this.pc, x: this.x, y: 1.8, vx: this.dir * (5 + phase), wobble: 1.1, baseY: 1.8 + Math.random(), life: 5, r: 0.4 })
//         }
//         break
//       case 'lob': {
//         const toss = () => this.projs.spawn({ shape: 'disc', color: this.pc, x: this.x, y: 2, vx: this.dir * (4 + Math.random() * 4),
//           vy: 9 + Math.random() * 3, grav: 20, bounce: 0.85, life: 4.5, r: 0.5, spin: 12 })
//         if (!a.f && a.t >= 0.4) { a.f = 1; toss() }
//         if (!a.f2 && phase >= 2 && a.t >= 0.9) { a.f2 = 1; toss() }
//         break
//       }
//       case 'rain':
//         if (!a.f) {
//           a.f = 1
//           const n = 3 + phase
//           for (let i = 0; i < n; i++) {
//             const mx = Math.min(x1 - 1, Math.max(x0 + 1, i === 0 ? p.x : p.x + (Math.random() - 0.5) * 12))
//             const mk = new THREE.Mesh(new THREE.CircleGeometry(0.7, 16), new THREE.MeshBasicMaterial({ color: 0xff4040, transparent: true, opacity: 0.6 }))
//             mk.rotation.x = -Math.PI / 2; mk.position.set(mx, 0.05, 0.5)
//             this.scene.add(mk); this.marks.push(mk)
//           }
//         }
//         if (!a.f2 && a.t >= 1) {
//           a.f2 = 1
//           for (const mk of this.marks) {
//             this.projs.spawn({ shape: this.def.kind === 'flute' ? 'note' : 'drop', color: this.pc, x: mk.position.x, y: 10, vy: -13, life: 3, r: 0.45 })
//             this.scene.remove(mk); mk.geometry.dispose()
//           }
//           this.marks = []
//         }
//         break
//       case 'charge':
//         if (a.t < 0.6) { this.telegraph = true; this.scl = 1 + Math.sin(a.t * 60) * 0.03 }
//         else {
//           if (!a.f) { a.f = 1; this.chargeV = this.dir * 13 }
//           this.x += this.chargeV * dt
//           if (this.x < x0 + 1.5 || this.x > x1 - 1.5) { this.x = Math.min(x1 - 1.5, Math.max(x0 + 1.5, this.x)); this.chargeV = 0 }
//         }
//         break
//       case 'shock':
//         if (a.t < 0.5) { this.squash = 0.8; this.telegraph = true }
//         if (!a.f && a.t >= 0.5) { a.f = 1; this.vy = 10; this.landed = false }
//         if (a.f === 1 && this.landed) {
//           a.f = 2
//           for (const d of [-1, 1]) this.projs.spawn({ shape: 'blade', color: this.pc, x: this.x, y: 0.5, vx: d * 7, life: 3, r: 0.5, scale: 1.1 })
//           this.fx.burst(this.x, 0.2, this.pc, 14)
//         }
//         break
//       case 'sleep':
//         // Il "dort" : plus vulnérable (x2) mais lance des leurres qui ne font aucun dégât
//         if (a.t > 0.3) { this.sleeping = true; this.dmgMult = 2 }
//         if (a.t >= 0.4 + a.f * 0.8 && a.t < 3) {
//           a.f++
//           this.projs.spawn({ shape: 'sphere', color: 0xff6666, x: this.x, y: 1.6, vx: this.dir * 6, life: 3, fake: true })
//         }
//         break
//       case 'draw':
//         if (a.t < 0.9) { this.aim.visible = true; this.aim.position.set(this.x + this.dir * 15, p.y + 1, 0.2) }
//         if (!a.f && a.t >= 0.9) {
//           a.f = 1; this.aim.visible = false
//           this.projs.spawn({ shape: 'bullet', color: 0xffe066, x: this.x, y: this.aim.position.y, vx: this.dir * 24, life: 2, r: 0.3 })
//         }
//         break
//       case 'bats':
//         if (!a.f && a.t >= 0.2) {
//           a.f = 1
//           for (let i = 0; i < 6; i++) this.projs.spawn({ shape: 'note', color: 0x2a2030, x: this.x, y: 2, vx: this.dir * (3 + Math.random() * 3),
//             wobble: 1.4 + Math.random(), baseY: 1 + Math.random() * 3, life: 7, r: 0.4 })
//         }
//         break
//       case 'dark':
//         this.dark = a.t < 0.5 ? a.t / 0.5 : a.t < 2.1 ? 1 : Math.max(0, (2.6 - a.t) / 0.5)
//         break
//       case 'vanish':
//         if (a.t < 0.5) { this.scl = Math.max(0.01, 1 - a.t / 0.5); if (a.t > 0.3) this.vanished = true }
//         else if (a.t < 1.0) { this.vanished = true; this.scl = 0.01 }
//         if (!a.f && a.t >= 0.5) {
//           a.f = 1
//           const mid = (x0 + x1) / 2
//           this.x = Math.min(x1 - 1.5, Math.max(x0 + 1.5, p.x + (p.x < mid ? 6 : -6)))
//         }
//         if (!a.f2 && a.t >= 1.0) { a.f2 = 1; this.vanished = false; this.fan(p, phase + 2, 0.4) }
//         break
//     }
//   }
// }


import * as THREE from "three";
import type { BossDef, BossKind } from "./levels";
import type { HitInfo, PlayerLike } from "./config";
import type { Projectiles } from "./Projectiles";
import type { Effects } from "./Effects";

// Chaque boss = une liste d'attaques qui tournent en boucle (et accélèrent avec sa phase).
type Atk =
  | "shot"
  | "ring"
  | "wave"
  | "lob"
  | "rain"
  | "charge"
  | "shock"
  | "sleep"
  | "draw"
  | "bats"
  | "dark"
  | "vanish";

const PATTERNS: Record<BossKind, Atk[]> = {
  phantom: ["vanish", "shot", "vanish", "ring"], // disparition + projectiles
  dj: ["lob", "shock", "lob", "ring"], // lanceur de platines + overboard (onde de basse)
  flute: ["wave", "wave", "rain", "shot"], // notes de musique
  papagun: ["dark", "charge", "charge", "shock"], // horreur
  acid: ["rain", "rain", "shot", "rain"], // pluie acide
  doll: ["shot", "vanish", "charge", "shot"], // + revient à la vie une fois
  liar: ["sleep", "shot", "sleep", "lob"], // dort et ment (leurres)
  temple: ["shock", "ring", "rain", "shock"],
  jericho: ["shock", "shock", "ring", "rain"], // les murs tombent
  western: ["draw", "draw", "charge", "draw"], // duel
  human: ["charge", "shot", "shock", "shot"],
  badboy: ["ring", "charge", "ring", "lob"], // beats
  halloween: ["bats", "rain", "shot", "lob"],
};
const DUR: Record<Atk, number> = {
  shot: 1,
  ring: 1.5,
  wave: 2.2,
  lob: 1.7,
  rain: 2.4,
  charge: 2,
  shock: 1.5,
  sleep: 3.6,
  draw: 1.6,
  bats: 1.4,
  dark: 2.6,
  vanish: 2.2,
};
const SIZE: Partial<Record<BossKind, number>> = {
  papagun: 1.5,
  doll: 0.8,
  temple: 1.3,
};

interface Act {
  name: Atk;
  t: number;
  dur: number;
  f: number;
  f2: number;
}

function buildBoss(kind: BossKind, color: number) {
  const g = new THREE.Group();
  const mats: THREE.MeshStandardMaterial[] = [];
  const M = (c = color, o?: Partial<THREE.MeshStandardMaterialParameters>) => {
    const m = new THREE.MeshStandardMaterial({
      color: c,
      roughness: 0.7,
      ...o,
    });
    mats.push(m);
    return m;
  };
  const add = (
    geo: THREE.BufferGeometry,
    x: number,
    y: number,
    z: number,
    m?: THREE.Material,
  ) => {
    const o = new THREE.Mesh(geo, m ?? M());
    o.position.set(x, y, z);
    o.castShadow = true;
    g.add(o);
    return o;
  };
  const cyl = (a: number, b: number, h: number, s = 12) =>
    new THREE.CylinderGeometry(a, b, h, s);
  const sph = (r: number) => new THREE.SphereGeometry(r, 16, 12);
  const light = new THREE.Color(color).offsetHSL(0, 0, 0.3).getHex();

  // corps + tête
  if (kind === "doll") {
    add(cyl(0.5, 0.7, 1.3), 0, 0.65, 0);
    add(sph(0.85), 0, 2, 0, M(0xf2d8c8));
  } else if (kind === "halloween")
    add(sph(1), 0, 1.2, 0).scale.set(1.4, 1.1, 1.3);
  else if (kind === "phantom") {
    add(
      new THREE.ConeGeometry(1.1, 2.4, 12),
      0,
      1.2,
      0,
      M(color, { transparent: true, opacity: 0.8 }),
    );
    add(sph(0.7), 0, 2.5, 0);
  } else {
    add(cyl(0.9, 1.1, 2.2), 0, 1.1, 0);
    add(sph(0.75), 0, 2.7, 0);
  }

  // yeux
  const eyeM = new THREE.MeshBasicMaterial({
    color: kind === "papagun" || kind === "halloween" ? 0xff2a2a : 0xffffff,
  });
  const eyes: THREE.Mesh[] = [];
  const ey =
    kind === "halloween"
      ? 1.4
      : kind === "doll"
        ? 2.1
        : kind === "phantom"
          ? 2.55
          : 2.75;
  for (const s of [-0.28, 0.28]) {
    const e = new THREE.Mesh(sph(0.12), eyeM);
    e.position.set(s, ey, kind === "halloween" ? 1.2 : 0.7);
    g.add(e);
    eyes.push(e);
  }

  // accessoires propres à chaque boss
  switch (kind) {
    case "dj":
      add(
        new THREE.TorusGeometry(0.8, 0.12, 8, 20),
        0,
        2.8,
        0,
        M(0x222222),
      ).rotation.y = Math.PI / 2;
      add(new THREE.BoxGeometry(1.6, 0.3, 1), 0, 1.3, 1.1, M(0x111111));
      add(cyl(0.45, 0.45, 0.06), 0, 1.5, 1.1, M(light));
      break;
    case "flute":
      add(cyl(0.07, 0.07, 2.4, 8), 0.5, 2.2, 0.9, M(0xffe9a0)).rotation.z =
        Math.PI / 2;
      break;
    case "papagun":
      add(new THREE.BoxGeometry(0.9, 0.35, 0.2), 0, 2.4, 0.72, M(0x200000));
      break;
    case "acid":
      for (let i = 0; i < 4; i++)
        add(
          new THREE.ConeGeometry(0.15, 0.6, 6),
          -0.6 + i * 0.4,
          0.2,
          0.9,
          M(0x9dff4a, { emissive: 0x2a5a00 }),
        ).rotation.x = Math.PI;
      break;
    case "liar":
      add(cyl(0.04, 0.04, 0.8, 6), 0, 3.4, 0);
      add(sph(0.14), 0, 3.85, 0, M(0xff4040, { emissive: 0xaa0000 }));
      break;
    case "temple":
      add(
        new THREE.TorusGeometry(0.95, 0.08, 6, 24),
        0,
        3.5,
        -0.3,
        M(0xffe36b, { emissive: 0x886600 }),
      );
      break;
    case "jericho":
      add(
        new THREE.ConeGeometry(0.6, 1.8, 10),
        0.9,
        1.8,
        0.8,
        M(0xffd24a),
      ).rotation.z = -Math.PI / 2.4;
      break;
    case "western":
      add(cyl(0.9, 0.9, 0.08, 16), 0, 3.3, 0, M(0x4a2a14));
      add(cyl(0.45, 0.5, 0.45, 12), 0, 3.5, 0, M(0x4a2a14));
      break;
    case "badboy":
      add(new THREE.BoxGeometry(0.9, 0.2, 0.12), 0, 2.78, 0.72, M(0x111111));
      add(
        new THREE.TorusGeometry(0.7, 0.07, 6, 20),
        0,
        2,
        0.4,
        M(0xffd24a),
      ).rotation.x = 1.5;
      break;
    case "halloween":
      add(cyl(0.12, 0.18, 0.6, 6), 0, 2.4, 0, M(0x2f5d2a));
      break;
    default:
      break;
  }
  return { g, mats, eyes };
}

export class Boss {
  readonly group = new THREE.Group();
  x: number;
  y = 0;
  hp: number;
  readonly maxHp: number;
  dark = 0; // 0..1 : le jeu assombrit l'écran (boss d'horreur)
  revivedMsg = false;
  private vy = 0;
  private dir = -1;
  private act: Act | null = null;
  private cd = 1.8;
  private idx = 0;
  private flash = 0;
  private revived = false;
  private vanished = false;
  private sleeping = false;
  private dmgMult = 1;
  private landed = false;
  private chargeV = 0;
  private telegraph = false;
  private scl = 1;
  private squash = 1;
  private readonly size: number;
  private readonly pc: number;
  private mats: THREE.MeshStandardMaterial[];
  private eyes: THREE.Mesh[];
  private marks: THREE.Mesh[] = [];
  private aim: THREE.Mesh;

  constructor(
    private scene: THREE.Scene,
    readonly def: BossDef,
    private arena: { x0: number; x1: number },
    private projs: Projectiles,
    private fx: Effects,
  ) {
    const b = buildBoss(def.kind, def.color);
    this.mats = b.mats;
    this.eyes = b.eyes;
    this.group.add(b.g);
    this.size = SIZE[def.kind] ?? 1.1;
    this.pc = new THREE.Color(def.color).offsetHSL(0, 0, 0.25).getHex();
    this.hp = this.maxHp = def.hp;
    this.x = arena.x1 - 4;
    this.aim = new THREE.Mesh(
      new THREE.BoxGeometry(30, 0.06, 0.06),
      new THREE.MeshBasicMaterial({ color: 0xff2a2a }),
    );
    this.aim.visible = false;
    scene.add(this.group, this.aim);
  }

  get dead() {
    return this.hp <= 0;
  }
  contains(x: number, y: number) {
    return (
      !this.vanished &&
      Math.abs(x - this.x) < 1.3 * this.size &&
      y < 3.2 * this.size + this.y
    );
  }
  touch(p: PlayerLike) {
    return (
      !this.dead &&
      !this.vanished &&
      Math.abs(p.x - this.x) < 1.1 * this.size &&
      p.y < 2.2 * this.size + this.y
    );
  }

  hit(h: HitInfo): boolean {
    const dx = (this.x - h.x) * h.face;
    if (dx > -0.3 && dx < h.reach + 0.8 && h.y < 3) return this.damage(h.dmg);
    return false;
  }

  damage(n: number): boolean {
    if (this.vanished || this.dead) return false;
    this.hp -= n * this.dmgMult;
    this.flash = 0.12;
    this.fx.burst(this.x, 1.8 * this.size, this.pc, 10);
    if (this.hp <= 0 && this.def.kind === "doll" && !this.revived) {
      this.revived = true;
      this.revivedMsg = true;
      this.hp = this.maxHp * 0.4;
      this.fx.burst(this.x, 2, 0xff4040, 30);
    }
    return true;
  }

  update(dt: number, t: number, p: PlayerLike) {
    if (this.dead) {
      this.group.rotation.z = Math.min(1.5, this.group.rotation.z + dt * 2);
      this.dark = 0;
      this.aim.visible = false;
      return;
    }
    this.flash -= dt;
    this.telegraph = false;
    this.scl = 1;
    this.squash = 1;
    const ratio = this.hp / this.maxHp;
    const phase = ratio < 0.33 ? 3 : ratio < 0.66 ? 2 : 1;

    if (!this.act || this.act.name !== "charge" || this.act.t < 0.6)
      this.dir = p.x < this.x ? -1 : 1;
    if (!this.act) {
      this.cd -= dt * (1 + (phase - 1) * 0.35);
      if (this.cd <= 0) {
        const list = PATTERNS[this.def.kind];
        const name = list[this.idx++ % list.length];
        this.act = { name, t: 0, dur: DUR[name], f: 0, f2: 0 };
      }
    } else {
      this.run(dt, p, phase);
      if (this.act && this.act.t >= this.act.dur) this.endAct(phase);
    }

    if (this.y > 0 || this.vy > 0) {
      this.vy -= 28 * dt;
      this.y += this.vy * dt;
      if (this.y <= 0) {
        this.y = 0;
        this.vy = 0;
        this.landed = true;
      }
    }

    const bob = Math.sin(t * 2) * 0.08;
    this.group.position.set(this.x, this.y + bob, 0);
    this.group.rotation.set(0, (this.dir * Math.PI) / 2, 0);
    const s = this.size * this.scl;
    this.group.scale.set(s, s * this.squash, s);
    this.group.visible = !(this.vanished && this.scl <= 0.02);
    for (const m of this.mats)
      m.emissive.setHex(
        this.flash > 0
          ? 0x666666
          : this.telegraph && Math.floor(t * 14) % 2 === 0
            ? 0x772211
            : 0,
      );
    for (const e of this.eyes)
      e.scale.set(1, this.sleeping ? 0.1 : 1 + this.dark * 1.2, 1);
  }

  private endAct(phase: number) {
    this.act = null;
    this.cd = Math.max(0.5, 1.6 - phase * 0.3);
    this.vanished = false;
    this.sleeping = false;
    this.dmgMult = 1;
    this.dark = 0;
    this.aim.visible = false;
    for (const m of this.marks) {
      this.scene.remove(m);
      m.geometry.dispose();
    }
    this.marks = [];
  }

  private ang(p: PlayerLike) {
    return Math.atan2(p.y + 1 - (this.y + 1.6), p.x - this.x);
  }

  private fan(p: PlayerLike, n: number, spread: number) {
    const base = this.ang(p);
    for (let i = 0; i < n; i++) {
      const a = base + (i - (n - 1) / 2) * spread;
      const fake = this.def.kind === "liar" && i % 2 === 1; // le menteur mélange vrais et faux tirs
      this.projs.spawn({
        shape: "sphere",
        color: fake ? this.pc : 0xff5050,
        x: this.x,
        y: this.y + 1.6,
        vx: Math.cos(a) * 8,
        vy: Math.sin(a) * 8,
        life: 4,
        fake,
      });
    }
  }

  private radial(n: number, off = 0) {
    for (let k = 0; k < n; k++) {
      const a = (k / n) * Math.PI * 2 + off;
      this.projs.spawn({
        shape: "sphere",
        color: this.pc,
        x: this.x,
        y: this.y + 1.6,
        vx: Math.cos(a) * 5.5,
        vy: Math.sin(a) * 5.5,
        life: 3.5,
      });
    }
  }

  private run(dt: number, p: PlayerLike, phase: number) {
    const a = this.act!;
    a.t += dt;
    const { x0, x1 } = this.arena;
    switch (a.name) {
      case "shot":
        this.telegraph = a.t < 0.5;
        if (!a.f && a.t >= 0.5) {
          a.f = 1;
          this.fan(p, phase + 1, 0.25);
        }
        break;
      case "ring":
        this.telegraph = a.t < 0.4;
        if (!a.f && a.t >= 0.4) {
          a.f = 1;
          this.radial(6 + phase * 2);
        }
        if (!a.f2 && a.t >= 0.9) {
          a.f2 = 1;
          this.radial(6 + phase * 2, 0.3);
        }
        break;
      case "wave":
        if (a.t < 1.6 && a.t >= a.f * 0.3) {
          a.f++;
          this.projs.spawn({
            shape: "note",
            color: this.pc,
            x: this.x,
            y: 1.8,
            vx: this.dir * (5 + phase),
            wobble: 1.1,
            baseY: 1.8 + Math.random(),
            life: 5,
            r: 0.4,
          });
        }
        break;
      case "lob": {
        const toss = () =>
          this.projs.spawn({
            shape: "disc",
            color: this.pc,
            x: this.x,
            y: 2,
            vx: this.dir * (4 + Math.random() * 4),
            vy: 9 + Math.random() * 3,
            grav: 20,
            bounce: 0.85,
            life: 4.5,
            r: 0.5,
            spin: 12,
          });
        if (!a.f && a.t >= 0.4) {
          a.f = 1;
          toss();
        }
        if (!a.f2 && phase >= 2 && a.t >= 0.9) {
          a.f2 = 1;
          toss();
        }
        break;
      }
      case "rain":
        if (!a.f) {
          a.f = 1;
          const n = 3 + phase;
          for (let i = 0; i < n; i++) {
            const mx = Math.min(
              x1 - 1,
              Math.max(
                x0 + 1,
                i === 0 ? p.x : p.x + (Math.random() - 0.5) * 12,
              ),
            );
            const mk = new THREE.Mesh(
              new THREE.CircleGeometry(0.7, 16),
              new THREE.MeshBasicMaterial({
                color: 0xff4040,
                transparent: true,
                opacity: 0.6,
              }),
            );
            mk.rotation.x = -Math.PI / 2;
            mk.position.set(mx, 0.05, 0.5);
            this.scene.add(mk);
            this.marks.push(mk);
          }
        }
        if (!a.f2 && a.t >= 1) {
          a.f2 = 1;
          for (const mk of this.marks) {
            this.projs.spawn({
              shape: this.def.kind === "flute" ? "note" : "drop",
              color: this.pc,
              x: mk.position.x,
              y: 10,
              vy: -13,
              life: 3,
              r: 0.45,
            });
            this.scene.remove(mk);
            mk.geometry.dispose();
          }
          this.marks = [];
        }
        break;
      case "charge":
        if (a.t < 0.6) {
          this.telegraph = true;
          this.scl = 1 + Math.sin(a.t * 60) * 0.03;
        } else {
          if (!a.f) {
            a.f = 1;
            this.chargeV = this.dir * 13;
          }
          this.x += this.chargeV * dt;
          if (this.x < x0 + 1.5 || this.x > x1 - 1.5) {
            this.x = Math.min(x1 - 1.5, Math.max(x0 + 1.5, this.x));
            this.chargeV = 0;
          }
        }
        break;
      case "shock":
        if (a.t < 0.5) {
          this.squash = 0.8;
          this.telegraph = true;
        }
        if (!a.f && a.t >= 0.5) {
          a.f = 1;
          this.vy = 10;
          this.landed = false;
        }
        if (a.f === 1 && this.landed) {
          a.f = 2;
          for (const d of [-1, 1])
            this.projs.spawn({
              shape: "blade",
              color: this.pc,
              x: this.x,
              y: 0.5,
              vx: d * 7,
              life: 3,
              r: 0.5,
              scale: 1.1,
            });
          this.fx.burst(this.x, 0.2, this.pc, 14);
        }
        break;
      case "sleep":
        // Il "dort" : plus vulnérable (x2) mais lance des leurres qui ne font aucun dégât
        if (a.t > 0.3) {
          this.sleeping = true;
          this.dmgMult = 2;
        }
        if (a.t >= 0.4 + a.f * 0.8 && a.t < 3) {
          a.f++;
          this.projs.spawn({
            shape: "sphere",
            color: 0xff6666,
            x: this.x,
            y: 1.6,
            vx: this.dir * 6,
            life: 3,
            fake: true,
          });
        }
        break;
      case "draw":
        if (a.t < 0.9) {
          this.aim.visible = true;
          this.aim.position.set(this.x + this.dir * 15, p.y + 1, 0.2);
        }
        if (!a.f && a.t >= 0.9) {
          a.f = 1;
          this.aim.visible = false;
          this.projs.spawn({
            shape: "bullet",
            color: 0xffe066,
            x: this.x,
            y: this.aim.position.y,
            vx: this.dir * 24,
            life: 2,
            r: 0.3,
          });
        }
        break;
      case "bats":
        if (!a.f && a.t >= 0.2) {
          a.f = 1;
          for (let i = 0; i < 6; i++)
            this.projs.spawn({
              shape: "note",
              color: 0x2a2030,
              x: this.x,
              y: 2,
              vx: this.dir * (3 + Math.random() * 3),
              wobble: 1.4 + Math.random(),
              baseY: 1 + Math.random() * 3,
              life: 7,
              r: 0.4,
            });
        }
        break;
      case "dark":
        this.dark =
          a.t < 0.5
            ? a.t / 0.5
            : a.t < 2.1
              ? 1
              : Math.max(0, (2.6 - a.t) / 0.5);
        break;
      case "vanish":
        if (a.t < 0.5) {
          this.scl = Math.max(0.01, 1 - a.t / 0.5);
          if (a.t > 0.3) this.vanished = true;
        } else if (a.t < 1.0) {
          this.vanished = true;
          this.scl = 0.01;
        }
        if (!a.f && a.t >= 0.5) {
          a.f = 1;
          const mid = (x0 + x1) / 2;
          this.x = Math.min(
            x1 - 1.5,
            Math.max(x0 + 1.5, p.x + (p.x < mid ? 6 : -6)),
          );
        }
        if (!a.f2 && a.t >= 1.0) {
          a.f2 = 1;
          this.vanished = false;
          this.fan(p, phase + 2, 0.4);
        }
        break;
    }
  }
}



