// import * as THREE from "three";
// import type { Platform } from "./config";
// import type { FxKind, PropKind, Theme } from "./levels";
// import { buildSetPieces, type Pit } from "./setpieces";

// export interface World {
//   scene: THREE.Scene;
//   platforms: Platform[];
//   pieces: { kind: string; platforms: Platform[]; x: number }[];
//   /** Fond peint affiché : le sol se réduit à une bande étroite (pour laisser voir le décor peint) et prend la teinte du bas de l'image. */
//   setStrip(on: boolean, tint?: THREE.Color | null): void;
//   pits: Pit[]; // étangs : trous dans le sol (tomber = perdre un cœur)
//   sun: THREE.DirectionalLight;
//   length: number;
//   arena: { x0: number; x1: number };
//   fogFar: number;
//   decor: THREE.Group; // props + astre : masqués quand des images de fond existent
//   update(dt: number, camX: number): void;
// }

// function mulberry32(a: number) {
//   return () => {
//     a |= 0;
//     a = (a + 0x6d2b79f5) | 0;
//     let t = Math.imul(a ^ (a >>> 15), 1 | a);
//     t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
//     return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
//   };
// }

// function makeProp(
//   kind: PropKind,
//   color: number,
//   r: () => number,
// ): THREE.Object3D {
//   const g = new THREE.Group();
//   const mat = new THREE.MeshStandardMaterial({ color, roughness: 0.9 });
//   const glow = new THREE.MeshBasicMaterial({ color });
//   const add = (
//     geo: THREE.BufferGeometry,
//     y: number,
//     m: THREE.Material = mat,
//     x = 0,
//     z = 0,
//   ) => {
//     const o = new THREE.Mesh(geo, m);
//     o.position.set(x, y, z);
//     g.add(o);
//     return o;
//   };
//   switch (kind) {
//     case "bamboo":
//       add(new THREE.CylinderGeometry(0.14, 0.16, 16, 6), 8);
//       break;
//     case "dunes":
//       add(new THREE.SphereGeometry(1, 16, 10), 0).scale.set(
//         6 + r() * 6,
//         1.5 + r() * 2,
//         4,
//       );
//       break;
//     case "cave": {
//       const h = 3 + r() * 5;
//       add(new THREE.ConeGeometry(0.8, h, 6), 15 - h / 2).rotation.x = Math.PI;
//       add(new THREE.ConeGeometry(0.9, h * 0.8, 6), h * 0.4, mat, 2);
//       break;
//     }
//     case "acid": {
//       const h = 6 + r() * 8;
//       add(new THREE.BoxGeometry(1.6, h, 1.6), h / 2);
//       add(new THREE.BoxGeometry(1.7, 0.3, 1.7), h, glow);
//       break;
//     }
//     case "graves":
//       add(new THREE.BoxGeometry(0.9, 1.5, 0.3), 0.75);
//       add(new THREE.BoxGeometry(0.2, 1.2, 0.2), 0.6, mat, 3);
//       add(new THREE.BoxGeometry(0.8, 0.2, 0.2), 0.9, mat, 3);
//       break;
//     case "dreams": {
//       const s = 0.5 + r() * 1.6,
//         y = 3 + r() * 9;
//       add(new THREE.SphereGeometry(s, 12, 10), y, glow);
//       add(new THREE.TorusGeometry(s * 1.7, 0.06, 6, 24), y, mat).rotation.x =
//         1.2;
//       break;
//     }
//     case "temple":
//       add(new THREE.CylinderGeometry(0.6, 0.7, 10, 10), 5);
//       add(new THREE.BoxGeometry(3, 0.4, 3), 10.2, glow);
//       break;
//     case "ruins": {
//       const h = 2 + r() * 5;
//       add(new THREE.CylinderGeometry(0.6, 0.7, h, 8), h / 2);
//       add(new THREE.BoxGeometry(1.4, 0.8, 1.4), 0.4, mat, 2);
//       break;
//     }
//     case "western":
//       add(new THREE.CylinderGeometry(0.35, 0.4, 4, 8), 2);
//       add(new THREE.CylinderGeometry(0.2, 0.2, 1.4, 6), 2.6, mat, 0.7);
//       add(new THREE.CylinderGeometry(0.2, 0.2, 1.1, 6), 2.2, mat, -0.7);
//       break;
//     case "shrine":
//       add(new THREE.CylinderGeometry(0.3, 0.3, 7, 8), 3.5, mat, -2);
//       add(new THREE.CylinderGeometry(0.3, 0.3, 7, 8), 3.5, mat, 2);
//       add(new THREE.BoxGeometry(6, 0.5, 0.6), 7);
//       add(new THREE.BoxGeometry(5, 0.3, 0.4), 5.8);
//       break;
//     case "neon": {
//       const h = 6 + r() * 9;
//       add(
//         new THREE.BoxGeometry(0.3, h, 0.3),
//         h / 2,
//         new THREE.MeshBasicMaterial({
//           color: new THREE.Color().setHSL(r(), 0.9, 0.6),
//         }),
//       );
//       break;
//     }
//     case "pumpkins":
//       add(new THREE.SphereGeometry(1, 12, 10), 0.9).scale.set(1.2, 1, 1.2);
//       add(
//         new THREE.CylinderGeometry(0.12, 0.15, 0.5, 6),
//         2,
//         new THREE.MeshStandardMaterial({ color: 0x2f5d2a }),
//       );
//       break;
//   }
//   return g;
// }

// const FX: Record<
//   FxKind,
//   { color: number; size: number; vx: number; vy: number }
// > = {
//   rain: { color: 0xaaff77, size: 0.12, vx: -2, vy: -16 },
//   snow: { color: 0xffffff, size: 0.12, vx: 0.4, vy: -1.4 },
//   dust: { color: 0xe8c98a, size: 0.1, vx: 7, vy: 0 },
//   sparks: { color: 0xffb066, size: 0.1, vx: 0.3, vy: 1.6 },
//   petals: { color: 0xffb7d5, size: 0.14, vx: -1.5, vy: -1.2 },
//   bubbles: { color: 0xbfa8ff, size: 0.15, vx: 0.2, vy: 1 },
// };

// export function buildWorld(
//   theme: Theme,
//   length: number,
//   arenaW: number,
//   seed: number,
// ): World {
//   const rnd = mulberry32(seed);
//   const scene = new THREE.Scene();
//   scene.background = new THREE.Color(theme.sky);
//   const fogFar = 60;
//   scene.fog = new THREE.Fog(theme.fog, 18, fogFar);

//   scene.add(new THREE.HemisphereLight(0xcfcaff, theme.ground, 0.95));
//   const sun = new THREE.DirectionalLight(theme.sun, 1.1);
//   sun.castShadow = true;
//   sun.shadow.mapSize.set(1024, 1024);
//   Object.assign(sun.shadow.camera, {
//     left: -14,
//     right: 14,
//     top: 10,
//     bottom: -6,
//     far: 40,
//   });
//   scene.add(sun, sun.target);

//   const end = length + arenaW;
//   // Décors jouables (maisons, arbres, rochers, étangs, herbe) : générés d'abord car les étangs découpent le sol
//   const sp = buildSetPieces(scene, theme.prop, length, arenaW, rnd);

//   // Sol en morceaux : un trou à chaque étang
//   const groundMat = new THREE.MeshStandardMaterial({ color: theme.ground });
//   const cuts = [...sp.pits].sort((a, b) => a.x0 - b.x0);
//   const groundParts: THREE.Mesh[] = [];
//   let gx = -30;
//   for (const seg of [
//     ...cuts.map((p) => [p.x0, p.x1] as [number, number]),
//     [end + 60, end + 60] as [number, number],
//   ]) {
//     if (seg[0] - gx > 0.01) {
//       const part = new THREE.Mesh(
//         new THREE.BoxGeometry(seg[0] - gx, 2, 40),
//         groundMat,
//       );
//       part.position.set((gx + seg[0]) / 2, -1, -12);
//       part.receiveShadow = true;
//       scene.add(part);
//       groundParts.push(part);
//     }
//     gx = seg[1];
//   }

//   // Plateformes flottantes (toujours les mêmes pour un niveau donné), en évitant les zones de décor
//   const floating: Platform[] = [];
//   for (let x = 12; x < length - 10; x += 11 + rnd() * 7) {
//     if (sp.occupied.some(([a, b]) => x > a - 3 && x < b + 3)) continue;
//     floating.push({ x, y: 2.4 + rnd() * 2.4, w: 4 + rnd() * 2 });
//   }
//   floating.push(
//     { x: length + 5, y: 3, w: 5 },
//     { x: length + arenaW / 2, y: 5, w: 4 },
//     { x: end - 5, y: 3, w: 5 },
//   );
//   const platforms: Platform[] = [...sp.platforms, ...floating]; // le décor a déjà ses propres visuels
//   const platMat = new THREE.MeshStandardMaterial({ color: theme.plat });
//   for (const f of floating) {
//     const m = new THREE.Mesh(new THREE.BoxGeometry(f.w, 0.4, 3), platMat);
//     m.position.set(f.x, f.y - 0.2, 0);
//     m.castShadow = m.receiveShadow = true;
//     scene.add(m);
//   }

//   // Décor lointain (props) + astre
//   const decor = new THREE.Group();
//   scene.add(decor);
//   const propStep = Math.max(1.6, (end + 40) / 90); // jamais plus de ~90 décors lointains, même sur un très long niveau
//   for (let x = -15; x < end + 25; x += propStep + rnd() * 1.4) {
//     const p = makeProp(theme.prop, theme.propColor, rnd);
//     p.position.set(x, 0, -3 - rnd() * 15);
//     decor.add(p);
//   }
//   const orb = new THREE.Mesh(
//     new THREE.SphereGeometry(6, 24, 16),
//     new THREE.MeshBasicMaterial({ color: theme.sun, fog: false }),
//   );
//   orb.position.set(end / 2, 14, -45);
//   decor.add(orb);

//   // Particules d'ambiance (pluie, poussière, pétales…) qui suivent la caméra
//   let ambient: ((dt: number, camX: number) => void) | null = null;
//   if (theme.fx) {
//     const f = FX[theme.fx],
//       N = 220;
//     const ox = new Float32Array(N),
//       oy = new Float32Array(N),
//       oz = new Float32Array(N);
//     for (let i = 0; i < N; i++) {
//       ox[i] = (rnd() - 0.5) * 48;
//       oy[i] = rnd() * 14;
//       oz[i] = -8 + rnd() * 14;
//     }
//     const pos = new Float32Array(N * 3);
//     const geo = new THREE.BufferGeometry();
//     geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
//     const pts = new THREE.Points(
//       geo,
//       new THREE.PointsMaterial({
//         color: f.color,
//         size: f.size,
//         sizeAttenuation: true,
//       }),
//     );
//     pts.frustumCulled = false;
//     scene.add(pts);
//     ambient = (dt, camX) => {
//       for (let i = 0; i < N; i++) {
//         ox[i] += f.vx * dt;
//         oy[i] += f.vy * dt;
//         if (ox[i] > 24) ox[i] -= 48;
//         if (ox[i] < -24) ox[i] += 48;
//         if (oy[i] > 14) oy[i] -= 14;
//         if (oy[i] < 0) oy[i] += 14;
//         pos[i * 3] = camX + ox[i];
//         pos[i * 3 + 1] = oy[i];
//         pos[i * 3 + 2] = oz[i];
//       }
//       geo.attributes.position.needsUpdate = true;
//     };
//   }

//   return {
//     scene,
//     platforms,
//     pits: sp.pits,
//     pieces: sp.pieces,
//     // setStrip: (on, tint) => {
//     //   for (const m of groundParts) { m.scale.z = on ? 12 / 40 : 1; m.position.z = on ? 2 : -12 }
//     //   sp.setStrip(on)
//     //   groundMat.color.set(theme.ground)
//     //   if (on && tint) groundMat.color.lerp(tint, 0.65)
//     // },
//     setStrip: (on, tint) => {
//       for (const m of groundParts) {
//         m.scale.z = on ? 2 / 40 : 1;
//         m.position.z = on ? 0 : -12;
//       }

//       sp.setStrip(on);

//       groundMat.color.set(theme.ground);

//       if (on && tint) {
//         groundMat.color.lerp(tint, 0.65);
//       }
//     },
//     sun,
//     length,
//     arena: { x0: length, x1: end },
//     fogFar,
//     decor,
//     update: (dt, camX) => {
//       sp.update(dt);
//       ambient?.(dt, camX);
//     },
//   };
// }



import * as THREE from "three";
import type { Platform } from "./config";
import type { FxKind, PropKind, Theme } from "./levels";
import { buildSetPieces, type Pit } from "./setpieces";

export interface World {
  scene: THREE.Scene;
  platforms: Platform[];
  pieces: { kind: string; platforms: Platform[]; x: number }[];
  /** Fond peint affiché : le sol se réduit à une bande étroite (pour laisser voir le décor peint) et prend la teinte du bas de l'image. */
  setStrip(on: boolean, tint?: THREE.Color | null): void;
  pits: Pit[]; // étangs : trous dans le sol (tomber = perdre un cœur)
  sun: THREE.DirectionalLight;
  length: number;
  arena: { x0: number; x1: number };
  fogFar: number;
  decor: THREE.Group; // props + astre : masqués quand des images de fond existent
  update(dt: number, camX: number): void;
}

function mulberry32(a: number) {
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function makeProp(
  kind: PropKind,
  color: number,
  r: () => number,
): THREE.Object3D {
  const g = new THREE.Group();
  const mat = new THREE.MeshStandardMaterial({ color, roughness: 0.9 });
  const glow = new THREE.MeshBasicMaterial({ color });
  const add = (
    geo: THREE.BufferGeometry,
    y: number,
    m: THREE.Material = mat,
    x = 0,
    z = 0,
  ) => {
    const o = new THREE.Mesh(geo, m);
    o.position.set(x, y, z);
    g.add(o);
    return o;
  };
  switch (kind) {
    case "bamboo":
      add(new THREE.CylinderGeometry(0.14, 0.16, 16, 6), 8);
      break;
    case "dunes":
      add(new THREE.SphereGeometry(1, 16, 10), 0).scale.set(
        6 + r() * 6,
        1.5 + r() * 2,
        4,
      );
      break;
    case "cave": {
      const h = 3 + r() * 5;
      add(new THREE.ConeGeometry(0.8, h, 6), 15 - h / 2).rotation.x = Math.PI;
      add(new THREE.ConeGeometry(0.9, h * 0.8, 6), h * 0.4, mat, 2);
      break;
    }
    case "acid": {
      const h = 6 + r() * 8;
      add(new THREE.BoxGeometry(1.6, h, 1.6), h / 2);
      add(new THREE.BoxGeometry(1.7, 0.3, 1.7), h, glow);
      break;
    }
    case "graves":
      add(new THREE.BoxGeometry(0.9, 1.5, 0.3), 0.75);
      add(new THREE.BoxGeometry(0.2, 1.2, 0.2), 0.6, mat, 3);
      add(new THREE.BoxGeometry(0.8, 0.2, 0.2), 0.9, mat, 3);
      break;
    case "dreams": {
      const s = 0.5 + r() * 1.6,
        y = 3 + r() * 9;
      add(new THREE.SphereGeometry(s, 12, 10), y, glow);
      add(new THREE.TorusGeometry(s * 1.7, 0.06, 6, 24), y, mat).rotation.x =
        1.2;
      break;
    }
    case "temple":
      add(new THREE.CylinderGeometry(0.6, 0.7, 10, 10), 5);
      add(new THREE.BoxGeometry(3, 0.4, 3), 10.2, glow);
      break;
    case "ruins": {
      const h = 2 + r() * 5;
      add(new THREE.CylinderGeometry(0.6, 0.7, h, 8), h / 2);
      add(new THREE.BoxGeometry(1.4, 0.8, 1.4), 0.4, mat, 2);
      break;
    }
    case "western":
      add(new THREE.CylinderGeometry(0.35, 0.4, 4, 8), 2);
      add(new THREE.CylinderGeometry(0.2, 0.2, 1.4, 6), 2.6, mat, 0.7);
      add(new THREE.CylinderGeometry(0.2, 0.2, 1.1, 6), 2.2, mat, -0.7);
      break;
    case "shrine":
      add(new THREE.CylinderGeometry(0.3, 0.3, 7, 8), 3.5, mat, -2);
      add(new THREE.CylinderGeometry(0.3, 0.3, 7, 8), 3.5, mat, 2);
      add(new THREE.BoxGeometry(6, 0.5, 0.6), 7);
      add(new THREE.BoxGeometry(5, 0.3, 0.4), 5.8);
      break;
    case "neon": {
      const h = 6 + r() * 9;
      add(
        new THREE.BoxGeometry(0.3, h, 0.3),
        h / 2,
        new THREE.MeshBasicMaterial({
          color: new THREE.Color().setHSL(r(), 0.9, 0.6),
        }),
      );
      break;
    }
    case "pumpkins":
      add(new THREE.SphereGeometry(1, 12, 10), 0.9).scale.set(1.2, 1, 1.2);
      add(
        new THREE.CylinderGeometry(0.12, 0.15, 0.5, 6),
        2,
        new THREE.MeshStandardMaterial({ color: 0x2f5d2a }),
      );
      break;
  }
  return g;
}

const FX: Record<
  FxKind,
  { color: number; size: number; vx: number; vy: number }
> = {
  rain: { color: 0xaaff77, size: 0.12, vx: -2, vy: -16 },
  snow: { color: 0xffffff, size: 0.12, vx: 0.4, vy: -1.4 },
  dust: { color: 0xe8c98a, size: 0.1, vx: 7, vy: 0 },
  sparks: { color: 0xffb066, size: 0.1, vx: 0.3, vy: 1.6 },
  petals: { color: 0xffb7d5, size: 0.14, vx: -1.5, vy: -1.2 },
  bubbles: { color: 0xbfa8ff, size: 0.15, vx: 0.2, vy: 1 },
};

export function buildWorld(
  theme: Theme,
  length: number,
  arenaW: number,
  seed: number,
): World {
  const rnd = mulberry32(seed);
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(theme.sky);
  const fogFar = 60;
  scene.fog = new THREE.Fog(theme.fog, 18, fogFar);

  scene.add(new THREE.HemisphereLight(0xcfcaff, theme.ground, 0.95));
  const sun = new THREE.DirectionalLight(theme.sun, 1.1);
  sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024);
  Object.assign(sun.shadow.camera, {
    left: -14,
    right: 14,
    top: 10,
    bottom: -6,
    far: 40,
  });
  scene.add(sun, sun.target);

  const end = length + arenaW;
  // Décors jouables (maisons, arbres, rochers, étangs, herbe) : générés d'abord car les étangs découpent le sol
  const sp = buildSetPieces(scene, theme.prop, length, arenaW, rnd);

  // Sol en morceaux : un trou à chaque étang
  const groundMat = new THREE.MeshStandardMaterial({ color: theme.ground });
  const cuts = [...sp.pits].sort((a, b) => a.x0 - b.x0);
  const groundParts: THREE.Mesh[] = [];
  let gx = -30;
  for (const seg of [
    ...cuts.map((p) => [p.x0, p.x1] as [number, number]),
    [end + 60, end + 60] as [number, number],
  ]) {
    if (seg[0] - gx > 0.01) {
      const part = new THREE.Mesh(
        new THREE.BoxGeometry(seg[0] - gx, 2, 40),
        groundMat,
      );
      part.position.set((gx + seg[0]) / 2, -1, -12);
      part.receiveShadow = true;
      part.visible = false;
      scene.add(part);
      groundParts.push(part);
    }
    gx = seg[1];
  }

  // Plateformes flottantes (toujours les mêmes pour un niveau donné), en évitant les zones de décor
  const floating: Platform[] = [];
  for (let x = 12; x < length - 10; x += 11 + rnd() * 7) {
    if (sp.occupied.some(([a, b]) => x > a - 3 && x < b + 3)) continue;
    floating.push({ x, y: 2.4 + rnd() * 2.4, w: 4 + rnd() * 2 });
  }
  floating.push(
    { x: length + 5, y: 3, w: 5 },
    { x: length + arenaW / 2, y: 5, w: 4 },
    { x: end - 5, y: 3, w: 5 },
  );
  const platforms: Platform[] = [...sp.platforms, ...floating]; // le décor a déjà ses propres visuels
  const platMat = new THREE.MeshStandardMaterial({ color: theme.plat });
  for (const f of floating) {
    const m = new THREE.Mesh(new THREE.BoxGeometry(f.w, 0.4, 3), platMat);
    m.position.set(f.x, f.y - 0.2, 0);
    m.castShadow = m.receiveShadow = true;
    scene.add(m);
  }

  // Décor lointain (props) + astre
  const decor = new THREE.Group();
  scene.add(decor);
  const propStep = Math.max(1.6, (end + 40) / 90); // jamais plus de ~90 décors lointains, même sur un très long niveau
  for (let x = -15; x < end + 25; x += propStep + rnd() * 1.4) {
    const p = makeProp(theme.prop, theme.propColor, rnd);
    p.position.set(x, 0, -3 - rnd() * 15);
    decor.add(p);
  }
  const orb = new THREE.Mesh(
    new THREE.SphereGeometry(6, 24, 16),
    new THREE.MeshBasicMaterial({ color: theme.sun, fog: false }),
  );
  orb.position.set(end / 2, 14, -45);
  decor.add(orb);

  // Particules d'ambiance (pluie, poussière, pétales…) qui suivent la caméra
  let ambient: ((dt: number, camX: number) => void) | null = null;
  if (theme.fx) {
    const f = FX[theme.fx],
      N = 220;
    const ox = new Float32Array(N),
      oy = new Float32Array(N),
      oz = new Float32Array(N);
    for (let i = 0; i < N; i++) {
      ox[i] = (rnd() - 0.5) * 48;
      oy[i] = rnd() * 14;
      oz[i] = -8 + rnd() * 14;
    }
    const pos = new Float32Array(N * 3);
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    const pts = new THREE.Points(
      geo,
      new THREE.PointsMaterial({
        color: f.color,
        size: f.size,
        sizeAttenuation: true,
      }),
    );
    pts.frustumCulled = false;
    scene.add(pts);
    ambient = (dt, camX) => {
      for (let i = 0; i < N; i++) {
        ox[i] += f.vx * dt;
        oy[i] += f.vy * dt;
        if (ox[i] > 24) ox[i] -= 48;
        if (ox[i] < -24) ox[i] += 48;
        if (oy[i] > 14) oy[i] -= 14;
        if (oy[i] < 0) oy[i] += 14;
        pos[i * 3] = camX + ox[i];
        pos[i * 3 + 1] = oy[i];
        pos[i * 3 + 2] = oz[i];
      }
      geo.attributes.position.needsUpdate = true;
    };
  }

  return {
    scene,
    platforms,
    pits: sp.pits,
    pieces: sp.pieces,
    setStrip: (on, tint) => {
      for (const m of groundParts) {
        m.scale.z = on ? 12 / 40 : 1;
        m.position.z = on ? 2 : -12;
      }
      sp.setStrip(on);
      groundMat.color.set(theme.ground);
      if (on && tint) groundMat.color.lerp(tint, 0.65);
    },
    sun,
    length,
    arena: { x0: length, x1: end },
    fogFar,
    decor,
    update: (dt, camX) => {
      sp.update(dt);
      ambient?.(dt, camX);
    },
  };
}
