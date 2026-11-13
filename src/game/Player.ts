// // import * as THREE from "three";
// // import type { CharacterDef } from "./characters";
// // import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
// // import {
// //   ANIM_MODEL_URL,
// //    MODEL_URL,
// //   PHYS,
// //   type HitInfo,
// //   type Platform,
// //   type PlayerState,
// //   type SwordStats,
// // } from "./config";
// // import { Input } from "./input";
// // import { applyAfro } from "./afro";
// // import type { Effects } from "./Effects";

// // const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));
// // const NO_INPUT = new Input(); // entrées vides (joueur K.O.)

// // // Le modèle est chargé une seule fois, puis réutilisé d'un niveau à l'autre.
// // let modelPromise: Promise<THREE.Group> | null = null;
// // export function loadHeroModel() {
// //   modelPromise ??= (async () => {
// //     const res = await fetch(MODEL_URL);
// //     const buf = await res.arrayBuffer();
// //     if (new TextDecoder().decode(buf.slice(0, 4)) !== "glTF") {
// //       throw new Error(
// //         `Modèle introuvable : ${MODEL_URL}. Vérifie que le fichier est dans public/models/`,
// //       );
// //     }
// //     return (await new GLTFLoader().parseAsync(buf, "")).scene;
// //   })().catch((e) => {
// //     modelPromise = null;
// //     throw e;
// //   });
// //   return modelPromise;
// // }

// // // ---------- Modèle riggé + animations (lobby du menu) ----------
// // export interface HeroGLTF {
// //   scene: THREE.Group;
// //   animations: THREE.AnimationClip[];
// // }
// // let gltfPromise: Promise<HeroGLTF> | null = null;

// // /** Charge le modèle animé (si présent). Échec propre si le fichier n'existe pas. */
// // export function loadHeroGLTF(): Promise<HeroGLTF> {
// //   gltfPromise ??= (async () => {
// //     const res = await fetch(ANIM_MODEL_URL);
// //     if (!res.ok) throw new Error("no-anim-model");
// //     const buf = await res.arrayBuffer();
// //     if (new TextDecoder().decode(buf.slice(0, 4)) !== "glTF")
// //       throw new Error(`Modèle invalide : ${ANIM_MODEL_URL}`);
// //     const gltf = await new GLTFLoader().parseAsync(buf, "");
// //     return { scene: gltf.scene, animations: gltf.animations ?? [] };
// //   })().catch((e) => {
// //     gltfPromise = null;
// //     throw e;
// //   });
// //   return gltfPromise;
// // }

// // export class Player {
// //   private spriteMode = false;
// //   private blob: THREE.Mesh | null = null; // ombre portée sous un personnage en image
// //   readonly root = new THREE.Group(); // position + orientation (gauche/droite)
// //   private piv = new THREE.Group(); // déformations : inclinaison, écrasement, étirement
// //   private afro: THREE.Mesh | null = null;
// //   private afroVel = { y: 0, z: 0 };
// //   private platforms: Platform[] = [];
// //   private pits: { x0: number; x1: number }[] = [];
// //   private safe = { x: 2, y: 0 }; // dernier endroit sûr : on y revient après une chute à l'eau
// //   onFall: () => void = () => {};
// //   private fx!: Effects;

// //   x = 2;
// //   y = 0;
// //   vx = 0;
// //   vy = 0;
// //   face = 1;
// //   grounded = true;
// //   state: PlayerState = "idle";
// //   hp = 5;
// //   maxHp = 5;
// //   minX = -4;
// //   maxX = 999;
// //   sword: SwordStats = {
// //     id: "bokken",
// //     dmg: 1,
// //     reach: 2.2,
// //     speed: 1,
// //     color: 0xfff2c0,
// //     special: "none",
// //     takeMult: 1,
// //   };

// //   private invuln = 0;
// //   private jumps = 0;
// //   private coyote = 0;
// //   private atk = 0;
// //   private atkDur = 0.3;
// //   private hitIn = -1;
// //   private combo = 0;
// //   private comboWindow = 0;
// //   private dash = 0;
// //   private dashCd = 0;
// //   private land = 0;
// //   private parrying = false;
// //   private crouch = false;
// //   private faceAngle = Math.PI / 2;

// //   /** Appelé au moment précis où le sabre touche. Le Game décide quoi frapper. */
// //   onStrike: (h: HitInfo) => void = () => {};

// //   constructor() {
// //     this.root.add(this.piv);
// //   }

// //   get parry() {
// //     return this.parrying;
// //   }
// //   get dead() {
// //     return this.hp <= 0;
// //   }

// //   // Personnage en image : un plan qui fait toujours face à la caméra, animé comme le modèle 3D
// //   // (déformation, inclinaison, balancement de marche) et retourné selon la direction.
// //   private async loadSprite(char: CharacterDef) {
// //     const tex = await new THREE.TextureLoader().loadAsync(char.art);
// //     tex.colorSpace = THREE.SRGBColorSpace;
// //     tex.anisotropy = 4;
// //     const H = char.gameHeight;
// //     const ia = tex.image.width / tex.image.height;
// //     const geo = new THREE.PlaneGeometry(H * ia, H);
// //     geo.translate(0, H / 2, 0); // pieds posés au sol
// //     const mat = new THREE.MeshBasicMaterial({
// //       map: tex, transparent: true, alphaTest: 0.06, side: THREE.DoubleSide,
// //       toneMapped: false, color: 0xdcdce8, // légèrement assombri pour mieux se fondre dans les décors de nuit
// //     });
// //     this.piv.add(new THREE.Mesh(geo, mat));
// //     this.blob = new THREE.Mesh(
// //       new THREE.CircleGeometry(Math.min(H * ia * 0.3, 0.9), 20),
// //       new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.35, depthWrite: false }),
// //     );
// //     this.blob.rotation.x = -Math.PI / 2;
// //     this.root.add(this.blob);
// //     this.spriteMode = true;
// //   }

// //   /** Charge le personnage : modèle 3D (pingouin) ou image détourée (Yuma, Cassie). */
// //   async load(char?: CharacterDef) {
// //     if (char && char.kind === "sprite") return this.loadSprite(char);
// //     const model = await loadHeroModel();
// //     model.traverse((o) => {
// //       const m = o as THREE.Mesh;
// //       if (m.isMesh) {
// //         m.castShadow = true;
// //         const map = (m.material as THREE.MeshStandardMaterial).map;
// //         if (map) map.anisotropy = 4;
// //         if (o.name === "Ping_Afro") this.afro = m;
// //       }
// //     });
// //     model.scale.setScalar(0.95);
// //     this.piv.add(model);
// //   }

// //   /** Rattache le joueur à la scène du niveau en cours. */
// //   bind(
// //     scene: THREE.Scene,
// //     platforms: Platform[],
// //     fx: Effects,
// //     pits: { x0: number; x1: number }[] = [],
// //   ) {
// //     this.platforms = platforms;
// //     this.fx = fx;
// //     this.pits = pits;
// //     scene.add(this.root);
// //   }

// //   setAfroColor(hex: number) {
// //     if (this.afro) applyAfro(this.afro, hex);
// //   }

// //   reset() {
// //     Object.assign(this, {
// //       safe: { x: 2, y: 0 },
// //       x: 2,
// //       y: 0,
// //       vx: 0,
// //       vy: 0,
// //       face: 1,
// //       atk: 0,
// //       dash: 0,
// //       hitIn: -1,
// //       combo: 0,
// //       invuln: 0,
// //       hp: this.maxHp,
// //       minX: -4,
// //     });
// //   }

// //   /** Réapparition après une défaite : même endroit, pleine vie, courte invincibilité. */
// //   revive() {
// //     Object.assign(this, {
// //       hp: this.maxHp,
// //       invuln: 2.5,
// //       vx: 0,
// //       vy: 0,
// //       atk: 0,
// //       dash: 0,
// //       hitIn: -1,
// //     });
// //   }

// //   heal(n: number) {
// //     this.hp = Math.min(this.maxHp, this.hp + n);
// //   }

// //   /** Renvoie true si le coup a réellement touché (pas pendant les i-frames du dash). */
// //   hurt(dmg: number, fromX: number): boolean {
// //     if (this.invuln > 0 || this.dash > 0 || this.dead) return false;
// //     this.hp = Math.max(0, this.hp - Math.ceil(dmg * this.sword.takeMult));
// //     this.invuln = 1.3;
// //     this.vx = (this.x >= fromX ? 1 : -1) * 6;
// //     this.vy = 7;
// //     this.grounded = false;
// //     this.atk = 0;
// //     this.hitIn = -1;
// //     this.fx.burst(this.x, this.y + 1, 0xff4040, 10);
// //     return true;
// //   }

// //   update(dt: number, input: Input, t: number) {
// //     this.physics(dt, this.dead ? NO_INPUT : input);
// //     this.animate(dt, t);
// //   }

// //   // ---------- Physique et actions ----------
// //   private physics(dt: number, input: Input) {
// //     const dir = input.dir;
// //     this.dashCd -= dt;
// //     this.comboWindow -= dt;
// //     this.land -= dt;
// //     this.invuln -= dt;
// //     const free = this.atk <= 0 && this.dash <= 0;
// //     this.crouch = input.d && this.grounded && free;
// //     this.parrying = input.p && this.grounded && free;

// //     if (input.pressDash && this.dashCd <= 0 && !this.parrying) {
// //       this.dash = PHYS.dashTime;
// //       this.dashCd = PHYS.dashCooldown;
// //       this.atk = 0;
// //       this.hitIn = -1;
// //       if (dir) this.face = dir;
// //       this.fx.burst(this.x, 0.4, 0xcfc8ff, 6);
// //     }
// //     if (input.pressAtk && this.atk <= 0.1 && this.dash <= 0 && !this.parrying) {
// //       if (dir) this.face = dir;
// //       this.combo = this.comboWindow > 0 ? (this.combo % 3) + 1 : 1;
// //       this.atkDur = (this.combo === 3 ? 0.45 : 0.3) * this.sword.speed;
// //       this.atk = this.atkDur;
// //       this.hitIn = this.atkDur * 0.3;
// //       this.vx = this.face * (this.combo === 3 ? 8 : 5);
// //       this.fx.slash(this.combo, this.sword.color);
// //     }

// //     if (this.dash > 0) {
// //       this.dash -= dt;
// //       this.vx = this.face * PHYS.dash;
// //       this.vy = 0;
// //     } else {
// //       if (this.atk > 0) {
// //         this.atk -= dt;
// //         this.vx *= Math.pow(0.02, dt);
// //         if (this.hitIn > 0) {
// //           this.hitIn -= dt;
// //           if (this.hitIn <= 0) {
// //             this.hitIn = -1;
// //             this.strike();
// //           }
// //         }
// //         if (this.atk <= 0) this.comboWindow = 0.5;
// //       } else {
// //         const target = this.crouch || this.parrying ? 0 : dir * PHYS.run;
// //         this.vx +=
// //           (target - this.vx) * Math.min(1, (this.grounded ? 16 : 8) * dt);
// //         if (dir && !this.parrying) this.face = dir;
// //       }
// //       this.vy -= (input.j || this.vy < 0 ? PHYS.gravity : PHYS.gravityCut) * dt;
// //     }

// //     this.coyote = this.grounded ? 0.1 : this.coyote - dt;
// //     if (input.pressJump && !this.crouch && this.dash <= 0) {
// //       if (this.coyote > 0) {
// //         this.vy = PHYS.jump;
// //         this.jumps = 1;
// //         this.coyote = 0;
// //         this.grounded = false;
// //         this.fx.burst(this.x, this.y, 0xcfc8ff, 5);
// //       } else if (this.jumps < 2) {
// //         this.vy = PHYS.doubleJump;
// //         this.jumps = 2;
// //         this.fx.burst(this.x, this.y + 0.3, 0xffffff, 8);
// //       }
// //     }

// //     const prevY = this.y;
// //     this.x = clamp(this.x + this.vx * dt, this.minX, this.maxX);
// //     this.y += this.vy * dt;
// //     let on = false;
// //     const inPit = this.pits.some(
// //       (p) => this.x > p.x0 + 0.15 && this.x < p.x1 - 0.15,
// //     );
// //     if (this.y <= 0 && this.vy <= 0 && !inPit) {
// //       this.y = 0;
// //       on = true;
// //     } else
// //       for (const f of this.platforms) {
// //         if (
// //           this.vy <= 0 &&
// //           prevY >= f.y - 0.01 &&
// //           this.y <= f.y &&
// //           Math.abs(this.x - f.x) < f.w / 2 + 0.3
// //         ) {
// //           this.y = f.y;
// //           on = true;
// //           break;
// //         }
// //       }
// //     if (on) {
// //       if (!this.grounded && this.vy < -6) {
// //         this.land = 0.14;
// //         this.fx.burst(this.x, this.y, 0xcfc8ff, 6);
// //       }
// //       this.grounded = true;
// //       this.vy = 0;
// //       this.jumps = 0;
// //       if (!this.pits.some((p) => this.x > p.x0 - 1.2 && this.x < p.x1 + 1.2))
// //         this.safe = { x: this.x, y: this.y }; // pas au bord de l'eau
// //     } else this.grounded = false;
// //     if (this.y < -1.7 && !this.dead) this.fallIn();
// //   }

// //   /** Chute dans l'eau : on perd un cœur et on revient sur la dernière terre ferme. */
// //   private fallIn() {
// //     this.fx.burst(this.x, -0.2, 0x9ad8ff, 20);
// //     this.hp = Math.max(0, this.hp - Math.ceil(this.sword.takeMult));
// //     this.x = this.safe.x;
// //     this.y = this.safe.y;
// //     this.vx = 0;
// //     this.vy = 0;
// //     this.grounded = true;
// //     this.jumps = 0;
// //     this.invuln = 1.6;
// //     this.atk = 0;
// //     this.dash = 0;
// //     this.hitIn = -1;
// //     this.onFall();
// //   }

// //   private strike() {
// //     const s = this.sword;
// //     const c3 = this.combo === 3;
// //     let dmg = s.dmg * (c3 ? 1.5 : 1);
// //     if (s.special === "fire") dmg *= 1.25;
// //     this.onStrike({
// //       x: this.x,
// //       y: this.y,
// //       face: this.face,
// //       combo: this.combo,
// //       dmg,
// //       reach: s.reach * (c3 ? 1.2 : 1),
// //       heavy: s.special === "heavy",
// //       fire: s.special === "fire",
// //     });
// //   }

// //   // ---------- Animation procédurale (pas de squelette) ----------
// //   private animate(dt: number, t: number) {
// //     let sx = 1,
// //       sy = 1,
// //       rx = 0,
// //       rz = 0,
// //       by = 0,
// //       yaw = 0;
// //     const sp = Math.abs(this.vx);

// //     if (this.dead) {
// //       this.state = "dead";
// //       rz = 1.4;
// //       this.vx *= 0.9;
// //     } else if (this.dash > 0) {
// //       this.state = "dash";
// //       rx = 0.8;
// //       sx = 0.9;
// //       sy = 0.85;
// //     } else if (this.atk > 0) {
// //       this.state = "attack";
// //       const a = 1 - this.atk / this.atkDur;
// //       rx = 0.3;
// //       yaw =
// //         (this.combo === 1
// //           ? (a - 0.5) * 1.6
// //           : this.combo === 2
// //             ? (0.5 - a) * 1.6
// //             : a * Math.PI * 2) * this.face;
// //     } else if (this.parrying) {
// //       this.state = "parry";
// //       rx = -0.3;
// //       sy = 0.95;
// //     } else if (this.crouch) {
// //       this.state = "crouch";
// //       sy = 0.62;
// //       sx = 1.15;
// //     } else if (!this.grounded) {
// //       this.state = this.jumps > 1 ? "doubleJump" : "jump";
// //       sy = 1 + clamp(this.vy * 0.016, -0.12, 0.22);
// //       sx = 1 / Math.sqrt(sy);
// //       rx = clamp(-this.vy * 0.015, -0.25, 0.25);
// //     } else if (sp > 0.6) {
// //       this.state = "run";
// //       const ph = t * (9 + sp);
// //       rz = Math.sin(ph) * 0.13;
// //       by = Math.abs(Math.sin(ph)) * 0.09;
// //       rx = 0.1 + (0.12 * sp) / PHYS.run;
// //     } else {
// //       this.state = "idle";
// //       sy = 1 + Math.sin(t * 2.4) * 0.013;
// //     }

// //     if (this.land > 0) {
// //       const k = this.land / 0.14;
// //       sy *= 1 - 0.22 * k;
// //       sx *= 1 + 0.12 * k;
// //     }

// //     this.faceAngle +=
// //       ((this.face * Math.PI) / 2 - this.faceAngle) * Math.min(1, 18 * dt);
// //     this.root.position.set(this.x, this.y, 0);
// //     if (this.spriteMode) {
// //       this.root.rotation.y = 0; // l'image reste face caméra ; on la retourne selon la direction
// //       if (this.blob) {
// //         this.blob.position.y = 0.03 - this.y; // l'ombre reste au sol quand on saute
// //         this.blob.scale.setScalar(Math.max(0.4, 1 - this.y * 0.12));
// //       }
// //     } else this.root.rotation.y = this.faceAngle + yaw;
// //     this.root.visible = !(
// //       this.invuln > 0 &&
// //       !this.dead &&
// //       Math.floor(t * 20) % 2 === 0
// //     ); // clignote après un coup
// //     this.piv.position.y = by;
// //     if (this.spriteMode) {
// //       // en image : l'inclinaison vers l'avant devient une inclinaison latérale ; la vrille du 3e coup tourne l'image sur elle-même
// //       this.piv.rotation.set(0, yaw, rz - this.face * rx * 0.8);
// //       this.piv.scale.set(sx * this.face, sy, 1);
// //     } else {
// //       this.piv.rotation.set(rx, 0, rz);
// //       this.piv.scale.set(sx, sy, sx);
// //     }

// //     if (this.afro && dt > 0) {
// //       const v = this.afroVel;
// //       v.z +=
// //         ((-this.vx * this.face * 0.02 - this.afro.position.z) * 140 - v.z * 9) *
// //         dt;
// //       v.y += ((-this.vy * 0.012 - this.afro.position.y) * 140 - v.y * 9) * dt;
// //       this.afro.position.z += v.z * dt;
// //       this.afro.position.y += v.y * dt;
// //     }
// //   }
// // }
// import * as THREE from "three";
// import type { CharacterDef } from "./characters";
// import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
// import {
//   MODEL_URL,
//   ANIM_MODEL_URL,
//   WALK_ANIM_MODEL_URL,
//   PHYS,
//   type HitInfo,
//   type Platform,
//   type PlayerState,
//   type SwordStats,
// } from "./config";
// import { Input } from "./input";
// import { applyAfro } from "./afro";
// import type { Effects } from "./Effects";

// const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));
// const NO_INPUT = new Input();

// let modelPromise: Promise<{
//   [x: string]: any;
//   scene: THREE.Group;
//   animations: THREE.AnimationClip[];
// }> | null = null;

// /** Charge le modèle 3D principal et ses animations associées depuis les GLB */
// export function loadHeroModel() {
//   modelPromise ??= (async () => {
//     // Chargement du modèle de base
//     const res = await fetch(MODEL_URL);
//     const buf = await res.arrayBuffer();
//     if (new TextDecoder().decode(buf.slice(0, 4)) !== "glTF") {
//       throw new Error(`Modèle introuvable : ${MODEL_URL}`);
//     }
//     const mainGltf = await new GLTFLoader().parseAsync(buf, "");
//     const scene = mainGltf.scene;
//     const animations: THREE.AnimationClip[] = [...(mainGltf.animations || [])];

//     // Chargement optionnel des animations additionnelles (ex: anims générales)
//     try {
//       const animRes = await fetch(ANIM_MODEL_URL);
//       if (animRes.ok) {
//         const animBuf = await animRes.arrayBuffer();
//         const animGltf = await new GLTFLoader().parseAsync(animBuf, "");
//         if (animGltf.animations) animations.push(...animGltf.animations);
//       }
//     } catch {
//       // Ignorer si le fichier optionnel n'est pas trouvé
//     }

//     // Chargement optionnel de l'animation de marche
//     try {
//       const walkRes = await fetch(WALK_ANIM_MODEL_URL);
//       if (walkRes.ok) {
//         const walkBuf = await walkRes.arrayBuffer();
//         const walkGltf = await new GLTFLoader().parseAsync(walkBuf, "");
//         if (walkGltf.animations) animations.push(...walkGltf.animations);
//       }
//     } catch {
//       // Ignorer si le fichier optionnel n'est pas trouvé
//     }

//     return { scene, animations };
//   })().catch((e) => {
//     modelPromise = null;
//     throw e;
//   });
//   return modelPromise;
// }

// export class Player {
//   private spriteMode = false;
//   private blob: THREE.Mesh | null = null;
//   readonly root = new THREE.Group();
//   private piv = new THREE.Group();
//   private afro: THREE.Mesh | null = null;
//   private afroVel = { y: 0, z: 0 };
//   private platforms: Platform[] = [];
//   private pits: { x0: number; x1: number }[] = [];
//   private safe = { x: 2, y: 0 };
//   onFall: () => void = () => {};
//   private fx!: Effects;

//   // Gestionnaire d'animations GLB
//   private mixer: THREE.AnimationMixer | null = null;
//   private actions: Map<string, THREE.AnimationAction> = new Map();
//   private currentAction: THREE.AnimationAction | null = null;

//   x = 2;
//   y = 0;
//   vx = 0;
//   vy = 0;
//   face = 1;
//   grounded = true;
//   state: PlayerState = "idle";
//   hp = 5;
//   maxHp = 5;
//   minX = -4;
//   maxX = 999;
//   sword: SwordStats = {
//     id: "bokken",
//     dmg: 1,
//     reach: 2.2,
//     speed: 1,
//     color: 0xfff2c0,
//     special: "none",
//     takeMult: 1,
//   };

//   private invuln = 0;
//   private jumps = 0;
//   private coyote = 0;
//   private atk = 0;
//   private atkDur = 0.3;
//   private hitIn = -1;
//   private combo = 0;
//   private comboWindow = 0;
//   private dash = 0;
//   private dashCd = 0;
//   private land = 0;
//   private parrying = false;
//   private crouch = false;
//   private faceAngle = Math.PI / 2;

//   onStrike: (h: HitInfo) => void = () => {};

//   constructor() {
//     this.root.add(this.piv);
//   }

//   get parry() {
//     return this.parrying;
//   }
//   get dead() {
//     return this.hp <= 0;
//   }

//   private async loadSprite(char: CharacterDef) {
//     const tex = await new THREE.TextureLoader().loadAsync(char.art);
//     tex.colorSpace = THREE.SRGBColorSpace;
//     tex.anisotropy = 4;
//     const H = char.gameHeight;
//     const ia = tex.image.width / tex.image.height;
//     const geo = new THREE.PlaneGeometry(H * ia, H);
//     geo.translate(0, H / 2, 0);
//     const mat = new THREE.MeshBasicMaterial({
//       map: tex,
//       transparent: true,
//       alphaTest: 0.06,
//       side: THREE.DoubleSide,
//       toneMapped: false,
//       color: 0xdcdce8,
//     });
//     this.piv.add(new THREE.Mesh(geo, mat));
//     this.blob = new THREE.Mesh(
//       new THREE.CircleGeometry(Math.min(H * ia * 0.3, 0.9), 20),
//       new THREE.MeshBasicMaterial({
//         color: 0x000000,
//         transparent: true,
//         opacity: 0.35,
//         depthWrite: false,
//       }),
//     );
//     this.blob.rotation.x = -Math.PI / 2;
//     this.root.add(this.blob);
//     this.spriteMode = true;
//   }

//   /** Charge le personnage 3D et configure son mixeur d'animations GLB */
//   async load(char?: CharacterDef) {
//     if (char && char.kind === "sprite") return this.loadSprite(char);

//     const data = await loadHeroModel();
//     const model = data.scene;

//     model.traverse((o) => {
//       const m = o as THREE.Mesh;
//       if (m.isMesh) {
//         m.castShadow = true;
//         const map = (m.material as THREE.MeshStandardMaterial).map;
//         if (map) map.anisotropy = 4;
//         if (o.name === "Ping_Afro") this.afro = m;
//       }
//     });
//     model.scale.setScalar(0.95);
//     this.piv.add(model);

//     // Initialisation du mixer d'animations avec les clips récupérés
//     if (data.animations && data.animations.length > 0) {
//       this.mixer = new THREE.AnimationMixer(model);
//       for (const clip of data.animations) {
//         const action = this.mixer.clipAction(clip);
//         this.actions.set(clip.name.toLowerCase(), action);
//       }
//       this.playAnimation("idle", 0);
//     }
//   }

//   /** Change l'animation jouée en fondu (crossFade) en cherchant par nom partiel */
//   private playAnimation(name: string, fadeDuration = 0.15) {
//     if (!this.mixer || this.actions.size === 0) return;

//     let nextAction: THREE.AnimationAction | undefined;
//     const search = name.toLowerCase();

//     // Recherche exacte ou partielle dans les clips chargés
//     for (const [key, action] of this.actions.entries()) {
//       if (key.includes(search)) {
//         nextAction = action;
//         break;
//       }
//     }
//     if (!nextAction) return;

//     if (this.currentAction !== nextAction) {
//       nextAction.reset();
//       nextAction.setEffectiveTimeScale(1);
//       nextAction.setEffectiveWeight(1);
//       if (this.currentAction) {
//         this.currentAction.crossFadeTo(nextAction, fadeDuration, true);
//       }
//       nextAction.play();
//       this.currentAction = nextAction;
//     }
//   }

//   bind(
//     scene: THREE.Scene,
//     platforms: Platform[],
//     fx: Effects,
//     pits: { x0: number; x1: number }[] = [],
//   ) {
//     this.platforms = platforms;
//     this.fx = fx;
//     this.pits = pits;
//     scene.add(this.root);
//   }

//   setAfroColor(hex: number) {
//     if (this.afro) applyAfro(this.afro, hex);
//   }

//   reset() {
//     Object.assign(this, {
//       safe: { x: 2, y: 0 },
//       x: 2,
//       y: 0,
//       vx: 0,
//       vy: 0,
//       face: 1,
//       atk: 0,
//       dash: 0,
//       hitIn: -1,
//       combo: 0,
//       invuln: 0,
//       hp: this.maxHp,
//       minX: -4,
//     });
//   }

//   revive() {
//     Object.assign(this, {
//       hp: this.maxHp,
//       invuln: 2.5,
//       vx: 0,
//       vy: 0,
//       atk: 0,
//       dash: 0,
//       hitIn: -1,
//     });
//   }

//   heal(n: number) {
//     this.hp = Math.min(this.maxHp, this.hp + n);
//   }

//   hurt(dmg: number, fromX: number): boolean {
//     if (this.invuln > 0 || this.dash > 0 || this.dead) return false;
//     this.hp = Math.max(0, this.hp - Math.ceil(dmg * this.sword.takeMult));
//     this.invuln = 1.3;
//     this.vx = (this.x >= fromX ? 1 : -1) * 6;
//     this.vy = 7;
//     this.grounded = false;
//     this.atk = 0;
//     this.hitIn = -1;
//     this.fx.burst(this.x, this.y + 1, 0xff4040, 10);
//     return true;
//   }

//   update(dt: number, input: Input, t: number) {
//     this.physics(dt, this.dead ? NO_INPUT : input);
//     this.animate(dt, t);

//     // Mise à jour frame par frame du mixeur d'animations
//     if (this.mixer) {
//       this.mixer.update(dt);
//     }
//   }

//   private physics(dt: number, input: Input) {
//     const dir = input.dir;
//     this.dashCd -= dt;
//     this.comboWindow -= dt;
//     this.land -= dt;
//     this.invuln -= dt;
//     const free = this.atk <= 0 && this.dash <= 0;
//     this.crouch = input.d && this.grounded && free;
//     this.parrying = input.p && this.grounded && free;

//     if (input.pressDash && this.dashCd <= 0 && !this.parrying) {
//       this.dash = PHYS.dashTime;
//       this.dashCd = PHYS.dashCooldown;
//       this.atk = 0;
//       this.hitIn = -1;
//       if (dir) this.face = dir;
//       this.fx.burst(this.x, 0.4, 0xcfc8ff, 6);
//     }
//     if (input.pressAtk && this.atk <= 0.1 && this.dash <= 0 && !this.parrying) {
//       if (dir) this.face = dir;
//       this.combo = this.comboWindow > 0 ? (this.combo % 3) + 1 : 1;
//       this.atkDur = (this.combo === 3 ? 0.45 : 0.3) * this.sword.speed;
//       this.atk = this.atkDur;
//       this.hitIn = this.atkDur * 0.3;
//       this.vx = this.face * (this.combo === 3 ? 8 : 5);
//       this.fx.slash(this.combo, this.sword.color);
//     }

//     if (this.dash > 0) {
//       this.dash -= dt;
//       this.vx = this.face * PHYS.dash;
//       this.vy = 0;
//     } else {
//       if (this.atk > 0) {
//         this.atk -= dt;
//         this.vx *= Math.pow(0.02, dt);
//         if (this.hitIn > 0) {
//           this.hitIn -= dt;
//           if (this.hitIn <= 0) {
//             this.hitIn = -1;
//             this.strike();
//           }
//         }
//         if (this.atk <= 0) this.comboWindow = 0.5;
//       } else {
//         const target = this.crouch || this.parrying ? 0 : dir * PHYS.run;
//         this.vx +=
//           (target - this.vx) * Math.min(1, (this.grounded ? 16 : 8) * dt);
//         if (dir && !this.parrying) this.face = dir;
//       }
//       this.vy -= (input.j || this.vy < 0 ? PHYS.gravity : PHYS.gravityCut) * dt;
//     }

//     this.coyote = this.grounded ? 0.1 : this.coyote - dt;
//     if (input.pressJump && !this.crouch && this.dash <= 0) {
//       if (this.coyote > 0) {
//         this.vy = PHYS.jump;
//         this.jumps = 1;
//         this.coyote = 0;
//         this.grounded = false;
//         this.fx.burst(this.x, this.y, 0xcfc8ff, 5);
//       } else if (this.jumps < 2) {
//         this.vy = PHYS.doubleJump;
//         this.jumps = 2;
//         this.fx.burst(this.x, this.y + 0.3, 0xffffff, 8);
//       }
//     }

//     const prevY = this.y;
//     this.x = clamp(this.x + this.vx * dt, this.minX, this.maxX);
//     this.y += this.vy * dt;
//     let on = false;
//     const inPit = this.pits.some(
//       (p) => this.x > p.x0 + 0.15 && this.x < p.x1 - 0.15,
//     );
//     if (this.y <= 0 && this.vy <= 0 && !inPit) {
//       this.y = 0;
//       on = true;
//     } else
//       for (const f of this.platforms) {
//         if (
//           this.vy <= 0 &&
//           prevY >= f.y - 0.01 &&
//           this.y <= f.y &&
//           Math.abs(this.x - f.x) < f.w / 2 + 0.3
//         ) {
//           this.y = f.y;
//           on = true;
//           break;
//         }
//       }
//     if (on) {
//       if (!this.grounded && this.vy < -6) {
//         this.land = 0.14;
//         this.fx.burst(this.x, this.y, 0xcfc8ff, 6);
//       }
//       this.grounded = true;
//       this.vy = 0;
//       this.jumps = 0;
//       if (!this.pits.some((p) => this.x > p.x0 - 1.2 && this.x < p.x1 + 1.2))
//         this.safe = { x: this.x, y: this.y };
//     } else this.grounded = false;
//     if (this.y < -1.7 && !this.dead) this.fallIn();
//   }

//   private fallIn() {
//     this.fx.burst(this.x, -0.2, 0x9ad8ff, 20);
//     this.hp = Math.max(0, this.hp - Math.ceil(this.sword.takeMult));
//     this.x = this.safe.x;
//     this.y = this.safe.y;
//     this.vx = 0;
//     this.vy = 0;
//     this.grounded = true;
//     this.jumps = 0;
//     this.invuln = 1.6;
//     this.atk = 0;
//     this.dash = 0;
//     this.hitIn = -1;
//     this.onFall();
//   }

//   private strike() {
//     const s = this.sword;
//     const c3 = this.combo === 3;
//     let dmg = s.dmg * (c3 ? 1.5 : 1);
//     if (s.special === "fire") dmg *= 1.25;
//     this.onStrike({
//       x: this.x,
//       y: this.y,
//       face: this.face,
//       combo: this.combo,
//       dmg,
//       reach: s.reach * (c3 ? 1.2 : 1),
//       heavy: s.special === "heavy",
//       fire: s.special === "fire",
//     });
//   }

//   private animate(dt: number, t: number) {
//     let sx = 1,
//       sy = 1,
//       rx = 0,
//       rz = 0,
//       by = 0,
//       yaw = 0;
//     const sp = Math.abs(this.vx);
//     const prevState = this.state;

//     if (this.dead) {
//       this.state = "dead";
//       rz = 1.4;
//       this.vx *= 0.9;
//     } else if (this.dash > 0) {
//       this.state = "dash";
//       rx = 0.8;
//       sx = 0.9;
//       sy = 0.85;
//     } else if (this.atk > 0) {
//       this.state = "attack";
//       const a = 1 - this.atk / this.atkDur;
//       rx = 0.3;
//       yaw =
//         (this.combo === 1
//           ? (a - 0.5) * 1.6
//           : this.combo === 2
//             ? (0.5 - a) * 1.6
//             : a * Math.PI * 2) * this.face;
//     } else if (this.parrying) {
//       this.state = "parry";
//       rx = -0.3;
//       sy = 0.95;
//     } else if (this.crouch) {
//       this.state = "crouch";
//       sy = 0.62;
//       sx = 1.15;
//     } else if (!this.grounded) {
//       this.state = this.jumps > 1 ? "doubleJump" : "jump";
//       sy = 1 + clamp(this.vy * 0.016, -0.12, 0.22);
//       sx = 1 / Math.sqrt(sy);
//       rx = clamp(-this.vy * 0.015, -0.25, 0.25);
//     } else if (sp > 0.6) {
//       this.state = "run";
//       const ph = t * (9 + sp);
//       rz = Math.sin(ph) * 0.13;
//       by = Math.abs(Math.sin(ph)) * 0.09;
//       rx = 0.1 + (0.12 * sp) / PHYS.run;
//     } else {
//       this.state = "idle";
//       sy = 1 + Math.sin(t * 2.4) * 0.013;
//     }

//     // Déclencher l'animation GLB en fonction de l'état
//     if (!this.spriteMode && prevState !== this.state) {
//       this.playAnimation(this.state);
//     }

//     if (this.land > 0) {
//       const k = this.land / 0.14;
//       sy *= 1 - 0.22 * k;
//       sx *= 1 + 0.12 * k;
//     }

//     this.faceAngle +=
//       ((this.face * Math.PI) / 2 - this.faceAngle) * Math.min(1, 18 * dt);
//     this.root.position.set(this.x, this.y, 0);

//     if (this.spriteMode) {
//       this.root.rotation.y = 0;
//       if (this.blob) {
//         this.blob.position.y = 0.03 - this.y;
//         this.blob.scale.setScalar(Math.max(0.4, 1 - this.y * 0.12));
//       }
//     } else {
//       this.root.rotation.y = this.faceAngle + yaw;
//     }

//     this.root.visible = !(
//       this.invuln > 0 &&
//       !this.dead &&
//       Math.floor(t * 20) % 2 === 0
//     );
//     this.piv.position.y = by;

//     if (this.spriteMode) {
//       this.piv.rotation.set(0, yaw, rz - this.face * rx * 0.8);
//       this.piv.scale.set(sx * this.face, sy, 1);
//     } else {
//       this.piv.rotation.set(rx, 0, rz);
//       this.piv.scale.set(sx, sy, sx);
//     }

//     if (this.afro && dt > 0) {
//       const v = this.afroVel;
//       v.z +=
//         ((-this.vx * this.face * 0.02 - this.afro.position.z) * 140 - v.z * 9) *
//         dt;
//       v.y += ((-this.vy * 0.012 - this.afro.position.y) * 140 - v.y * 9) * dt;
//       this.afro.position.z += v.z * dt;
//       this.afro.position.y += v.y * dt;
//     }
//   }
// }

import * as THREE from "three";
import type { CharacterDef } from "./characters";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import {
  ANIM_MODEL_URL,
  MODEL_URL,
  PHYS,
  type HitInfo,
  type Platform,
  type PlayerState,
  type SwordStats,
} from "./config";
import { Input } from "./input";
import { applyAfro } from "./afro";
import type { Effects } from "./Effects";

const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));
const NO_INPUT = new Input(); // entrées vides (joueur K.O.)

// Le modèle est chargé une seule fois, puis réutilisé d'un niveau à l'autre.
let modelPromise: Promise<THREE.Group> | null = null;
export function loadHeroModel() {
  modelPromise ??= (async () => {
    const res = await fetch(MODEL_URL);
    const buf = await res.arrayBuffer();
    if (new TextDecoder().decode(buf.slice(0, 4)) !== "glTF") {
      throw new Error(
        `Modèle introuvable : ${MODEL_URL}. Vérifie que le fichier est dans public/models/`,
      );
    }
    return (await new GLTFLoader().parseAsync(buf, "")).scene;
  })().catch((e) => {
    modelPromise = null;
    throw e;
  });
  return modelPromise;
}

// ---------- Modèle riggé + animations (lobby du menu) ----------
export interface HeroGLTF {
  scene: THREE.Group;
  animations: THREE.AnimationClip[];
}
let gltfPromise: Promise<HeroGLTF> | null = null;

/** Charge le modèle animé (si présent). Échec propre si le fichier n'existe pas. */
export function loadHeroGLTF(): Promise<HeroGLTF> {
  gltfPromise ??= (async () => {
    const res = await fetch(ANIM_MODEL_URL);
    if (!res.ok) throw new Error("no-anim-model");
    const buf = await res.arrayBuffer();
    if (new TextDecoder().decode(buf.slice(0, 4)) !== "glTF")
      throw new Error(`Modèle invalide : ${ANIM_MODEL_URL}`);
    const gltf = await new GLTFLoader().parseAsync(buf, "");
    return { scene: gltf.scene, animations: gltf.animations ?? [] };
  })().catch((e) => {
    gltfPromise = null;
    throw e;
  });
  return gltfPromise;
}

export class Player {
  private spriteMode = false;
  private blob: THREE.Mesh | null = null; // ombre portée sous un personnage en image
  readonly root = new THREE.Group(); // position + orientation (gauche/droite)
  private piv = new THREE.Group(); // déformations : inclinaison, écrasement, étirement
  private afro: THREE.Mesh | null = null;
  private afroVel = { y: 0, z: 0 };
  private platforms: Platform[] = [];
  private pits: { x0: number; x1: number }[] = [];
  private safe = { x: 2, y: 0 }; // dernier endroit sûr : on y revient après une chute à l'eau
  onFall: () => void = () => {};
  private fx!: Effects;

  x = 2;
  y = 0;
  vx = 0;
  vy = 0;
  face = 1;
  grounded = true;
  state: PlayerState = "idle";
  hp = 5;
  maxHp = 5;
  minX = -4;
  maxX = 999;
  sword: SwordStats = {
    id: "bokken",
    dmg: 1,
    reach: 2.2,
    speed: 1,
    color: 0xfff2c0,
    special: "none",
    takeMult: 1,
  };

  private invuln = 0;
  private jumps = 0;
  private coyote = 0;
  private atk = 0;
  private atkDur = 0.3;
  private hitIn = -1;
  private combo = 0;
  private comboWindow = 0;
  private dash = 0;
  private dashCd = 0;
  private land = 0;
  private parrying = false;
  private crouch = false;
  private faceAngle = Math.PI / 2;

  /** Appelé au moment précis où le sabre touche. Le Game décide quoi frapper. */
  onStrike: (h: HitInfo) => void = () => {};

  constructor() {
    this.root.add(this.piv);
  }

  get parry() {
    return this.parrying;
  }
  get dead() {
    return this.hp <= 0;
  }

  // Personnage en image : un plan qui fait toujours face à la caméra, animé comme le modèle 3D
  // (déformation, inclinaison, balancement de marche) et retourné selon la direction.
  private async loadSprite(char: CharacterDef) {
    const tex = await new THREE.TextureLoader().loadAsync(char.art);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 4;
    const H = char.gameHeight;
    const ia = tex.image.width / tex.image.height;
    const geo = new THREE.PlaneGeometry(H * ia, H);
    geo.translate(0, H / 2, 0); // pieds posés au sol
    const mat = new THREE.MeshBasicMaterial({
      map: tex,
      transparent: true,
      alphaTest: 0.06,
      side: THREE.DoubleSide,
      toneMapped: false,
      color: 0xdcdce8, // légèrement assombri pour mieux se fondre dans les décors de nuit
    });
    this.piv.add(new THREE.Mesh(geo, mat));
    this.blob = new THREE.Mesh(
      new THREE.CircleGeometry(Math.min(H * ia * 0.3, 0.9), 20),
      new THREE.MeshBasicMaterial({
        color: 0x000000,
        transparent: true,
        opacity: 0.35,
        depthWrite: false,
      }),
    );
    this.blob.rotation.x = -Math.PI / 2;
    this.root.add(this.blob);
    this.spriteMode = true;
  }

  /** Charge le personnage : modèle 3D (pingouin) ou image détourée (Yuma, Cassie). */
  async load(char?: CharacterDef) {
    if (char && char.kind === "sprite") return this.loadSprite(char);
    const model = await loadHeroModel();
    model.traverse((o) => {
      const m = o as THREE.Mesh;
      if (m.isMesh) {
        m.castShadow = true;
        const map = (m.material as THREE.MeshStandardMaterial).map;
        if (map) map.anisotropy = 4;
        if (o.name === "Ping_Afro") this.afro = m;
      }
    });
    model.scale.setScalar(0.95);
    this.piv.add(model);
  }

  /** Rattache le joueur à la scène du niveau en cours. */
  bind(
    scene: THREE.Scene,
    platforms: Platform[],
    fx: Effects,
    pits: { x0: number; x1: number }[] = [],
  ) {
    this.platforms = platforms;
    this.fx = fx;
    this.pits = pits;
    scene.add(this.root);
  }

  setAfroColor(hex: number) {
    if (this.afro) applyAfro(this.afro, hex);
  }

  reset() {
    Object.assign(this, {
      safe: { x: 2, y: 0 },
      x: 2,
      y: 0,
      vx: 0,
      vy: 0,
      face: 1,
      atk: 0,
      dash: 0,
      hitIn: -1,
      combo: 0,
      invuln: 0,
      hp: this.maxHp,
      minX: -4,
    });
  }

  /** Réapparition après une défaite : même endroit, pleine vie, courte invincibilité. */
  revive() {
    Object.assign(this, {
      hp: this.maxHp,
      invuln: 2.5,
      vx: 0,
      vy: 0,
      atk: 0,
      dash: 0,
      hitIn: -1,
    });
  }

  heal(n: number) {
    this.hp = Math.min(this.maxHp, this.hp + n);
  }

  /** Renvoie true si le coup a réellement touché (pas pendant les i-frames du dash). */
  hurt(dmg: number, fromX: number): boolean {
    if (this.invuln > 0 || this.dash > 0 || this.dead) return false;
    this.hp = Math.max(0, this.hp - Math.ceil(dmg * this.sword.takeMult));
    this.invuln = 1.3;
    this.vx = (this.x >= fromX ? 1 : -1) * 6;
    this.vy = 7;
    this.grounded = false;
    this.atk = 0;
    this.hitIn = -1;
    this.fx.burst(this.x, this.y + 1, 0xff4040, 10);
    return true;
  }

  update(dt: number, input: Input, t: number) {
    this.physics(dt, this.dead ? NO_INPUT : input);
    this.animate(dt, t);
  }

  // ---------- Physique et actions ----------
  private physics(dt: number, input: Input) {
    const dir = input.dir;
    this.dashCd -= dt;
    this.comboWindow -= dt;
    this.land -= dt;
    this.invuln -= dt;
    const free = this.atk <= 0 && this.dash <= 0;
    this.crouch = input.d && this.grounded && free;
    this.parrying = input.p && this.grounded && free;

    if (input.pressDash && this.dashCd <= 0 && !this.parrying) {
      this.dash = PHYS.dashTime;
      this.dashCd = PHYS.dashCooldown;
      this.atk = 0;
      this.hitIn = -1;
      if (dir) this.face = dir;
      this.fx.burst(this.x, 0.4, 0xcfc8ff, 6);
    }
    if (input.pressAtk && this.atk <= 0.1 && this.dash <= 0 && !this.parrying) {
      if (dir) this.face = dir;
      this.combo = this.comboWindow > 0 ? (this.combo % 3) + 1 : 1;
      this.atkDur = (this.combo === 3 ? 0.45 : 0.3) * this.sword.speed;
      this.atk = this.atkDur;
      this.hitIn = this.atkDur * 0.3;
      this.vx = this.face * (this.combo === 3 ? 8 : 5);
      this.fx.slash(this.combo, this.sword.color);
    }

    if (this.dash > 0) {
      this.dash -= dt;
      this.vx = this.face * PHYS.dash;
      this.vy = 0;
    } else {
      if (this.atk > 0) {
        this.atk -= dt;
        this.vx *= Math.pow(0.02, dt);
        if (this.hitIn > 0) {
          this.hitIn -= dt;
          if (this.hitIn <= 0) {
            this.hitIn = -1;
            this.strike();
          }
        }
        if (this.atk <= 0) this.comboWindow = 0.5;
      } else {
        const target = this.crouch || this.parrying ? 0 : dir * PHYS.run;
        this.vx +=
          (target - this.vx) * Math.min(1, (this.grounded ? 16 : 8) * dt);
        if (dir && !this.parrying) this.face = dir;
      }
      this.vy -= (input.j || this.vy < 0 ? PHYS.gravity : PHYS.gravityCut) * dt;
    }

    this.coyote = this.grounded ? 0.1 : this.coyote - dt;
    if (input.pressJump && !this.crouch && this.dash <= 0) {
      if (this.coyote > 0) {
        this.vy = PHYS.jump;
        this.jumps = 1;
        this.coyote = 0;
        this.grounded = false;
        this.fx.burst(this.x, this.y, 0xcfc8ff, 5);
      } else if (this.jumps < 2) {
        this.vy = PHYS.doubleJump;
        this.jumps = 2;
        this.fx.burst(this.x, this.y + 0.3, 0xffffff, 8);
      }
    }

    const prevY = this.y;
    this.x = clamp(this.x + this.vx * dt, this.minX, this.maxX);
    this.y += this.vy * dt;
    let on = false;
    const inPit = this.pits.some(
      (p) => this.x > p.x0 + 0.15 && this.x < p.x1 - 0.15,
    );
    if (this.y <= 0 && this.vy <= 0 && !inPit) {
      this.y = 0;
      on = true;
    } else
      for (const f of this.platforms) {
        if (
          this.vy <= 0 &&
          prevY >= f.y - 0.01 &&
          this.y <= f.y &&
          Math.abs(this.x - f.x) < f.w / 2 + 0.3
        ) {
          this.y = f.y;
          on = true;
          break;
        }
      }
    if (on) {
      if (!this.grounded && this.vy < -6) {
        this.land = 0.14;
        this.fx.burst(this.x, this.y, 0xcfc8ff, 6);
      }
      this.grounded = true;
      this.vy = 0;
      this.jumps = 0;
      if (!this.pits.some((p) => this.x > p.x0 - 1.2 && this.x < p.x1 + 1.2))
        this.safe = { x: this.x, y: this.y }; // pas au bord de l'eau
    } else this.grounded = false;
    if (this.y < -1.7 && !this.dead) this.fallIn();
  }

  /** Chute dans l'eau : on perd un cœur et on revient sur la dernière terre ferme. */
  private fallIn() {
    this.fx.burst(this.x, -0.2, 0x9ad8ff, 20);
    this.hp = Math.max(0, this.hp - Math.ceil(this.sword.takeMult));
    this.x = this.safe.x;
    this.y = this.safe.y;
    this.vx = 0;
    this.vy = 0;
    this.grounded = true;
    this.jumps = 0;
    this.invuln = 1.6;
    this.atk = 0;
    this.dash = 0;
    this.hitIn = -1;
    this.onFall();
  }

  private strike() {
    const s = this.sword;
    const c3 = this.combo === 3;
    let dmg = s.dmg * (c3 ? 1.5 : 1);
    if (s.special === "fire") dmg *= 1.25;
    this.onStrike({
      x: this.x,
      y: this.y,
      face: this.face,
      combo: this.combo,
      dmg,
      reach: s.reach * (c3 ? 1.2 : 1),
      heavy: s.special === "heavy",
      fire: s.special === "fire",
    });
  }

  // ---------- Animation procédurale (pas de squelette) ----------
  private animate(dt: number, t: number) {
    let sx = 1,
      sy = 1,
      rx = 0,
      rz = 0,
      by = 0,
      yaw = 0;
    const sp = Math.abs(this.vx);

    if (this.dead) {
      this.state = "dead";
      rz = 1.4;
      this.vx *= 0.9;
    } else if (this.dash > 0) {
      this.state = "dash";
      rx = 0.8;
      sx = 0.9;
      sy = 0.85;
    } else if (this.atk > 0) {
      this.state = "attack";
      const a = 1 - this.atk / this.atkDur;
      rx = 0.3;
      yaw =
        (this.combo === 1
          ? (a - 0.5) * 1.6
          : this.combo === 2
            ? (0.5 - a) * 1.6
            : a * Math.PI * 2) * this.face;
    } else if (this.parrying) {
      this.state = "parry";
      rx = -0.3;
      sy = 0.95;
    } else if (this.crouch) {
      this.state = "crouch";
      sy = 0.62;
      sx = 1.15;
    } else if (!this.grounded) {
      this.state = this.jumps > 1 ? "doubleJump" : "jump";
      sy = 1 + clamp(this.vy * 0.016, -0.12, 0.22);
      sx = 1 / Math.sqrt(sy);
      rx = clamp(-this.vy * 0.015, -0.25, 0.25);
    } else if (sp > 0.6) {
      this.state = "run";
      const ph = t * (9 + sp);
      rz = Math.sin(ph) * 0.13;
      by = Math.abs(Math.sin(ph)) * 0.09;
      rx = 0.1 + (0.12 * sp) / PHYS.run;
    } else {
      this.state = "idle";
      sy = 1 + Math.sin(t * 2.4) * 0.013;
    }

    if (this.land > 0) {
      const k = this.land / 0.14;
      sy *= 1 - 0.22 * k;
      sx *= 1 + 0.12 * k;
    }

    this.faceAngle +=
      ((this.face * Math.PI) / 2 - this.faceAngle) * Math.min(1, 18 * dt);
    this.root.position.set(this.x, this.y, 0);
    if (this.spriteMode) {
      this.root.rotation.y = 0; // l'image reste face caméra ; on la retourne selon la direction
      if (this.blob) {
        this.blob.position.y = 0.03 - this.y; // l'ombre reste au sol quand on saute
        this.blob.scale.setScalar(Math.max(0.4, 1 - this.y * 0.12));
      }
    } else this.root.rotation.y = this.faceAngle + yaw;
    this.root.visible = !(
      this.invuln > 0 &&
      !this.dead &&
      Math.floor(t * 20) % 2 === 0
    ); // clignote après un coup
    this.piv.position.y = by;
    if (this.spriteMode) {
      // en image : l'inclinaison vers l'avant devient une inclinaison latérale ; la vrille du 3e coup tourne l'image sur elle-même
      this.piv.rotation.set(0, yaw, rz - this.face * rx * 0.8);
      this.piv.scale.set(sx * this.face, sy, 1);
    } else {
      this.piv.rotation.set(rx, 0, rz);
      this.piv.scale.set(sx, sy, sx);
    }

    if (this.afro && dt > 0) {
      const v = this.afroVel;
      v.z +=
        ((-this.vx * this.face * 0.02 - this.afro.position.z) * 140 - v.z * 9) *
        dt;
      v.y += ((-this.vy * 0.012 - this.afro.position.y) * 140 - v.y * 9) * dt;
      this.afro.position.z += v.z * dt;
      this.afro.position.y += v.y * dt;
    }
  }
}