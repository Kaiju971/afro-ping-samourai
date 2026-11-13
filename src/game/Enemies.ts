// import * as THREE from "three";
// import type { Effects } from "./Effects";
// import type { HitInfo, PlayerLike } from "./config";

// interface Grunt {
//   g: THREE.Group;
//   m: THREE.MeshStandardMaterial;
//   x: number;
//   home: number;
//   range: number;
//   dir: number;
//   hp: number;
//   flash: number;
//   vx: number;
//   chase: boolean;
// }

// // Soldats ashigaru : patrouillent (ou poursuivent en mode extra). Contact = dégâts.
// export class Enemies {
//   private list: Grunt[] = [];
//   onKill: (x: number) => void = () => {};
//   speedMul = 1;
//   constructor(
//     private scene: THREE.Scene,
//     private fx: Effects,
//     private color: number,
//     private hpBase = 2,
//   ) {}

//   get count() {
//     return this.list.length;
//   }

//   spawn(x: number, range = 4, chase = false) {
//     const g = new THREE.Group();
//     const col = new THREE.Color(this.color).multiplyScalar(0.7);
//     const m = new THREE.MeshStandardMaterial({ color: col });
//     const hat = new THREE.MeshStandardMaterial({ color: this.color });
//     const eye = new THREE.MeshBasicMaterial({ color: 0xff3030 });
//     const body = new THREE.Mesh(
//       new THREE.CylinderGeometry(0.4, 0.5, 1.3, 10),
//       m,
//     );
//     body.position.y = 0.65;
//     const head = new THREE.Mesh(new THREE.SphereGeometry(0.35, 12, 10), m);
//     head.position.y = 1.5;
//     const cap = new THREE.Mesh(new THREE.ConeGeometry(0.7, 0.5, 10), hat);
//     cap.position.y = 1.95;
//     for (const s of [-0.13, 0.13]) {
//       const e = new THREE.Mesh(new THREE.SphereGeometry(0.06, 6, 6), eye);
//       e.position.set(s, 1.55, 0.3);
//       g.add(e);
//     }
//     body.castShadow = head.castShadow = true;
//     g.add(body, head, cap);
//     this.scene.add(g);
//     this.list.push({
//       g,
//       m,
//       x,
//       home: x,
//       range,
//       dir: Math.random() < 0.5 ? 1 : -1,
//       hp: this.hpBase,
//       flash: 0,
//       vx: 0,
//       chase,
//     });
//   }

//   private damage(e: Grunt, dmg: number, kb: number) {
//     e.hp -= dmg;
//     e.flash = 0.15;
//     e.vx = kb;
//     this.fx.burst(e.x, 1.2, 0xffd27a, 8);
//     if (e.hp <= 0) {
//       this.scene.remove(e.g);
//       this.list.splice(this.list.indexOf(e), 1);
//       this.fx.burst(e.x, 1, 0xff9a3a, 14);
//       this.onKill(e.x);
//     }
//   }

//   hit(h: HitInfo): number {
//     let n = 0;
//     for (const e of [...this.list]) {
//       const dx = (e.x - h.x) * h.face;
//       if (dx > -0.3 && dx < h.reach && h.y < 2) {
//         this.damage(e, h.dmg, h.face * (h.heavy ? 9 : 5));
//         n++;
//       }
//     }
//     return n;
//   }

//   hitPoint(x: number, y: number, dmg: number): boolean {
//     for (const e of this.list) {
//       if (Math.abs(e.x - x) < 0.9 && y < 2.2) {
//         this.damage(e, dmg, Math.sign(e.x - x) * 5);
//         return true;
//       }
//     }
//     return false;
//   }

//   /** Renvoie la position x de l'ennemi qui touche le joueur (ou null). */
//   touch(p: PlayerLike): number | null {
//     for (const e of this.list)
//       if (Math.abs(e.x - p.x) < 0.9 && p.y < 1.5) return e.x;
//     return null;
//   }

//   update(dt: number, t: number, p: PlayerLike) {
//     for (const e of this.list) {
//       e.flash -= dt;
//       e.vx *= Math.pow(0.01, dt);
//       if (e.chase && Math.abs(p.x - e.x) < 14)
//         e.dir = Math.sign(p.x - e.x) || 1;
//       else if (Math.abs(e.x - e.home) > e.range)
//         e.dir = -Math.sign(e.x - e.home);
//       e.x += (e.dir * (e.chase ? 2.6 : 1.8) * this.speedMul + e.vx) * dt;
//       e.g.position.set(e.x, Math.abs(Math.sin(t * 8 + e.home)) * 0.08, 0);
//       e.g.rotation.y = (e.dir * Math.PI) / 2;
//       e.m.emissive.setHex(e.flash > 0 ? 0x888888 : 0);
//     }
//   }
// }


import * as THREE from "three";
import type { Effects } from "./Effects";
import type { HitInfo, PlayerLike } from "./config";

interface Grunt {
  g: THREE.Group;
  m: THREE.MeshStandardMaterial;
  x: number;
  home: number;
  range: number;
  dir: number;
  hp: number;
  flash: number;
  vx: number;
  chase: boolean;
}

// Soldats ashigaru : patrouillent (ou poursuivent en mode extra). Contact = dégâts.
export class Enemies {
  private list: Grunt[] = [];
  onKill: (x: number) => void = () => {};
  speedMul = 1;
  constructor(
    private scene: THREE.Scene,
    private fx: Effects,
    private color: number,
    private hpBase = 2,
  ) {}

  get count() {
    return this.list.length;
  }

  spawn(x: number, range = 4, chase = false) {
    const g = new THREE.Group();
    const col = new THREE.Color(this.color).multiplyScalar(0.7);
    const m = new THREE.MeshStandardMaterial({ color: col });
    const hat = new THREE.MeshStandardMaterial({ color: this.color });
    const eye = new THREE.MeshBasicMaterial({ color: 0xff3030 });
    const body = new THREE.Mesh(
      new THREE.CylinderGeometry(0.4, 0.5, 1.3, 10),
      m,
    );
    body.position.y = 0.65;
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.35, 12, 10), m);
    head.position.y = 1.5;
    const cap = new THREE.Mesh(new THREE.ConeGeometry(0.7, 0.5, 10), hat);
    cap.position.y = 1.95;
    for (const s of [-0.13, 0.13]) {
      const e = new THREE.Mesh(new THREE.SphereGeometry(0.06, 6, 6), eye);
      e.position.set(s, 1.55, 0.3);
      g.add(e);
    }
    body.castShadow = head.castShadow = true;
    g.add(body, head, cap);
    this.scene.add(g);
    this.list.push({
      g,
      m,
      x,
      home: x,
      range,
      dir: Math.random() < 0.5 ? 1 : -1,
      hp: this.hpBase,
      flash: 0,
      vx: 0,
      chase,
    });
  }

  private damage(e: Grunt, dmg: number, kb: number) {
    e.hp -= dmg;
    e.flash = 0.15;
    e.vx = kb;
    this.fx.burst(e.x, 1.2, 0xffd27a, 8);
    if (e.hp <= 0) {
      this.scene.remove(e.g);
      this.list.splice(this.list.indexOf(e), 1);
      this.fx.burst(e.x, 1, 0xff9a3a, 14);
      this.onKill(e.x);
    }
  }

  hit(h: HitInfo): number {
    let n = 0;
    for (const e of [...this.list]) {
      const dx = (e.x - h.x) * h.face;
      if (dx > -0.3 && dx < h.reach && h.y < 2) {
        this.damage(e, h.dmg, h.face * (h.heavy ? 9 : 5));
        n++;
      }
    }
    return n;
  }

  hitPoint(x: number, y: number, dmg: number): boolean {
    for (const e of this.list) {
      if (Math.abs(e.x - x) < 0.9 && y < 2.2) {
        this.damage(e, dmg, Math.sign(e.x - x) * 5);
        return true;
      }
    }
    return false;
  }

  /** Renvoie la position x de l'ennemi qui touche le joueur (ou null). */
  touch(p: PlayerLike): number | null {
    for (const e of this.list)
      if (Math.abs(e.x - p.x) < 0.9 && p.y < 1.5) return e.x;
    return null;
  }

  update(dt: number, t: number, p: PlayerLike) {
    for (const e of this.list) {
      e.flash -= dt;
      e.vx *= Math.pow(0.01, dt);
      if (e.chase && Math.abs(p.x - e.x) < 14)
        e.dir = Math.sign(p.x - e.x) || 1;
      else if (Math.abs(e.x - e.home) > e.range)
        e.dir = -Math.sign(e.x - e.home);
      e.x += (e.dir * (e.chase ? 2.6 : 1.8) * this.speedMul + e.vx) * dt;
      e.g.position.set(e.x, Math.abs(Math.sin(t * 8 + e.home)) * 0.08, 0);
      e.g.rotation.y = (e.dir * Math.PI) / 2;
      e.m.emissive.setHex(e.flash > 0 ? 0x888888 : 0);
    }
  }
}
