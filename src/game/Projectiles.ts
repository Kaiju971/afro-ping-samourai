// import * as THREE from 'three'
// import type { PlayerLike } from './config'

// export type Shape = 'sphere' | 'disc' | 'blade' | 'drop' | 'bullet' | 'note' | 'kunai'
// export interface Proj {
//   m: THREE.Mesh; x: number; y: number; vx: number; vy: number; r: number; dmg: number
//   friendly: boolean; fake: boolean; life: number; grav: number; bounce: number
//   wobble: number; baseY: number; phase: number; spin: number
// }
// export interface SpawnOpts {
//   shape: Shape; color: number; x: number; y: number
//   vx?: number; vy?: number; r?: number; dmg?: number; friendly?: boolean; fake?: boolean
//   life?: number; grav?: number; bounce?: number; wobble?: number; baseY?: number; spin?: number; scale?: number
// }
// export interface ProjCtx {
//   player: PlayerLike; x0: number; x1: number
//   hurt: (dmg: number, fromX: number) => void
//   onParry: () => void
//   hitFoe: (p: Proj) => boolean // true = le projectile a touché quelque chose
// }

// function makeMesh(shape: Shape, color: number, scale: number) {
//   const mat = new THREE.MeshBasicMaterial({ color, side: THREE.DoubleSide })
//   const geo =
//     shape === 'disc' ? new THREE.CylinderGeometry(0.5, 0.5, 0.12, 16)
//     : shape === 'blade' ? new THREE.RingGeometry(0.7, 1, 16, 1, -1, 2)
//     : shape === 'drop' ? new THREE.ConeGeometry(0.25, 0.8, 6)
//     : shape === 'bullet' ? new THREE.BoxGeometry(0.7, 0.14, 0.14)
//     : shape === 'kunai' ? new THREE.ConeGeometry(0.12, 0.7, 4).rotateZ(-Math.PI / 2) // pointe vers +x
//     : shape === 'note' ? new THREE.OctahedronGeometry(0.3)
//     : new THREE.SphereGeometry(0.3, 10, 8)
//   const m = new THREE.Mesh(geo, mat)
//   if (shape === 'drop') m.rotation.x = Math.PI
//   m.scale.setScalar(scale)
//   return m
// }

// // Tous les projectiles (ennemis ET alliés / renvoyés par la parade).
// export class Projectiles {
//   list: Proj[] = []
//   constructor(private scene: THREE.Scene) {}

//   spawn(o: SpawnOpts) {
//     const m = makeMesh(o.shape, o.color, o.scale ?? 1)
//     m.position.set(o.x, o.y, 0)
//     if ((o.shape === 'blade' || o.shape === 'kunai') && (o.vx ?? 0) < 0) m.rotation.y = Math.PI
//     this.scene.add(m)
//     this.list.push({
//       m, x: o.x, y: o.y, vx: o.vx ?? 0, vy: o.vy ?? 0, r: o.r ?? 0.35, dmg: o.dmg ?? 1,
//       friendly: o.friendly ?? false, fake: o.fake ?? false, life: o.life ?? 4, grav: o.grav ?? 0,
//       bounce: o.bounce ?? 0, wobble: o.wobble ?? 0, baseY: o.baseY ?? o.y, phase: Math.random() * 6, spin: o.spin ?? 0,
//     })
//   }

//   update(dt: number, c: ProjCtx) {
//     for (let i = this.list.length - 1; i >= 0; i--) {
//       const p = this.list[i]
//       p.life -= dt
//       p.phase += dt * 6
//       p.x += p.vx * dt
//       if (p.wobble) p.y = p.baseY + Math.sin(p.phase) * p.wobble
//       else {
//         p.vy -= p.grav * dt
//         p.y += p.vy * dt
//         if (p.y < p.r * 0.6 && p.vy < 0) {
//           if (p.bounce > 0) { p.y = p.r * 0.6; p.vy = -p.vy * p.bounce }
//           else if (p.grav > 0 || p.y < -1) p.life = 0
//         }
//       }
//       p.m.position.set(p.x, p.y, 0)
//       if (p.spin) p.m.rotation.z += p.spin * dt

//       let dead = p.life <= 0 || p.x < c.x0 || p.x > c.x1
//       if (!dead) {
//         if (p.friendly) {
//           if (c.hitFoe(p)) dead = true
//         } else {
//           const dx = p.x - c.player.x, dy = p.y - (c.player.y + 1)
//           if (dx * dx + dy * dy < (p.r + 0.7) ** 2) {
//             if (p.fake) dead = true // leurre : il s'évapore au contact
//             else if (c.player.parry && dx * c.player.face >= -0.2) {
//               // Parade : le projectile est renvoyé et blesse l'ennemi
//               p.friendly = true; p.vx = -p.vx * 1.4; p.vy = -p.vy * 0.5
//               p.dmg = 3; p.life = 3; p.grav = 0; p.wobble = 0
//               ;(p.m.material as THREE.MeshBasicMaterial).color.setHex(0x6ad0ff)
//               c.onParry()
//             } else { c.hurt(p.dmg, p.x); dead = true }
//           }
//         }
//       }
//       if (dead) this.remove(i)
//     }
//   }

//   clear() { while (this.list.length) this.remove(this.list.length - 1) }

//   private remove(i: number) {
//     const p = this.list[i]
//     this.scene.remove(p.m)
//     p.m.geometry.dispose()
//     ;(p.m.material as THREE.Material).dispose()
//     this.list.splice(i, 1)
//   }
// }


import * as THREE from "three";
import type { PlayerLike } from "./config";

export type Shape =
  | "sphere"
  | "disc"
  | "blade"
  | "drop"
  | "bullet"
  | "note"
  | "kunai";
export interface Proj {
  m: THREE.Mesh;
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  dmg: number;
  friendly: boolean;
  fake: boolean;
  life: number;
  grav: number;
  bounce: number;
  wobble: number;
  baseY: number;
  phase: number;
  spin: number;
}
export interface SpawnOpts {
  shape: Shape;
  color: number;
  x: number;
  y: number;
  vx?: number;
  vy?: number;
  r?: number;
  dmg?: number;
  friendly?: boolean;
  fake?: boolean;
  life?: number;
  grav?: number;
  bounce?: number;
  wobble?: number;
  baseY?: number;
  spin?: number;
  scale?: number;
}
export interface ProjCtx {
  player: PlayerLike;
  x0: number;
  x1: number;
  hurt: (dmg: number, fromX: number) => void;
  onParry: () => void;
  hitFoe: (p: Proj) => boolean; // true = le projectile a touché quelque chose
}

function makeMesh(shape: Shape, color: number, scale: number) {
  const mat = new THREE.MeshBasicMaterial({ color, side: THREE.DoubleSide });
  const geo =
    shape === "disc"
      ? new THREE.CylinderGeometry(0.5, 0.5, 0.12, 16)
      : shape === "blade"
        ? new THREE.RingGeometry(0.7, 1, 16, 1, -1, 2)
        : shape === "drop"
          ? new THREE.ConeGeometry(0.25, 0.8, 6)
          : shape === "bullet"
            ? new THREE.BoxGeometry(0.7, 0.14, 0.14)
            : shape === "kunai"
              ? new THREE.ConeGeometry(0.12, 0.7, 4).rotateZ(-Math.PI / 2) // pointe vers +x
              : shape === "note"
                ? new THREE.OctahedronGeometry(0.3)
                : new THREE.SphereGeometry(0.3, 10, 8);
  const m = new THREE.Mesh(geo, mat);
  if (shape === "drop") m.rotation.x = Math.PI;
  m.scale.setScalar(scale);
  return m;
}

// Tous les projectiles (ennemis ET alliés / renvoyés par la parade).
export class Projectiles {
  list: Proj[] = [];
  constructor(private scene: THREE.Scene) {}

  spawn(o: SpawnOpts) {
    const m = makeMesh(o.shape, o.color, o.scale ?? 1);
    m.position.set(o.x, o.y, 0);
    if ((o.shape === "blade" || o.shape === "kunai") && (o.vx ?? 0) < 0)
      m.rotation.y = Math.PI;
    this.scene.add(m);
    this.list.push({
      m,
      x: o.x,
      y: o.y,
      vx: o.vx ?? 0,
      vy: o.vy ?? 0,
      r: o.r ?? 0.35,
      dmg: o.dmg ?? 1,
      friendly: o.friendly ?? false,
      fake: o.fake ?? false,
      life: o.life ?? 4,
      grav: o.grav ?? 0,
      bounce: o.bounce ?? 0,
      wobble: o.wobble ?? 0,
      baseY: o.baseY ?? o.y,
      phase: Math.random() * 6,
      spin: o.spin ?? 0,
    });
  }

  update(dt: number, c: ProjCtx) {
    for (let i = this.list.length - 1; i >= 0; i--) {
      const p = this.list[i];
      p.life -= dt;
      p.phase += dt * 6;
      p.x += p.vx * dt;
      if (p.wobble) p.y = p.baseY + Math.sin(p.phase) * p.wobble;
      else {
        p.vy -= p.grav * dt;
        p.y += p.vy * dt;
        if (p.y < p.r * 0.6 && p.vy < 0) {
          if (p.bounce > 0) {
            p.y = p.r * 0.6;
            p.vy = -p.vy * p.bounce;
          } else if (p.grav > 0 || p.y < -1) p.life = 0;
        }
      }
      p.m.position.set(p.x, p.y, 0);
      if (p.spin) p.m.rotation.z += p.spin * dt;

      let dead = p.life <= 0 || p.x < c.x0 || p.x > c.x1;
      if (!dead) {
        if (p.friendly) {
          if (c.hitFoe(p)) dead = true;
        } else {
          const dx = p.x - c.player.x,
            dy = p.y - (c.player.y + 1);
          if (dx * dx + dy * dy < (p.r + 0.7) ** 2) {
            if (p.fake)
              dead = true; // leurre : il s'évapore au contact
            else if (c.player.parry && dx * c.player.face >= -0.2) {
              // Parade : le projectile est renvoyé et blesse l'ennemi
              p.friendly = true;
              p.vx = -p.vx * 1.4;
              p.vy = -p.vy * 0.5;
              p.dmg = 3;
              p.life = 3;
              p.grav = 0;
              p.wobble = 0;
              (p.m.material as THREE.MeshBasicMaterial).color.setHex(0x6ad0ff);
              c.onParry();
            } else {
              c.hurt(p.dmg, p.x);
              dead = true;
            }
          }
        }
      }
      if (dead) this.remove(i);
    }
  }

  clear() {
    while (this.list.length) this.remove(this.list.length - 1);
  }

  private remove(i: number) {
    const p = this.list[i];
    this.scene.remove(p.m);
    p.m.geometry.dispose();
    (p.m.material as THREE.Material).dispose();
    this.list.splice(i, 1);
  }
}
