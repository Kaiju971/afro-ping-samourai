// import * as THREE from 'three'
// import type { PlayerLike } from './config'

// export type PickKind = 'koban' | 'gift'
// interface Pick { o: THREE.Object3D; x: number; y: number; kind: PickKind; val: number; life: number }

// // Kobans (pièces d'or) et cadeaux du mode extra.
// export class Pickups {
//   private list: Pick[] = []
//   private kobanGeo = new THREE.CylinderGeometry(0.3, 0.3, 0.07, 14)
//   private kobanMat = new THREE.MeshStandardMaterial({ color: 0xffc928, emissive: 0x6a4a00 })
//   constructor(private scene: THREE.Scene) {}

//   spawn(kind: PickKind, x: number, y: number, val: number) {
//     let o: THREE.Object3D
//     if (kind === 'koban') {
//       const m = new THREE.Mesh(this.kobanGeo, this.kobanMat)
//       m.rotation.x = Math.PI / 2
//       o = new THREE.Group(); o.add(m)
//     } else {
//       const g = new THREE.Group()
//       const box = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.8, 0.8), new THREE.MeshStandardMaterial({ color: 0xff4fa0, emissive: 0x551133 }))
//       const rib = new THREE.MeshStandardMaterial({ color: 0xffe36b, emissive: 0x554400 })
//       g.add(box, new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.85, 0.16), rib), new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.85, 0.85), rib))
//       o = g
//     }
//     o.position.set(x, y, 0)
//     this.scene.add(o)
//     this.list.push({ o, x, y, kind, val, life: kind === 'gift' ? 14 : 30 })
//   }

//   update(dt: number, t: number, p: PlayerLike, collect: (k: PickKind, v: number) => void) {
//     for (let i = this.list.length - 1; i >= 0; i--) {
//       const q = this.list[i]
//       q.life -= dt
//       q.o.position.y = q.y + Math.sin(t * 4 + q.x) * 0.12
//       q.o.rotation.y += dt * (q.kind === 'koban' ? 4 : 1.5)
//       q.o.visible = q.life > 3 || Math.floor(t * 8) % 2 === 0
//       const dx = q.x - p.x, dy = q.y - (p.y + 1)
//       if (dx * dx + dy * dy < 1.4) { collect(q.kind, q.val); q.life = 0 }
//       if (q.life <= 0) { this.scene.remove(q.o); this.list.splice(i, 1) }
//     }
//   }
// }


import * as THREE from "three";
import type { PlayerLike } from "./config";

export type PickKind = "koban" | "gift";
interface Pick {
  o: THREE.Object3D;
  x: number;
  y: number;
  kind: PickKind;
  val: number;
  life: number;
}

// Kobans (pièces d'or) et cadeaux du mode extra.
export class Pickups {
  private list: Pick[] = [];
  private kobanGeo = new THREE.CylinderGeometry(0.3, 0.3, 0.07, 14);
  private kobanMat = new THREE.MeshStandardMaterial({
    color: 0xffc928,
    emissive: 0x6a4a00,
  });
  constructor(private scene: THREE.Scene) {}

  spawn(kind: PickKind, x: number, y: number, val: number) {
    let o: THREE.Object3D;
    if (kind === "koban") {
      const m = new THREE.Mesh(this.kobanGeo, this.kobanMat);
      m.rotation.x = Math.PI / 2;
      o = new THREE.Group();
      o.add(m);
    } else {
      const g = new THREE.Group();
      const box = new THREE.Mesh(
        new THREE.BoxGeometry(0.8, 0.8, 0.8),
        new THREE.MeshStandardMaterial({ color: 0xff4fa0, emissive: 0x551133 }),
      );
      const rib = new THREE.MeshStandardMaterial({
        color: 0xffe36b,
        emissive: 0x554400,
      });
      g.add(
        box,
        new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.85, 0.16), rib),
        new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.85, 0.85), rib),
      );
      o = g;
    }
    o.position.set(x, y, 0);
    this.scene.add(o);
    this.list.push({ o, x, y, kind, val, life: kind === "gift" ? 14 : 30 });
  }

  update(
    dt: number,
    t: number,
    p: PlayerLike,
    collect: (k: PickKind, v: number) => void,
  ) {
    for (let i = this.list.length - 1; i >= 0; i--) {
      const q = this.list[i];
      q.life -= dt;
      q.o.position.y = q.y + Math.sin(t * 4 + q.x) * 0.12;
      q.o.rotation.y += dt * (q.kind === "koban" ? 4 : 1.5);
      q.o.visible = q.life > 3 || Math.floor(t * 8) % 2 === 0;
      const dx = q.x - p.x,
        dy = q.y - (p.y + 1);
      if (dx * dx + dy * dy < 1.4) {
        collect(q.kind, q.val);
        q.life = 0;
      }
      if (q.life <= 0) {
        this.scene.remove(q.o);
        this.list.splice(i, 1);
      }
    }
  }
}
