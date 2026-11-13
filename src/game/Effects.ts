// import * as THREE from 'three'
// import type { PlayerLike } from './config'

// interface Part { m: THREE.Mesh; vx: number; vy: number; life: number }

// // Étincelles, traînée de sabre, bouclier de parade.
// export class Effects {
//   private parts: Part[] = []
//   private boxGeo = new THREE.BoxGeometry(0.12, 0.12, 0.12)
//   private slashT = 0
//   private slashCombo = 1
//   private slashMat = new THREE.MeshBasicMaterial({
//     color: 0xfff2c0, transparent: true, opacity: 0, side: THREE.DoubleSide,
//     blending: THREE.AdditiveBlending, depthWrite: false,
//   })
//   private slashMesh = new THREE.Mesh(new THREE.RingGeometry(1.1, 2.1, 32, 1, 0, 2.2), this.slashMat)
//   private shieldMesh = new THREE.Mesh(
//     new THREE.RingGeometry(0.9, 1.08, 32),
//     new THREE.MeshBasicMaterial({ color: 0x6ad0ff, transparent: true, opacity: 0, side: THREE.DoubleSide, depthWrite: false }),
//   )

//   constructor(private scene: THREE.Scene) {
//     scene.add(this.slashMesh, this.shieldMesh)
//   }

//   burst(x: number, y: number, color: number, n: number) {
//     for (let i = 0; i < n; i++) {
//       const m = new THREE.Mesh(this.boxGeo, new THREE.MeshBasicMaterial({ color }))
//       m.position.set(x, y, 0.3)
//       this.scene.add(m)
//       const a = Math.random() * Math.PI * 2
//       const s = 3 + Math.random() * 5
//       this.parts.push({ m, vx: Math.cos(a) * s, vy: Math.sin(a) * s + 2, life: 0.5 })
//     }
//   }

//   slash(combo: number, color: number) { this.slashT = 0.25; this.slashCombo = combo; this.slashMat.color.setHex(color) }

//   update(dt: number, t: number, a: PlayerLike & { y: number }) {
//     for (let i = this.parts.length - 1; i >= 0; i--) {
//       const q = this.parts[i]
//       q.life -= dt
//       q.vy -= 20 * dt
//       q.m.position.x += q.vx * dt
//       q.m.position.y += q.vy * dt
//       q.m.scale.setScalar(Math.max(0.01, q.life * 2))
//       if (q.life <= 0) {
//         this.scene.remove(q.m)
//         ;(q.m.material as THREE.Material).dispose()
//         this.parts.splice(i, 1)
//       }
//     }
//     if (this.slashT > 0) {
//       this.slashT -= dt
//       const k = 1 - this.slashT / 0.25
//       const c = this.slashCombo
//       const sc = c === 3 ? 1.3 : 1
//       this.slashMat.opacity = Math.sin(Math.min(1, k) * Math.PI) * 0.9
//       this.slashMesh.scale.set(sc, sc, 1)
//       this.slashMesh.position.set(a.x + a.face * 0.9, a.y + 1.1, 0.7)
//       this.slashMesh.rotation.set(0, a.face < 0 ? Math.PI : 0,
//         c === 1 ? 1.3 - k * 1.8 : c === 2 ? -0.6 + k * 1.8 : k * 6.3)
//     } else this.slashMat.opacity = 0

//     ;(this.shieldMesh.material as THREE.MeshBasicMaterial).opacity =
//       a.parry ? 0.55 + 0.3 * Math.sin(t * 20) : 0
//     this.shieldMesh.position.set(a.x + a.face * 0.9, a.y + 1, 0.7)
//   }
// }




import * as THREE from "three";
import type { PlayerLike } from "./config";

interface Part {
  m: THREE.Mesh;
  vx: number;
  vy: number;
  life: number;
}

// Étincelles, traînée de sabre, bouclier de parade.
export class Effects {
  private parts: Part[] = [];
  private boxGeo = new THREE.BoxGeometry(0.12, 0.12, 0.12);
  private slashT = 0;
  private slashCombo = 1;
  private slashMat = new THREE.MeshBasicMaterial({
    color: 0xfff2c0,
    transparent: true,
    opacity: 0,
    side: THREE.DoubleSide,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  private slashMesh = new THREE.Mesh(
    new THREE.RingGeometry(1.1, 2.1, 32, 1, 0, 2.2),
    this.slashMat,
  );
  private shieldMesh = new THREE.Mesh(
    new THREE.RingGeometry(0.9, 1.08, 32),
    new THREE.MeshBasicMaterial({
      color: 0x6ad0ff,
      transparent: true,
      opacity: 0,
      side: THREE.DoubleSide,
      depthWrite: false,
    }),
  );

  constructor(private scene: THREE.Scene) {
    scene.add(this.slashMesh, this.shieldMesh);
  }

  burst(x: number, y: number, color: number, n: number) {
    for (let i = 0; i < n; i++) {
      const m = new THREE.Mesh(
        this.boxGeo,
        new THREE.MeshBasicMaterial({ color }),
      );
      m.position.set(x, y, 0.3);
      this.scene.add(m);
      const a = Math.random() * Math.PI * 2;
      const s = 3 + Math.random() * 5;
      this.parts.push({
        m,
        vx: Math.cos(a) * s,
        vy: Math.sin(a) * s + 2,
        life: 0.5,
      });
    }
  }

  slash(combo: number, color: number) {
    this.slashT = 0.25;
    this.slashCombo = combo;
    this.slashMat.color.setHex(color);
  }

  update(dt: number, t: number, a: PlayerLike & { y: number }) {
    for (let i = this.parts.length - 1; i >= 0; i--) {
      const q = this.parts[i];
      q.life -= dt;
      q.vy -= 20 * dt;
      q.m.position.x += q.vx * dt;
      q.m.position.y += q.vy * dt;
      q.m.scale.setScalar(Math.max(0.01, q.life * 2));
      if (q.life <= 0) {
        this.scene.remove(q.m);
        (q.m.material as THREE.Material).dispose();
        this.parts.splice(i, 1);
      }
    }
    if (this.slashT > 0) {
      this.slashT -= dt;
      const k = 1 - this.slashT / 0.25;
      const c = this.slashCombo;
      const sc = c === 3 ? 1.3 : 1;
      this.slashMat.opacity = Math.sin(Math.min(1, k) * Math.PI) * 0.9;
      this.slashMesh.scale.set(sc, sc, 1);
      this.slashMesh.position.set(a.x + a.face * 0.9, a.y + 1.1, 0.7);
      this.slashMesh.rotation.set(
        0,
        a.face < 0 ? Math.PI : 0,
        c === 1 ? 1.3 - k * 1.8 : c === 2 ? -0.6 + k * 1.8 : k * 6.3,
      );
    } else this.slashMat.opacity = 0;
    (this.shieldMesh.material as THREE.MeshBasicMaterial).opacity = a.parry
      ? 0.55 + 0.3 * Math.sin(t * 20)
      : 0;
    this.shieldMesh.position.set(a.x + a.face * 0.9, a.y + 1, 0.7);
  }
}
