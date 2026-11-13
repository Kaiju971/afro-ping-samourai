// import * as THREE from "three";

// // Décor du menu : cour de sanctuaire japonais de nuit (lune rouge, chemin de pierre, torii dans la brume,
// // lanternes éteintes, piliers fendus, arbres tordus, éclairs bleu-vert sur rochers moussus).
// // Tout est fabriqué par le code (formes 3D + textures dessinées) : aucune image à fournir.

// function mulberry32(a: number) {
//   return () => {
//     a |= 0;
//     a = (a + 0x6d2b79f5) | 0;
//     let t = Math.imul(a ^ (a >>> 15), 1 | a);
//     t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
//     return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
//   };
// }

// const std = (color: number, extra: THREE.MeshStandardMaterialParameters = {}) =>
//   new THREE.MeshStandardMaterial({ color, roughness: 0.9, ...extra });

// function canvasTex(
//   w: number,
//   h: number,
//   draw: (c: CanvasRenderingContext2D) => void,
// ) {
//   const cv = document.createElement("canvas");
//   cv.width = w;
//   cv.height = h;
//   const ctx = cv.getContext("2d");
//   if (ctx) draw(ctx);
//   const t = new THREE.CanvasTexture(cv);
//   t.colorSpace = THREE.SRGBColorSpace;
//   return t;
// }

// function makeSky(scene: THREE.Object3D) {
//   const tex = canvasTex(4, 512, (c) => {
//     const g = c.createLinearGradient(0, 0, 0, 512);
//     const colorStops: [number, string][] = [
//       [0, "#0a0408"],
//       [0.4, "#1a0a14"],
//       [0.455, "#3a1220"],
//       [0.49, "#6a2230"],
//       [0.5, "#7a2a34"],
//       [0.55, "#14080e"],
//       [1, "#08040a"],
//     ];
//     for (const [t, col] of colorStops) {
//       g.addColorStop(t, col);
//     }
//     c.fillStyle = g;
//     c.fillRect(0, 0, 4, 512);
//   });

//   scene.add(
//     new THREE.Mesh(
//       new THREE.SphereGeometry(90, 32, 16),
//       new THREE.MeshBasicMaterial({
//         map: tex,
//         side: THREE.BackSide,
//         fog: false,
//         depthWrite: false,
//       }),
//     ),
//   );

//   const glow = canvasTex(128, 128, (c) => {
//     const g = c.createRadialGradient(64, 64, 0, 64, 64, 64);
//     g.addColorStop(0, "rgba(255,255,255,1)");
//     g.addColorStop(1, "rgba(255,255,255,0)");
//     c.fillStyle = g;
//     c.fillRect(0, 0, 128, 128);
//   });

//   // Lune de sang
//   const moon = new THREE.Mesh(
//     new THREE.SphereGeometry(4.2, 32, 20),
//     new THREE.MeshBasicMaterial({ color: 0xff5040, fog: false }),
//   );
//   moon.position.set(-11, 17, -70);

//   const halo = new THREE.Sprite(
//     new THREE.SpriteMaterial({
//       map: glow,
//       color: 0xff2a20,
//       transparent: true,
//       opacity: 0.65,
//       blending: THREE.AdditiveBlending,
//       depthWrite: false,
//       fog: false,
//     }),
//   );
//   halo.scale.set(34, 34, 1);
//   halo.position.copy(moon.position);

//   scene.add(moon, halo);
//   return glow;
// }

// function makeFarHills(scene: THREE.Object3D, r: () => number) {
//   for (let i = 0; i < 18; i++) {
//     const h = 7 + r() * 10;
//     const m = new THREE.Mesh(
//       new THREE.ConeGeometry(6 + r() * 6, h, 5),
//       std(0x1a0e18),
//     );
//     m.position.set(-80 + r() * 160, -1 + h / 2, -58 - r() * 18);
//     scene.add(m);
//   }
// }

// function makeGround(scene: THREE.Object3D, r: () => number) {
//   const earth = new THREE.Mesh(
//     new THREE.PlaneGeometry(240, 240),
//     std(0x141a14, { roughness: 1 }),
//   );
//   earth.rotation.x = -Math.PI / 2;
//   earth.position.set(0, 0, -60);
//   earth.receiveShadow = true;
//   scene.add(earth);

//   // Dalles de pierre fissurées et moussues
//   const tex = canvasTex(512, 512, (c) => {
//     c.fillStyle = "#16161c";
//     c.fillRect(0, 0, 512, 512);
//     for (let y = 0; y < 512; y += 64) {
//       let x = -((y / 64) % 2) * 40;
//       while (x < 512) {
//         const w = 70 + r() * 50;
//         const v = 60 + Math.floor(r() * 35);
//         c.fillStyle = `rgb(${v},${v},${v + 8})`;
//         c.fillRect(x + 3, y + 3, w - 6, 58);
//         x += w;
//       }
//     }
//     for (let i = 0; i < 140; i++) {
//       // mousse dans les joints
//       c.fillStyle = `rgba(${30 + r() * 30},${70 + r() * 50},${30 + r() * 20},0.35)`;
//       c.beginPath();
//       c.arc(r() * 512, r() * 512, 3 + r() * 10, 0, Math.PI * 2);
//       c.fill();
//     }
//     c.strokeStyle = "rgba(0,0,0,0.6)";
//     c.lineWidth = 2;
//     for (let i = 0; i < 12; i++) {
//       c.beginPath();
//       let x = r() * 512;
//       let y = r() * 512;
//       c.moveTo(x, y);
//       for (let k = 0; k < 5; k++) {
//         x += (r() - 0.5) * 50;
//         y += (r() - 0.5) * 50;
//         c.lineTo(x, y);
//       }
//       c.stroke();
//     }
//   });
//   tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
//   tex.repeat.set(2, 28);

//   const path = new THREE.Mesh(
//     new THREE.PlaneGeometry(9, 112),
//     new THREE.MeshStandardMaterial({ map: tex, roughness: 0.85 }),
//   );
//   path.rotation.x = -Math.PI / 2;
//   path.position.set(0, 0.01, -48);
//   path.receiveShadow = true;
//   scene.add(path);
// }

// function makeTorii() {
//   const g = new THREE.Group();
//   const red = std(0x8a1a16, { emissive: 0x1a0200 });
//   const dark = std(0x120a0a);

//   const box = (
//     w: number,
//     h: number,
//     d: number,
//     y: number,
//     m: THREE.Material,
//   ) => {
//     const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m);
//     o.position.y = y;
//     g.add(o);
//   };

//   for (const s of [-3.6, 3.6]) {
//     const p = new THREE.Mesh(
//       new THREE.CylinderGeometry(0.32, 0.38, 8, 12),
//       red,
//     );
//     p.position.set(s, 4, 0);
//     g.add(p);
//   }

//   box(10.4, 0.55, 0.95, 8.4, dark);
//   box(9.4, 0.35, 0.8, 7.85, red);
//   box(7.6, 0.35, 0.5, 6.3, red);
//   box(0.5, 1.3, 0.4, 7.05, dark);
//   return g;
// }

// function makeLantern(glowing = false) {
//   const g = new THREE.Group();
//   const stone = std(0x4a4a52);
//   const moss = std(0x2a3a2a);
//   const lamp = glowing
//     ? new THREE.MeshStandardMaterial({
//         color: 0xff3a2a,
//         emissive: 0xff2010,
//         emissiveIntensity: 1.6,
//       })
//     : std(0x3a3a42);

//   const add = (geo: THREE.BufferGeometry, y: number, m: THREE.Material) => {
//     const o = new THREE.Mesh(geo, m);
//     o.position.y = y;
//     o.castShadow = true;
//     g.add(o);
//     return o;
//   };

//   add(new THREE.BoxGeometry(1, 0.25, 1), 0.12, moss);
//   add(new THREE.CylinderGeometry(0.17, 0.22, 1.2, 8), 0.85, stone);
//   add(new THREE.BoxGeometry(0.75, 0.2, 0.75), 1.55, stone);
//   add(new THREE.BoxGeometry(0.55, 0.55, 0.55), 1.93, lamp);

//   const roof = add(new THREE.ConeGeometry(0.85, 0.5, 4), 2.45, stone);
//   roof.rotation.y = Math.PI / 4;

//   add(new THREE.SphereGeometry(0.14, 8, 6), 2.8, moss);
//   return g;
// }

// function makePillar(r: () => number) {
//   const g = new THREE.Group();
//   const stone = std(0x34343c);
//   const b = new THREE.Mesh(new THREE.BoxGeometry(1.3, 4.4, 1.3), stone);
//   b.position.y = 2.2;
//   b.castShadow = true;
//   g.add(b);

//   const top = new THREE.Mesh(new THREE.BoxGeometry(1.0, 0.8, 1.1), stone);
//   top.position.set(0.15, 4.7, 0);
//   top.rotation.set(0.1, 0.3, 0.18);
//   g.add(top);

//   const crack = new THREE.MeshBasicMaterial({ color: 0x3affd8 });
//   for (let i = 0; i < 2; i++) {
//     const c = new THREE.Mesh(
//       new THREE.BoxGeometry(0.05, 0.9 + r(), 0.04),
//       crack,
//     );
//     c.position.set(-0.3 + r() * 0.6, 1 + r() * 2.4, 0.67);
//     c.rotation.z = (r() - 0.5) * 0.7;
//     g.add(c);
//   }
//   return g;
// }

// function makeHall(side: number) {
//   const g = new THREE.Group();
//   const wood = std(0x2a1410);
//   const tile = std(0x1c1a22);

//   for (const z of [-2, -6, -10]) {
//     const p = new THREE.Mesh(
//       new THREE.CylinderGeometry(0.32, 0.36, 6, 8),
//       wood,
//     );
//     p.position.set(0, 3, z);
//     g.add(p);
//   }

//   const roof = new THREE.Mesh(new THREE.BoxGeometry(9, 0.5, 14), tile);
//   roof.position.set(-side * 1.5, 4.7, -6);
//   roof.rotation.z = side * 0.25;
//   g.add(roof);

//   const eave = new THREE.Mesh(new THREE.BoxGeometry(9.6, 0.18, 14.6), wood);
//   eave.position.set(-side * 1.5, 4.42, -6);
//   eave.rotation.z = side * 0.25;
//   g.add(eave);

//   return g;
// }

// function makeTree(r: () => number, size: number) {
//   const g = new THREE.Group();
//   const mat = std(0x1a1418, { roughness: 1 });

//   const grow = (
//     parent: THREE.Object3D,
//     len: number,
//     rad: number,
//     depth: number,
//   ) => {
//     const geo = new THREE.CylinderGeometry(rad * 0.62, rad, len, 6);
//     geo.translate(0, len / 2, 0);
//     const m = new THREE.Mesh(geo, mat);
//     parent.add(m);

//     if (depth <= 0) return;
//     const n = depth > 2 ? 2 : 2 + Math.floor(r() * 2);
//     for (let i = 0; i < n; i++) {
//       const c = new THREE.Group();
//       c.position.y = len * (0.65 + r() * 0.35);
//       c.rotation.set(
//         (r() - 0.5) * 1.1,
//         r() * Math.PI * 2,
//         (r() - 0.5) * 1.1 + (i % 2 ? 0.5 : -0.5),
//       );
//       m.add(c);
//       grow(c, len * (0.68 + r() * 0.14), rad * 0.62, depth - 1);
//     }
//   };

//   const base = new THREE.Group();
//   g.add(base);
//   grow(base, 3.4 * size, 0.5 * size, 4);
//   return g;
// }

// export function buildMenuDecor(root: THREE.Scene) {
//   const scene = new THREE.Group();
//   root.add(scene);

//   const r = mulberry32(33);
//   const glow = makeSky(scene);
//   makeFarHills(scene, r);
//   makeGround(scene, r);

//   const torii = makeTorii();
//   torii.position.set(0, 0, -38);
//   torii.scale.setScalar(2.4);
//   scene.add(torii);

//   const far = makeLantern(true);
//   far.position.set(3.2, 0, -26);
//   far.scale.setScalar(1.3);
//   scene.add(far);

//   // Allée de lanternes de pierre éteintes + piliers fendus
//   const lanternPositions: [number, number][] = [
//     [-4, 5.4],
//     [-12, 4.6],
//     [-21, 4.4],
//     [-31, 4.4],
//   ];
//   for (const [z, x] of lanternPositions) {
//     for (const s of [-1, 1]) {
//       const l = makeLantern();
//       l.position.set(s * x, 0, z);
//       l.scale.setScalar(1.2);
//       l.rotation.y = r() * 0.4;
//       scene.add(l);
//     }
//   }

//   for (const s of [-1, 1]) {
//     const p = makePillar(r);
//     p.position.set(s * 4.7, 0, -14);
//     scene.add(p);
//   }

//   for (const s of [-1, 1]) {
//     const h = makeHall(s);
//     h.position.set(s * 11, 0, 0);
//     scene.add(h);
//   }

//   const treeData: [number, number, number][] = [
//     [8, -13, 1.7],
//     [-9, -17, 1.5],
//     [-1, -34, 1.4],
//     [16, -24, 1.6],
//     [-20, -26, 1.5],
//   ];
//   for (const [x, z, sz] of treeData) {
//     const t = makeTree(r, sz);
//     t.position.set(x, 0, z);
//     scene.add(t);
//   }

//   // Rochers moussus + éclairs bleu-vert qui crépitent
//   const sparks: { line: THREE.Line; light: THREE.PointLight; seed: number }[] =
//     [];
//   const rockData: [number, number, number][] = [
//     [-4.2, 1.2, 0.9],
//     [4.6, 1.6, 0.8],
//     [-3.5, -8, 1.0],
//     [4.0, -17, 1.1],
//   ];
//   for (const [x, z, s] of rockData) {
//     const rock = new THREE.Mesh(
//       new THREE.DodecahedronGeometry(s, 0),
//       std(0x2a3a2a, { flatShading: true }),
//     );
//     rock.position.set(x, s * 0.5, z);
//     rock.rotation.set(r() * 3, r() * 3, r() * 3);
//     rock.castShadow = true;
//     scene.add(rock);

//     const pts: THREE.Vector3[] = [];
//     for (let k = 0; k < 7; k++) {
//       pts.push(
//         new THREE.Vector3(
//           x + (r() - 0.5) * 1.4,
//           s * (0.2 + k * 0.18) + r() * 0.2,
//           z + 0.4 + (r() - 0.5) * 0.4,
//         ),
//       );
//     }
//     const line = new THREE.Line(
//       new THREE.BufferGeometry().setFromPoints(pts),
//       new THREE.LineBasicMaterial({ color: 0x4affe0 }),
//     );
//     const light = new THREE.PointLight(0x2affd0, 14, 7, 2);
//     light.position.set(x, s + 0.3, z + 0.6);

//     scene.add(line, light);
//     sparks.push({ line, light, seed: r() * 10 });
//   }

//   // Brume épaisse, en couches
//   const mists: THREE.Mesh[] = [];
//   const mistData: [number, number, number, number][] = [
//     [-3, 0.8, 40, 0.3],
//     [-8, 1.2, 50, 0.32],
//     [-15, 1.6, 60, 0.34],
//     [-24, 2.4, 70, 0.38],
//     [-34, 3.2, 80, 0.4],
//   ];
//   for (const [z, y, w, o] of mistData) {
//     const m = new THREE.Mesh(
//       new THREE.PlaneGeometry(w, 9),
//       new THREE.MeshBasicMaterial({
//         map: glow,
//         color: 0xc08c96,
//         transparent: true,
//         opacity: o,
//         depthWrite: false,
//         fog: false,
//       }),
//     );
//     m.position.set(0, y, z);
//     scene.add(m);
//     mists.push(m);
//   }

//   return {
//     group: scene,
//     update(_dt: number, t: number, heroX: number) {
//       // Effet de parallaxe subtil sur la brume basé sur la position du héros (heroX)
//       mists.forEach((m, i) => {
//         const depthFactor = (i + 1) * 0.03;
//         m.position.x = Math.sin(t * 0.04 + i * 1.7) * 7 + heroX * depthFactor;
//       });

//       for (const s of sparks) {
//         // crépitement irrégulier
//         const on =
//           Math.sin(t * 31 + s.seed * 9) + Math.sin(t * 13 + s.seed) > 0.6;
//         s.line.visible = on;
//         s.light.intensity = on ? 18 + Math.sin(t * 60 + s.seed) * 8 : 3;
//       }
//     },
//   };
// }

import * as THREE from "three";

// Décor du menu : cour de sanctuaire japonais de nuit (lune rouge, chemin de pierre, torii dans la brume,
// lanternes éteintes, piliers fendus, arbres tordus, éclairs bleu-vert sur rochers moussus).
// Tout est fabriqué par le code (formes 3D + textures dessinées) : aucune image à fournir.

function mulberry32(a: number) {
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const std = (color: number, extra: THREE.MeshStandardMaterialParameters = {}) =>
  new THREE.MeshStandardMaterial({ color, roughness: 0.9, ...extra });

function canvasTex(
  w: number,
  h: number,
  draw: (c: CanvasRenderingContext2D) => void,
) {
  const cv = document.createElement("canvas");
  cv.width = w;
  cv.height = h;
  const ctx = cv.getContext("2d");
  if (ctx) draw(ctx);
  const t = new THREE.CanvasTexture(cv);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

function makeSky(scene: THREE.Object3D) {
  const tex = canvasTex(4, 512, (c) => {
    const g = c.createLinearGradient(0, 0, 0, 512);
    const colorStops: [number, string][] = [
      [0, "#0a0408"],
      [0.4, "#1a0a14"],
      [0.455, "#3a1220"],
      [0.49, "#6a2230"],
      [0.5, "#7a2a34"],
      [0.55, "#14080e"],
      [1, "#08040a"],
    ];
    for (const [t, col] of colorStops) {
      g.addColorStop(t, col);
    }
    c.fillStyle = g;
    c.fillRect(0, 0, 4, 512);
  });

  scene.add(
    new THREE.Mesh(
      new THREE.SphereGeometry(90, 32, 16),
      new THREE.MeshBasicMaterial({
        map: tex,
        side: THREE.BackSide,
        fog: false,
        depthWrite: false,
      }),
    ),
  );

  const glow = canvasTex(128, 128, (c) => {
    const g = c.createRadialGradient(64, 64, 0, 64, 64, 64);
    g.addColorStop(0, "rgba(255,255,255,1)");
    g.addColorStop(1, "rgba(255,255,255,0)");
    c.fillStyle = g;
    c.fillRect(0, 0, 128, 128);
  });

  // Lune de sang
  const moon = new THREE.Mesh(
    new THREE.SphereGeometry(4.2, 32, 20),
    new THREE.MeshBasicMaterial({ color: 0xff5040, fog: false }),
  );
  moon.position.set(-11, 17, -70);

  const halo = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: glow,
      color: 0xff2a20,
      transparent: true,
      opacity: 0.65,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      fog: false,
    }),
  );
  halo.scale.set(34, 34, 1);
  halo.position.copy(moon.position);

  scene.add(moon, halo);
  return glow;
}

function makeFarHills(scene: THREE.Object3D, r: () => number) {
  for (let i = 0; i < 18; i++) {
    const h = 7 + r() * 10;
    const m = new THREE.Mesh(
      new THREE.ConeGeometry(6 + r() * 6, h, 5),
      std(0x1a0e18),
    );
    m.position.set(-80 + r() * 160, -1 + h / 2, -58 - r() * 18);
    scene.add(m);
  }
}

function makeGround(scene: THREE.Object3D, r: () => number) {
  const earth = new THREE.Mesh(
    new THREE.PlaneGeometry(240, 240),
    std(0x141a14, { roughness: 1 }),
  );
  earth.rotation.x = -Math.PI / 2;
  earth.position.set(0, 0, -60);
  earth.receiveShadow = true;
  scene.add(earth);

  // Dalles de pierre fissurées et moussues
  const tex = canvasTex(512, 512, (c) => {
    c.fillStyle = "#16161c";
    c.fillRect(0, 0, 512, 512);
    for (let y = 0; y < 512; y += 64) {
      let x = -((y / 64) % 2) * 40;
      while (x < 512) {
        const w = 70 + r() * 50;
        const v = 60 + Math.floor(r() * 35);
        c.fillStyle = `rgb(${v},${v},${v + 8})`;
        c.fillRect(x + 3, y + 3, w - 6, 58);
        x += w;
      }
    }
    for (let i = 0; i < 140; i++) {
      // mousse dans les joints
      c.fillStyle = `rgba(${30 + r() * 30},${70 + r() * 50},${30 + r() * 20},0.35)`;
      c.beginPath();
      c.arc(r() * 512, r() * 512, 3 + r() * 10, 0, Math.PI * 2);
      c.fill();
    }
    c.strokeStyle = "rgba(0,0,0,0.6)";
    c.lineWidth = 2;
    for (let i = 0; i < 12; i++) {
      c.beginPath();
      let x = r() * 512;
      let y = r() * 512;
      c.moveTo(x, y);
      for (let k = 0; k < 5; k++) {
        x += (r() - 0.5) * 50;
        y += (r() - 0.5) * 50;
        c.lineTo(x, y);
      }
      c.stroke();
    }
  });
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2, 28);

  const path = new THREE.Mesh(
    new THREE.PlaneGeometry(9, 112),
    new THREE.MeshStandardMaterial({ map: tex, roughness: 0.85 }),
  );
  path.rotation.x = -Math.PI / 2;
  path.position.set(0, 0.01, -48);
  path.receiveShadow = true;
  scene.add(path);
}

function makeTorii() {
  const g = new THREE.Group();
  const red = std(0x8a1a16, { emissive: 0x1a0200 });
  const dark = std(0x120a0a);

  const box = (
    w: number,
    h: number,
    d: number,
    y: number,
    m: THREE.Material,
  ) => {
    const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m);
    o.position.y = y;
    g.add(o);
  };

  for (const s of [-3.6, 3.6]) {
    const p = new THREE.Mesh(
      new THREE.CylinderGeometry(0.32, 0.38, 8, 12),
      red,
    );
    p.position.set(s, 4, 0);
    g.add(p);
  }

  box(10.4, 0.55, 0.95, 8.4, dark);
  box(9.4, 0.35, 0.8, 7.85, red);
  box(7.6, 0.35, 0.5, 6.3, red);
  box(0.5, 1.3, 0.4, 7.05, dark);
  return g;
}

function makeLantern(glowing = false) {
  const g = new THREE.Group();
  const stone = std(0x4a4a52);
  const moss = std(0x2a3a2a);
  const lamp = glowing
    ? new THREE.MeshStandardMaterial({
        color: 0xff3a2a,
        emissive: 0xff2010,
        emissiveIntensity: 1.6,
      })
    : std(0x3a3a42);

  const add = (geo: THREE.BufferGeometry, y: number, m: THREE.Material) => {
    const o = new THREE.Mesh(geo, m);
    o.position.y = y;
    o.castShadow = true;
    g.add(o);
    return o;
  };

  add(new THREE.BoxGeometry(1, 0.25, 1), 0.12, moss);
  add(new THREE.CylinderGeometry(0.17, 0.22, 1.2, 8), 0.85, stone);
  add(new THREE.BoxGeometry(0.75, 0.2, 0.75), 1.55, stone);
  add(new THREE.BoxGeometry(0.55, 0.55, 0.55), 1.93, lamp);

  const roof = add(new THREE.ConeGeometry(0.85, 0.5, 4), 2.45, stone);
  roof.rotation.y = Math.PI / 4;

  add(new THREE.SphereGeometry(0.14, 8, 6), 2.8, moss);
  return g;
}

function makePillar(r: () => number) {
  const g = new THREE.Group();
  const stone = std(0x34343c);
  const b = new THREE.Mesh(new THREE.BoxGeometry(1.3, 4.4, 1.3), stone);
  b.position.y = 2.2;
  b.castShadow = true;
  g.add(b);

  const top = new THREE.Mesh(new THREE.BoxGeometry(1.0, 0.8, 1.1), stone);
  top.position.set(0.15, 4.7, 0);
  top.rotation.set(0.1, 0.3, 0.18);
  g.add(top);

  const crack = new THREE.MeshBasicMaterial({ color: 0x3affd8 });
  for (let i = 0; i < 2; i++) {
    const c = new THREE.Mesh(
      new THREE.BoxGeometry(0.05, 0.9 + r(), 0.04),
      crack,
    );
    c.position.set(-0.3 + r() * 0.6, 1 + r() * 2.4, 0.67);
    c.rotation.z = (r() - 0.5) * 0.7;
    g.add(c);
  }
  return g;
}

function makeHall(side: number) {
  const g = new THREE.Group();
  const wood = std(0x2a1410);
  const tile = std(0x1c1a22);

  for (const z of [-2, -6, -10]) {
    const p = new THREE.Mesh(
      new THREE.CylinderGeometry(0.32, 0.36, 6, 8),
      wood,
    );
    p.position.set(0, 3, z);
    g.add(p);
  }

  const roof = new THREE.Mesh(new THREE.BoxGeometry(9, 0.5, 14), tile);
  roof.position.set(-side * 1.5, 4.7, -6);
  roof.rotation.z = side * 0.25;
  g.add(roof);

  const eave = new THREE.Mesh(new THREE.BoxGeometry(9.6, 0.18, 14.6), wood);
  eave.position.set(-side * 1.5, 4.42, -6);
  eave.rotation.z = side * 0.25;
  g.add(eave);

  return g;
}

function makeTree(r: () => number, size: number) {
  const g = new THREE.Group();
  const mat = std(0x1a1418, { roughness: 1 });

  const grow = (
    parent: THREE.Object3D,
    len: number,
    rad: number,
    depth: number,
  ) => {
    const geo = new THREE.CylinderGeometry(rad * 0.62, rad, len, 6);
    geo.translate(0, len / 2, 0);
    const m = new THREE.Mesh(geo, mat);
    parent.add(m);

    if (depth <= 0) return;
    const n = depth > 2 ? 2 : 2 + Math.floor(r() * 2);
    for (let i = 0; i < n; i++) {
      const c = new THREE.Group();
      c.position.y = len * (0.65 + r() * 0.35);
      c.rotation.set(
        (r() - 0.5) * 1.1,
        r() * Math.PI * 2,
        (r() - 0.5) * 1.1 + (i % 2 ? 0.5 : -0.5),
      );
      m.add(c);
      grow(c, len * (0.68 + r() * 0.14), rad * 0.62, depth - 1);
    }
  };

  const base = new THREE.Group();
  g.add(base);
  grow(base, 3.4 * size, 0.5 * size, 4);
  return g;
}

export function buildMenuDecor(root: THREE.Scene) {
  const scene = new THREE.Group();
  root.add(scene);

  const r = mulberry32(33);
  const glow = makeSky(scene);
  makeFarHills(scene, r);
  makeGround(scene, r);

  const torii = makeTorii();
  torii.position.set(0, 0, -38);
  torii.scale.setScalar(2.4);
  scene.add(torii);

  const far = makeLantern(true);
  far.position.set(3.2, 0, -26);
  far.scale.setScalar(1.3);
  scene.add(far);

  // Allée de lanternes de pierre éteintes + piliers fendus
  const lanternPositions: [number, number][] = [
    [-4, 5.4],
    [-12, 4.6],
    [-21, 4.4],
    [-31, 4.4],
  ];
  for (const [z, x] of lanternPositions) {
    for (const s of [-1, 1]) {
      const l = makeLantern();
      l.position.set(s * x, 0, z);
      l.scale.setScalar(1.2);
      l.rotation.y = r() * 0.4;
      scene.add(l);
    }
  }

  for (const s of [-1, 1]) {
    const p = makePillar(r);
    p.position.set(s * 4.7, 0, -14);
    scene.add(p);
  }

  for (const s of [-1, 1]) {
    const h = makeHall(s);
    h.position.set(s * 11, 0, 0);
    scene.add(h);
  }

  const treeData: [number, number, number][] = [
    [8, -13, 1.7],
    [-9, -17, 1.5],
    [-1, -34, 1.4],
    [16, -24, 1.6],
    [-20, -26, 1.5],
  ];
  for (const [x, z, sz] of treeData) {
    const t = makeTree(r, sz);
    t.position.set(x, 0, z);
    scene.add(t);
  }

  // Rochers moussus + éclairs bleu-vert qui crépitent
  const sparks: { line: THREE.Line; light: THREE.PointLight; seed: number }[] =
    [];
  const rockData: [number, number, number][] = [
    [-4.2, 1.2, 0.9],
    [4.6, 1.6, 0.8],
    [-3.5, -8, 1.0],
    [4.0, -17, 1.1],
  ];
  for (const [x, z, s] of rockData) {
    const rock = new THREE.Mesh(
      new THREE.DodecahedronGeometry(s, 0),
      std(0x2a3a2a, { flatShading: true }),
    );
    rock.position.set(x, s * 0.5, z);
    rock.rotation.set(r() * 3, r() * 3, r() * 3);
    rock.castShadow = true;
    scene.add(rock);

    const pts: THREE.Vector3[] = [];
    for (let k = 0; k < 7; k++) {
      pts.push(
        new THREE.Vector3(
          x + (r() - 0.5) * 1.4,
          s * (0.2 + k * 0.18) + r() * 0.2,
          z + 0.4 + (r() - 0.5) * 0.4,
        ),
      );
    }
    const line = new THREE.Line(
      new THREE.BufferGeometry().setFromPoints(pts),
      new THREE.LineBasicMaterial({ color: 0x4affe0 }),
    );
    const light = new THREE.PointLight(0x2affd0, 14, 7, 2);
    light.position.set(x, s + 0.3, z + 0.6);

    scene.add(line, light);
    sparks.push({ line, light, seed: r() * 10 });
  }

  // Brume épaisse, en couches
  const mists: THREE.Mesh[] = [];
  const mistData: [number, number, number, number][] = [
    [-3, 0.8, 40, 0.3],
    [-8, 1.2, 50, 0.32],
    [-15, 1.6, 60, 0.34],
    [-24, 2.4, 70, 0.38],
    [-34, 3.2, 80, 0.4],
  ];
  for (const [z, y, w, o] of mistData) {
    const m = new THREE.Mesh(
      new THREE.PlaneGeometry(w, 9),
      new THREE.MeshBasicMaterial({
        map: glow,
        color: 0xc08c96,
        transparent: true,
        opacity: o,
        depthWrite: false,
        fog: false,
      }),
    );
    m.position.set(0, y, z);
    scene.add(m);
    mists.push(m);
  }

  return {
    group: scene,
    update(_dt: number, t: number, heroX: number) {
      // Effet de parallaxe subtil sur la brume basé sur la position du héros (heroX)
      mists.forEach((m, i) => {
        const depthFactor = (i + 1) * 0.03;
        m.position.x = Math.sin(t * 0.04 + i * 1.7) * 7 + heroX * depthFactor;
      });

      for (const s of sparks) {
        // crépitement irrégulier
        const on =
          Math.sin(t * 31 + s.seed * 9) + Math.sin(t * 13 + s.seed) > 0.6;
        s.line.visible = on;
        s.light.intensity = on ? 18 + Math.sin(t * 60 + s.seed) * 8 : 3;
      }
    },
  };
}