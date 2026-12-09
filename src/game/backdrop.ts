

import * as THREE from "three";
import { BASE } from "./config";

// Fonds peints en couches (parallaxe) + effets animés par le code.
// Les images se déposent dans public/backgrounds/.

export interface LayerSpec {
  name: string;
  alt?: string;
  role: "bg" | "mid" | "fg";
  z: number;
  speed: number;
  sway?: number;
  anchorY?: number;

  // Réglages indépendants de chaque couche.
  // offsetX / offsetY sont des fractions du cadre visible.
  scale?: number;
  offsetX?: number;
  offsetY?: number;
}

export interface FxSpec {
  mist?: number | "auto";
  leaves?: number | "auto";
  rays?: boolean;
}

export interface LoadResult {
  bg: boolean;
  mid: boolean;
  fg: boolean;
  any: boolean;
}

const EXTS = ["png", "jpg", "jpeg", "webp"];

export async function findImage(
  name: string,
  dir = "backgrounds",
): Promise<string | null> {
  const names = [
    name,
    name.replace(/^level(\d+)/, "level-$1").replace(/_/g, "-"),
  ];

  for (const n of names) {
    for (const e of EXTS) {
      const url = `${BASE}${dir}/${n}.${e}`;

      try {
        const r = await fetch(url, { method: "HEAD" });

        if (r.ok && (r.headers.get("content-type") || "").startsWith("image")) {
          return url;
        }
      } catch {
        // On essaie l'extension suivante.
      }
    }
  }

  return null;
}

function canvasTex(
  w: number,
  h: number,
  draw: (c: CanvasRenderingContext2D) => void,
) {
  const cv = document.createElement("canvas");
  cv.width = w;
  cv.height = h;

  draw(cv.getContext("2d")!);

  const t = new THREE.CanvasTexture(cv);
  t.colorSpace = THREE.SRGBColorSpace;

  return t;
}

interface Layer {
  mesh: THREE.Mesh;
  tex: THREE.Texture;
  spec: LayerSpec;
  ia: number;
}

export class Backdrop {
  readonly group = new THREE.Group();

  private layers: Layer[] = [];
  private mists: THREE.Mesh[] = [];
  private rays: THREE.Mesh[] = [];

  private leaves: {
    pts: THREE.Points;
    ox: Float32Array;
    oy: Float32Array;
    oz: Float32Array;
    pos: Float32Array;
  } | null = null;

  private dead = false;

  avg: THREE.Color | null = null;
  groundTint: THREE.Color | null = null;

  /** scroll = true : niveaux. false : menu. */
  constructor(
    scene: THREE.Scene,
    private camera: THREE.PerspectiveCamera,
    private scroll: boolean,
  ) {
    scene.add(this.group);
  }

  async load(specs: LayerSpec[], fx: FxSpec = {}): Promise<LoadResult> {
    const res: LoadResult = {
      bg: false,
      mid: false,
      fg: false,
      any: false,
    };

    await Promise.all(
      specs.map(async (s) => {
        const url =
          (await findImage(s.name)) ?? (s.alt ? await findImage(s.alt) : null);

        if (!url || this.dead) return;

        const tex = await new THREE.TextureLoader().loadAsync(url);

        if (this.dead) {
          tex.dispose();
          return;
        }

        tex.colorSpace = THREE.SRGBColorSpace;

        if (this.scroll) {
          tex.wrapS = THREE.RepeatWrapping;
        }

        const mesh = new THREE.Mesh(
          new THREE.PlaneGeometry(1, 1),
          new THREE.MeshBasicMaterial({
            map: tex,
            transparent: true,
            depthWrite: false,
            fog: false,
            toneMapped: false,
          }),
        );

        this.group.add(mesh);

        this.layers.push({
          mesh,
          tex,
          spec: s,
          ia: tex.image.width / tex.image.height,
        });

        if (s.role === "bg") {
          this.avg = this.average(tex.image);
          this.groundTint = this.average(tex.image, 0.82, 1);
        }

        res[s.role] = true;
        res.any = true;
      }),
    );

    if (!this.dead) this.initFx(fx);

    return res;
  }

  private average(img: unknown, from = 0, to = 1): THREE.Color | null {
    try {
      const cv = document.createElement("canvas");
      cv.width = cv.height = 16;

      const c = cv.getContext("2d")!;

      const src = img as CanvasImageSource & {
        width: number;
        height: number;
      };

      c.drawImage(
        src,
        0,
        src.height * from,
        src.width,
        src.height * (to - from),
        0,
        0,
        16,
        16,
      );

      const d = c.getImageData(0, 0, 16, 16).data;

      let r = 0;
      let g = 0;
      let b = 0;

      for (let i = 0; i < d.length; i += 4) {
        r += d[i];
        g += d[i + 1];
        b += d[i + 2];
      }

      const n = (d.length / 4) * 255;

      return new THREE.Color().setRGB(
        r / n,
        g / n,
        b / n,
        THREE.SRGBColorSpace,
      );
    } catch {
      return null;
    }
  }

  private initFx(fx: FxSpec) {
    const tint = (f: number | "auto" | undefined, k: number, dflt: number) =>
      f === "auto"
        ? this.avg
          ? this.avg
              .clone()
              .lerp(new THREE.Color(1, 1, 1), k)
              .getHex()
          : dflt
        : (f ?? dflt);

    // BRUME
    if (fx.mist !== undefined) {
      const glow = canvasTex(128, 128, (c) => {
        const g = c.createRadialGradient(64, 64, 0, 64, 64, 64);

        g.addColorStop(0, "rgba(255,255,255,1)");
        g.addColorStop(1, "rgba(255,255,255,0)");

        c.fillStyle = g;
        c.fillRect(0, 0, 128, 128);
      });

      for (const [z, y, w, o] of [
        [-6, 1, 40, 0.25],
        [-14, 1.8, 55, 0.28],
        [-26, 2.8, 70, 0.3],
      ]) {
        const m = new THREE.Mesh(
          new THREE.PlaneGeometry(w, 9),
          new THREE.MeshBasicMaterial({
            map: glow,
            color: tint(fx.mist, 0.55, 0xcfd4e0),
            transparent: true,
            opacity: o,
            depthWrite: false,
            fog: false,
          }),
        );

        m.position.set(0, y, z);
        this.group.add(m);
        this.mists.push(m);
      }
    }

    // FEUILLES
    if (fx.leaves !== undefined) {
      const N = 90;

      const ox = new Float32Array(N);
      const oy = new Float32Array(N);
      const oz = new Float32Array(N);
      const pos = new Float32Array(N * 3);

      for (let i = 0; i < N; i++) {
        ox[i] = (Math.random() - 0.5) * 32;
        oy[i] = Math.random() * 9;
        oz[i] = -6 + Math.random() * 9;
      }

      const g = new THREE.BufferGeometry();
      g.setAttribute("position", new THREE.BufferAttribute(pos, 3));

      const pts = new THREE.Points(
        g,
        new THREE.PointsMaterial({
          color: tint(fx.leaves, 0.8, 0xe8a060),
          size: 0.12,
          transparent: true,
          opacity: 0.9,
          fog: false,
        }),
      );

      pts.frustumCulled = false;
      this.group.add(pts);

      this.leaves = { pts, ox, oy, oz, pos };
    }

    // RAYONS LUMINEUX
    if (fx.rays) {
      const tex = canvasTex(8, 128, (c) => {
        const g = c.createLinearGradient(0, 0, 0, 128);

        g.addColorStop(0, "rgba(255,255,255,1)");
        g.addColorStop(1, "rgba(255,255,255,0)");

        c.fillStyle = g;
        c.fillRect(0, 0, 8, 128);
      });

      for (let i = 0; i < 3; i++) {
        const m = new THREE.Mesh(
          new THREE.PlaneGeometry(3 + i, 26),
          new THREE.MeshBasicMaterial({
            map: tex,
            color: this.avg ? tint("auto", 0.7, 0xfff0c0) : 0xfff0c0,
            transparent: true,
            opacity: 0.1,
            blending: THREE.AdditiveBlending,
            depthWrite: false,
            fog: false,
          }),
        );

        m.rotation.z = 0.45;
        this.rays.push(m);
        this.group.add(m);
      }
    }
  }

  /** camX/camY : position caméra ; lookY : hauteur visée. */
  update(dt: number, t: number, camX: number, camY: number, lookY: number) {
    const cam = this.camera;
    const tanH = Math.tan(THREE.MathUtils.degToRad(cam.fov / 2));

    this.layers.forEach((L, i) => {
      const s = L.spec;

      // Distance entre la caméra et le plan.
      const d = cam.position.z - s.z;

      if (d <= 0) return;

      // Cadre visible à la profondeur de cette couche.
      const h = 2 * d * tanH;
      const w = h * cam.aspect;

      // Cadre de référence commun aux trois images.
      // On conserve le ratio original de chaque image.
      const frameH = h * 1.12;
      const frameW = w * 1.12;

      // "Cover" : l'image recouvre le cadre sans être étirée.
      let W = Math.max(frameW, frameH * L.ia);
      let Hh = W / L.ia;

      // Échelle propre à la couche.
      const scale = s.scale ?? 1;

      W *= scale;
      Hh *= scale;

      L.mesh.scale.set(W, Hh, 1);

      // La caméra vise le plan de jeu en z = 0.
      // On projette le centre du fond sur cette même ligne de visée.
      const cy = camY + (lookY - camY) * (d / cam.position.z);

      // Décalages indépendants, exprimés en fractions du cadre.
      const offsetX = s.offsetX ?? 0;
      const offsetY = s.offsetY ?? 0;

      const xShift = offsetX * W;
      const yShift = offsetY * Hh;

      // En mode niveau, la texture défile.
      // La vitesse est relative à la largeur apparente du cadre.
      if (this.scroll) {
        L.tex.repeat.x = 1;
        L.tex.offset.x = (camX * s.speed) / W;
      }

      // Ancrage vertical historique du menu.
      const anchorShift = this.scroll
        ? 0
        : ((s.anchorY ?? 0.5) - 0.5) * Math.max(0, Hh - h * 1.04);

      const sway = this.scroll ? 0 : Math.sin(t * 0.12 + i * 2) * (s.sway ?? 0);

      L.mesh.position.set(camX + xShift + sway, cy + yShift + anchorShift, s.z);
    });

    // BRUME
    this.mists.forEach((m, i) => {
      m.position.x = camX + Math.sin(t * 0.05 + i * 1.7) * 6;
    });

    // FEUILLES
    const lv = this.leaves;

    if (lv) {
      for (let i = 0; i < lv.ox.length; i++) {
        lv.oy[i] -= (0.6 + (i % 5) * 0.15) * dt;

        lv.ox[i] += (Math.sin(t * 0.9 + i) * 0.4 - 0.3) * dt;

        if (lv.oy[i] < 0) lv.oy[i] = 9;
        if (lv.ox[i] < -16) lv.ox[i] += 32;

        lv.pos[i * 3] = camX + lv.ox[i];
        lv.pos[i * 3 + 1] = lv.oy[i];
        lv.pos[i * 3 + 2] = lv.oz[i];
      }

      lv.pts.geometry.attributes.position.needsUpdate = true;
    }

    // RAYONS LUMINEUX
    this.rays.forEach((m, i) => {
      m.position.set(camX - 7 + i * 4.5, 9, -8);
      (m.material as THREE.MeshBasicMaterial).opacity =
        0.08 + Math.sin(t * 0.6 + i * 1.5) * 0.04;
    });
  }

  dispose() {
    this.dead = true;

    this.group.parent?.remove(this.group);

    this.layers.forEach((L) => {
      L.tex.dispose();
      (L.mesh.material as THREE.Material).dispose();
      L.mesh.geometry.dispose();
    });

    this.layers = [];
    this.mists = [];
    this.rays = [];

    if (this.leaves) {
      this.leaves.pts.geometry.dispose();
      (this.leaves.pts.material as THREE.Material).dispose();
      this.leaves = null;
    }
  }
}

// import * as THREE from "three";
// import { BASE } from "./config";

// // Fonds peints en couches (parallaxe) + effets animés par le code (brume, feuilles, rayons de lumière).
// // Les images se déposent dans public/backgrounds/ : si elles existent elles sont utilisées, sinon rien ne change.

// export interface LayerSpec {
//   name: string; // nom du fichier SANS extension (png, jpg, jpeg ou webp acceptés)
//   alt?: string; // nom de repli si le premier est absent
//   role: "bg" | "mid" | "fg";
//   z: number; // profondeur (plus négatif = plus loin)
//   speed: number; // niveaux : vitesse de défilement (0 = fixe, 1 = même vitesse que le décor jouable)
//   sway?: number; // menu : légère dérive lente (en unités du monde)
//   anchorY?: number; // menu : si l'image est coupée en hauteur, 0 = on garde le haut, 1 = le bas (défaut 0.5)
// }
// // 'auto' = la couleur de l'effet est déduite de la couleur moyenne du fond (s'accorde à n'importe quelle image)
// export interface FxSpec {
//   mist?: number | "auto";
//   leaves?: number | "auto";
//   rays?: boolean;
// }
// export interface LoadResult {
//   bg: boolean;
//   mid: boolean;
//   fg: boolean;
//   any: boolean;
// }

// const EXTS = ["png", "jpg", "jpeg", "webp"];
// export async function findImage(
//   name: string,
//   dir = "backgrounds",
// ): Promise<string | null> {
//   // accepte les deux écritures : level01_bg  ou  level-01-bg
//   const names = [
//     name,
//     name.replace(/^level(\d+)/, "level-$1").replace(/_/g, "-"),
//   ];
//   for (const n of names)
//     for (const e of EXTS) {
//       const url = `${BASE}${dir}/${n}.${e}`;
//       try {
//         // Vite renvoie une page HTML (pas une 404) pour un fichier absent : on vérifie le type.
//         const r = await fetch(url, { method: "HEAD" });
//         if (r.ok && (r.headers.get("content-type") || "").startsWith("image"))
//           return url;
//       } catch {
//         /* on essaie l'extension suivante */
//       }
//     }
//   return null;
// }

// function canvasTex(
//   w: number,
//   h: number,
//   draw: (c: CanvasRenderingContext2D) => void,
// ) {
//   const cv = document.createElement("canvas");
//   cv.width = w;
//   cv.height = h;
//   draw(cv.getContext("2d")!);
//   const t = new THREE.CanvasTexture(cv);
//   t.colorSpace = THREE.SRGBColorSpace;
//   return t;
// }

// interface Layer {
//   mesh: THREE.Mesh;
//   tex: THREE.Texture;
//   spec: LayerSpec;
//   ia: number;
// }

// export class Backdrop {
//   readonly group = new THREE.Group();
//   private layers: Layer[] = [];
//   private mists: THREE.Mesh[] = [];
//   private rays: THREE.Mesh[] = [];
//   private leaves: {
//     pts: THREE.Points;
//     ox: Float32Array;
//     oy: Float32Array;
//     oz: Float32Array;
//     pos: Float32Array;
//   } | null = null;
//   private dead = false;
//   avg: THREE.Color | null = null; // couleur moyenne du fond (sert à accorder la lumière du héros)
//   groundTint: THREE.Color | null = null; // couleur moyenne du bas de l'image (sert à teinter le sol)

//   /** scroll = true : niveaux (les couches défilent avec la caméra). false : menu (couches fixes). */
//   constructor(
//     scene: THREE.Scene,
//     private camera: THREE.PerspectiveCamera,
//     private scroll: boolean,
//   ) {
//     scene.add(this.group);
//   }

//   async load(specs: LayerSpec[], fx: FxSpec = {}): Promise<LoadResult> {
//     const res: LoadResult = { bg: false, mid: false, fg: false, any: false };
//     await Promise.all(
//       specs.map(async (s) => {
//         const url =
//           (await findImage(s.name)) ?? (s.alt ? await findImage(s.alt) : null);
//         if (!url || this.dead) return;
//         const tex = await new THREE.TextureLoader().loadAsync(url);
//         if (this.dead) {
//           tex.dispose();
//           return;
//         }
//         tex.colorSpace = THREE.SRGBColorSpace;
//         if (this.scroll) tex.wrapS = THREE.RepeatWrapping;
//         const mesh = new THREE.Mesh(
//           new THREE.PlaneGeometry(1, 1),
//           new THREE.MeshBasicMaterial({
//             map: tex,
//             transparent: true,
//             depthWrite: false,
//             fog: false,
//             toneMapped: false,
//           }),
//         );
//         this.group.add(mesh);
//         this.layers.push({
//           mesh,
//           tex,
//           spec: s,
//           ia: tex.image.width / tex.image.height,
//         });
//         if (s.role === "bg") {
//           this.avg = this.average(tex.image);
//           this.groundTint = this.average(tex.image, 0.82, 1);
//         }
//         res[s.role] = true;
//         res.any = true;
//       }),
//     );
//     this.initFx(fx);
//     return res;
//   }

//   private average(img: unknown, from = 0, to = 1): THREE.Color | null {
//     try {
//       const cv = document.createElement("canvas");
//       cv.width = cv.height = 16;
//       const c = cv.getContext("2d")!;
//       const src = img as CanvasImageSource & { width: number; height: number };
//       c.drawImage(
//         src,
//         0,
//         src.height * from,
//         src.width,
//         src.height * (to - from),
//         0,
//         0,
//         16,
//         16,
//       );
//       const d = c.getImageData(0, 0, 16, 16).data;
//       let r = 0,
//         g = 0,
//         b = 0;
//       for (let i = 0; i < d.length; i += 4) {
//         r += d[i];
//         g += d[i + 1];
//         b += d[i + 2];
//       }
//       const n = (d.length / 4) * 255;
//       return new THREE.Color().setRGB(
//         r / n,
//         g / n,
//         b / n,
//         THREE.SRGBColorSpace,
//       );
//     } catch {
//       return null;
//     }
//   }

//   private initFx(fx: FxSpec) {
//     const tint = (f: number | "auto" | undefined, k: number, dflt: number) =>
//       f === "auto"
//         ? this.avg
//           ? this.avg
//               .clone()
//               .lerp(new THREE.Color(1, 1, 1), k)
//               .getHex()
//           : dflt
//         : (f ?? dflt);
//     if (fx.mist !== undefined) {
//       const glow = canvasTex(128, 128, (c) => {
//         const g = c.createRadialGradient(64, 64, 0, 64, 64, 64);
//         g.addColorStop(0, "rgba(255,255,255,1)");
//         g.addColorStop(1, "rgba(255,255,255,0)");
//         c.fillStyle = g;
//         c.fillRect(0, 0, 128, 128);
//       });
//       for (const [z, y, w, o] of [
//         [-6, 1, 40, 0.25],
//         [-14, 1.8, 55, 0.28],
//         [-26, 2.8, 70, 0.3],
//       ]) {
//         const m = new THREE.Mesh(
//           new THREE.PlaneGeometry(w, 9),
//           new THREE.MeshBasicMaterial({
//             map: glow,
//             color: tint(fx.mist, 0.55, 0xcfd4e0),
//             transparent: true,
//             opacity: o,
//             depthWrite: false,
//             fog: false,
//           }),
//         );
//         m.position.set(0, y, z);
//         this.group.add(m);
//         this.mists.push(m);
//       }
//     }
//     if (fx.leaves !== undefined) {
//       const N = 90,
//         ox = new Float32Array(N),
//         oy = new Float32Array(N),
//         oz = new Float32Array(N),
//         pos = new Float32Array(N * 3);
//       for (let i = 0; i < N; i++) {
//         ox[i] = (Math.random() - 0.5) * 32;
//         oy[i] = Math.random() * 9;
//         oz[i] = -6 + Math.random() * 9;
//       }
//       const g = new THREE.BufferGeometry();
//       g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
//       const pts = new THREE.Points(
//         g,
//         new THREE.PointsMaterial({
//           color: tint(fx.leaves, 0.8, 0xe8a060),
//           size: 0.12,
//           transparent: true,
//           opacity: 0.9,
//           fog: false,
//         }),
//       );
//       pts.frustumCulled = false;
//       this.group.add(pts);
//       this.leaves = { pts, ox, oy, oz, pos };
//     }
//     if (fx.rays) {
//       const tex = canvasTex(8, 128, (c) => {
//         const g = c.createLinearGradient(0, 0, 0, 128);
//         g.addColorStop(0, "rgba(255,255,255,1)");
//         g.addColorStop(1, "rgba(255,255,255,0)");
//         c.fillStyle = g;
//         c.fillRect(0, 0, 8, 128);
//       });
//       for (let i = 0; i < 3; i++) {
//         const m = new THREE.Mesh(
//           new THREE.PlaneGeometry(3 + i, 26),
//           new THREE.MeshBasicMaterial({
//             map: tex,
//             color: this.avg ? tint("auto", 0.7, 0xfff0c0) : 0xfff0c0,
//             transparent: true,
//             opacity: 0.1,
//             blending: THREE.AdditiveBlending,
//             depthWrite: false,
//             fog: false,
//           }),
//         );
//         m.rotation.z = 0.45;
//         this.rays.push(m);
//         this.group.add(m);
//       }
//     }
//   }

//   /** camX/camY : position de la caméra ; lookY : hauteur visée (pour centrer les couches). */
//   update(dt: number, t: number, camX: number, camY: number, lookY: number) {
//     const cam = this.camera;
//     const tanH = Math.tan(THREE.MathUtils.degToRad(cam.fov / 2));
//     this.layers.forEach((L, i) => {
//       const d = cam.position.z - L.spec.z;
//       const h = 2 * d * tanH,
//         w = h * cam.aspect;
//       const H = h * 1.12,
//         imgW = H * L.ia;
//       let W: number, Hh: number;
//       if (this.scroll) {
//         // la couche suit la caméra, c'est la texture qui défile (image à répéter horizontalement)
//         W = w * 1.12;
//         Hh = H;
//         L.tex.repeat.x = W / imgW;
//         L.tex.offset.x = (camX * L.spec.speed) / imgW;
//       } else if (imgW >= w * 1.12) {
//         W = imgW;
//         Hh = H;
//       } else {
//         W = w * 1.12;
//         Hh = W / L.ia;
//       } // "cover"
//       L.mesh.scale.set(W, Hh, 1);
//       const cy = camY + (lookY - camY) * (d / cam.position.z);
//       const yShift = this.scroll
//         ? 0
//         : ((L.spec.anchorY ?? 0.5) - 0.5) * Math.max(0, Hh - h * 1.04);
//       L.mesh.position.set(
//         this.scroll
//           ? camX
//           : cam.position.x + Math.sin(t * 0.12 + i * 2) * (L.spec.sway ?? 0),
//         cy + yShift,
//         L.spec.z,
//       );
//     });
//     this.mists.forEach((m, i) => {
//       m.position.x = camX + Math.sin(t * 0.05 + i * 1.7) * 6;
//     });
//     const lv = this.leaves;
//     if (lv) {
//       for (let i = 0; i < lv.ox.length; i++) {
//         lv.oy[i] -= (0.6 + (i % 5) * 0.15) * dt;
//         lv.ox[i] += (Math.sin(t * 0.9 + i) * 0.4 - 0.3) * dt;
//         if (lv.oy[i] < 0) lv.oy[i] = 9;
//         if (lv.ox[i] < -16) lv.ox[i] += 32;
//         lv.pos[i * 3] = camX + lv.ox[i];
//         lv.pos[i * 3 + 1] = lv.oy[i];
//         lv.pos[i * 3 + 2] = lv.oz[i];
//       }
//       lv.pts.geometry.attributes.position.needsUpdate = true;
//     }
//     this.rays.forEach((m, i) => {
//       m.position.set(camX - 7 + i * 4.5, 9, -8);
//       (m.material as THREE.MeshBasicMaterial).opacity =
//         0.08 + Math.sin(t * 0.6 + i * 1.5) * 0.04;
//     });
//   }

//   dispose() {
//     this.dead = true;
//     this.group.parent?.remove(this.group);
//     this.layers.forEach((L) => {
//       L.tex.dispose();
//       (L.mesh.material as THREE.Material).dispose();
//       L.mesh.geometry.dispose();
//     });
//   }
// }
