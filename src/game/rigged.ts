import * as THREE from "three";
import { GLTFLoader, type GLTF } from "three/examples/jsm/loaders/GLTFLoader.js";
import { clone as cloneSkinned } from "three/examples/jsm/utils/SkeletonUtils.js";
import { BASE } from "./config";

// Personnages / ennemis / boss RIGUÉS (squelette Mixamo ou autre) avec leurs animations.
//
// Convention de noms dans public/models/ (rien à écrire dans le code) :
//   yuma.glb                  le personnage (avec ses animations si elles sont dedans)
//   yuma_idle.glb             animation d'attente        (une animation par fichier : Mixamo, "Without Skin")
//   yuma_run.glb (ou _walk)   course / marche
//   yuma_jump.glb, _fall.glb, _attack.glb, _hurt.glb, _dash.glb, _parry.glb, _death.glb, _crouch.glb
// Même chose pour les ennemis (enemy_ninja.glb …) et les boss (boss_01.glb …).
// Toutes les animations sont optionnelles : ce qui manque est remplacé par la meilleure alternative.

export type AnimName = "idle" | "run" | "jump" | "fall" | "attack" | "hurt" | "dash" | "parry" | "death" | "crouch" | "attack2" | "attack3" | "kick" | "land" | "cast";
export const ANIM_NAMES: AnimName[] = ["idle", "run", "jump", "fall", "attack", "hurt", "dash", "parry", "death", "crouch", "attack2", "attack3", "kick", "land", "cast"];

export interface RigSpec {
  url: string;
  height: number; // hauteur voulue en jeu (le héros mesure ~2)
  anims?: Partial<Record<AnimName, string>>; // fichiers d'animation de CE personnage (priorité maximale)
  library?: Partial<Record<AnimName, string>>; // bibliothèque d'animations PARTAGÉE (animations.json) : sert à combler ce qui manque
}

// ---------- chargement ----------
const cache = new Map<string, Promise<GLTF>>();
function loadGLTF(url: string): Promise<GLTF> {
  let p = cache.get(url);
  if (!p) {
    p = (async () => {
      const res = await fetch(url);
      const buf = await res.arrayBuffer();
      // Un vrai .glb commence par "glTF". Sinon le serveur a renvoyé une page HTML : fichier absent.
      if (new TextDecoder().decode(buf.slice(0, 4)) !== "glTF") throw new Error(`Modèle introuvable : ${url}`);
      return new GLTFLoader().parseAsync(buf, "");
    })();
    cache.set(url, p);
    p.catch(() => cache.delete(url));
  }
  return p;
}

/** Pose de repos de l'os du bassin dans le fichier d'animation (rotation locale + orientation du parent) : sert à corriger les axes. */
interface RootRest { q: THREE.Quaternion; parentQ: THREE.Quaternion }
interface ClipFile { clip: THREE.AnimationClip; rest: RootRest | null }

function restOf(root: THREE.Object3D): RootRest | null {
  root.updateMatrixWorld(true);
  const found: THREE.Object3D[] = [];
  root.traverse((o) => { if (!found.length && (o as THREE.Bone).isBone && /hips|pelvis/i.test(o.name)) found.push(o); });
  const hips = found[0];
  if (!hips) return null;
  return { q: hips.quaternion.clone(), parentQ: hips.parent ? hips.parent.getWorldQuaternion(new THREE.Quaternion()) : new THREE.Quaternion() };
}

const clipCache = new Map<string, Promise<ClipFile | null>>();
/** Lit UNE animation depuis un fichier .glb ou .fbx (Mixamo, avec ou sans maillage : seul le mouvement est gardé). */
function loadClipFile(url: string): Promise<ClipFile | null> {
  let p = clipCache.get(url);
  if (!p) {
    p = (async () => {
      if (/\.fbx(\?|$)/i.test(url)) {
        const buf = await (await fetch(url)).arrayBuffer();
        const head = new TextDecoder().decode(buf.slice(0, 18));
        if (!/Kaydara FBX|; FBX/.test(head)) throw new Error(`FBX introuvable : ${url}`);
        const { FBXLoader } = await import("three/examples/jsm/loaders/FBXLoader.js");
        const g = new FBXLoader().parse(buf, "");
        return g.animations[0] ? { clip: g.animations[0], rest: restOf(g) } : null;
      }
      const gl = await loadGLTF(url);
      return gl.animations[0] ? { clip: gl.animations[0], rest: restOf(gl.scene) } : null;
    })();
    clipCache.set(url, p);
    p.catch(() => clipCache.delete(url));
  }
  return p;
}

export async function fileExists(url: string): Promise<boolean> {
  try {
    const r = await fetch(url, { method: "HEAD" });
    return r.ok && !(r.headers.get("content-type") || "").includes("text/html");
  } catch {
    return false;
  }
}

// Les noms de clips Mixamo sont génériques ("Armature|mixamo.com|Layer0") : on devine par le nom quand c'est possible.
const PATTERNS: [AnimName, RegExp][] = [
  ["death", /death|die|dead|\bko\b/i],
  ["hurt", /hurt|damage|react|impact/i],
  ["attack", /attack|slash|sword|strike|punch|kick|cast/i],
  ["parry", /block|parry|guard/i],
  ["dash", /dash|roll|dodge|evade|sprint/i],
  ["crouch", /crouch|duck/i],
  ["fall", /fall/i],
  ["jump", /jump|hop|leap/i],
  ["idle", /idle|stand|breath|wait/i],
  ["run", /run|walk|jog|move/i],
];

/**
 * Animation "sur place" : on retire la position du bassin (déplacement ET hauteur). Les animations Mixamo (cm, axe Y) ne
 * correspondent pas toujours à l'échelle ni aux axes du modèle ; la hauteur est de toute façon recalée par les pieds
 * (les genoux qui plient font descendre le corps), et le déplacement est géré par le jeu.
 */
function inPlace(clip: THREE.AnimationClip): THREE.AnimationClip {
  const c = clip.clone();
  c.tracks = c.tracks.filter((t) => !/(hips|pelvis|root)[^.]*\.position$/i.test(t.name));
  return c;
}

export class RigTemplate {
  readonly clips = new Map<AnimName, THREE.AnimationClip>();
  restTime = 0; // instant de la marche où les pieds sont le plus rapprochés (pose "debout")
  readonly groundOffset = new Map<AnimName, number>(); // correction de hauteur par animation : les pieds touchent le sol
  restOffset = 0; // idem pour la pose debout (marche figée)
  feetCount = 0; // os de pieds trouvés
  notes: string[] = []; // remarques affichées dans la console (animations ignorées, etc.)
  report: Record<string, string> = {}; // pour chaque animation : pistes liées / pistes du fichier
  spare = new Map<AnimName, THREE.AnimationClip>(); // animations de la bibliothèque partagée (comblent les manques)
  constructor(readonly scene: THREE.Object3D, readonly height: number) {}

  private fitted: { k: number; x: number; y: number; z: number } | null = null;

  /**
   * Échelle et décalage pour que le personnage mesure `height` avec les pieds à y = 0.
   * ATTENTION : Box3.setFromObject se trompe sur les modèles Mixamo (échelle du squelette en cm) :
   * il annonçait 2 de haut là où le modèle faisait 4,3, pieds enfoncés dans le sol.
   * On mesure donc les vrais sommets, déformés par le squelette, dans la posture de repos.
   */
  fit() {
    if (this.fitted) return this.fitted;
    const box = new THREE.Box3(), v = new THREE.Vector3();
    this.scene.updateMatrixWorld(true);
    this.scene.traverse((o) => {
      const m = o as THREE.SkinnedMesh;
      if (m.isSkinnedMesh) {
        m.skeleton.update();
        const n = m.geometry.attributes.position.count;
        for (let i = 0; i < n; i++) { m.getVertexPosition(i, v); v.applyMatrix4(m.matrixWorld); box.expandByPoint(v); }
      } else if ((o as THREE.Mesh).isMesh) {
        box.union(new THREE.Box3().setFromObject(o));
      }
    });
    const h = box.max.y - box.min.y || 1;
    const k = this.height / h;
    this.fitted = { k, x: -((box.min.x + box.max.x) / 2) * k, y: -box.min.y * k, z: -((box.min.z + box.max.z) / 2) * k };
    return this.fitted;
  }

  instantiate(): RiggedActor {
    return new RiggedActor(this);
  }
}

export async function loadRig(spec: RigSpec): Promise<RigTemplate> {
  const gltf = await loadGLTF(spec.url);
  const tpl = new RigTemplate(gltf.scene, spec.height);
  // Animation "sur place" + on retire les pistes dont l'os n'existe pas sur CE personnage (sinon avertissements en pagaille)
  const prep = (clip: THREE.AnimationClip, rest: RootRest | null) => {
    const d = inPlace(clip);
    d.tracks = d.tracks.filter((t) => !!tpl.scene.getObjectByName(t.name.slice(0, t.name.lastIndexOf("."))));
    // AXES : les animations Mixamo ont l'axe vertical Y ; un modèle exporté avec l'axe Z vertical (Blender) se retrouve couché.
    // On recale la rotation de l'os du bassin (la seule dont le repère change) en comparant les poses de repos des deux squelettes.
    const track = d.tracks.find((t) => /(hips|pelvis)[^.]*\.quaternion$/i.test(t.name));
    const node = track && tpl.scene.getObjectByName(track.name.slice(0, track.name.lastIndexOf(".")));
    if (track && node && rest) {
      tpl.scene.updateMatrixWorld(true);
      const A = node.parent ? node.parent.getWorldQuaternion(new THREE.Quaternion()) : new THREE.Quaternion();
      const left = A.clone().invert().multiply(rest.parentQ); // A⁻¹ · Af
      const right = rest.q.clone().invert().multiply(rest.parentQ.clone().invert()).multiply(A).multiply(node.quaternion); // Rf⁻¹ · Af⁻¹ · A · Rm
      const v = track.values.slice();
      const q = new THREE.Quaternion();
      for (let i = 0; i < v.length; i += 4) {
        q.set(v[i], v[i + 1], v[i + 2], v[i + 3]).premultiply(left).multiply(right).normalize();
        v[i] = q.x; v[i + 1] = q.y; v[i + 2] = q.z; v[i + 3] = q.w;
      }
      track.values = v;
    }
    return d;
  };
  /** Prépare et range un clip ; signale ceux qui ne se lient pas (ou mal) au squelette de ce personnage. */
  const put = (store: Map<AnimName, THREE.AnimationClip>, name: AnimName, clip: THREE.AnimationClip, rest: RootRest | null = null, where = "") => {
    const d = prep(clip, rest);
    if (d.tracks.length < 5) { tpl.notes.push(`${name}${where} : inutilisable (${d.tracks.length}/${clip.tracks.length} pistes liées : noms d'os différents ?)`); return; }
    if (d.tracks.length < clip.tracks.length * 0.6) { tpl.notes.push(`${name}${where} : ignorée, seulement ${d.tracks.length}/${clip.tracks.length} pistes liées (les os non animés resteraient en T-pose)`); return; }
    tpl.report[name + where] = `${d.tracks.length}/${clip.tracks.length} pistes`;
    store.set(name, d);
  };

  // 1) clips du fichier principal
  const loose: THREE.AnimationClip[] = [];
  for (const clip of gltf.animations) {
    const hit = PATTERNS.find(([name, re]) => re.test(clip.name) && !tpl.clips.has(name));
    if (hit) put(tpl.clips, hit[0], clip);
    else loose.push(clip);
  }
  // clips génériques : le premier devient la course (et sert de pose d'attente si rien d'autre)
  if (loose.length && !tpl.clips.has("run")) put(tpl.clips, "run", loose[0]);

  // 2) fichiers d'animation séparés (Mixamo : un fichier par animation)
  await Promise.all(
    Object.entries(spec.anims ?? {}).map(async ([name, url]) => {
      try {
        const f = await loadClipFile(url as string);
        if (f) put(tpl.clips, name as AnimName, f.clip, f.rest, " (fichier du personnage)");
      } catch {
        /* animation absente : on l'ignore */
      }
    }),
  );

  // 2b) bibliothèque PARTAGÉE (public/models/animations.json) : mêmes animations pour tous les personnages Mixamo
  await Promise.all(
    Object.entries(spec.library ?? {}).map(async ([name, url]) => {
      try {
        const f = await loadClipFile(url as string);
        if (f) put(tpl.spare, name as AnimName, f.clip, f.rest, " (bibliothèque)");
      } catch {
        tpl.notes.push(`bibliothèque : ${name} illisible (${url})`);
      }
    }),
  );

  finishTemplate(tpl);
  return tpl;
}

/**
 * Hauteur moyenne des mains, de 0 (pieds) à 1 (tête). ~0,45 bras le long du corps, ~0,9 en T-pose, > 1 bras levés.
 * Renvoie null si le squelette n'a pas de mains / tête reconnaissables.
 */
export function handRatio(p: THREE.Object3D): number | null {
  p.updateMatrixWorld(true);
  const v = new THREE.Vector3();
  let head = -Infinity, low = Infinity;
  const hands: number[] = [];
  p.traverse((o) => {
    if (!(o as THREE.Bone).isBone) return;
    o.getWorldPosition(v);
    if (v.y < low) low = v.y;
    if (/head/i.test(o.name) && !/top|end/i.test(o.name)) head = Math.max(head, v.y);
    if (/hand|wrist/i.test(o.name) && !/thumb|index|middle|ring|pinky|finger|end/i.test(o.name)) hands.push(v.y);
  });
  if (!hands.length || !Number.isFinite(head) || head <= low) return null;
  return (hands.reduce((a, b) => a + b, 0) / hands.length - low) / (head - low);
}
const armsUp = (p: THREE.Object3D) => (handRatio(p) ?? 0) > 0.85; // T-pose ou bras levés : pas une posture debout

/** Un pied de chaque côté (le plus bas, puis le plus bas de l'autre côté) : nécessaire quand le squelette a des dizaines d'os "pied". */
function pickFeet(root: THREE.Object3D): THREE.Object3D[] {
  root.updateMatrixWorld(true);
  const v = new THREE.Vector3();
  const cand: { o: THREE.Object3D; x: number; y: number }[] = [];
  let lo = Infinity, hi = -Infinity;
  root.traverse((o) => {
    if (!(o as THREE.Bone).isBone) return;
    o.getWorldPosition(v);
    lo = Math.min(lo, v.y); hi = Math.max(hi, v.y);
    if (FOOT_RE.test(o.name) && !/toe/i.test(o.name)) cand.push({ o, x: v.x, y: v.y });
  });
  if (cand.length < 2) return cand.map((c) => c.o);
  cand.sort((a, b) => a.y - b.y);
  const a = cand[0];
  const b = cand.find((c) => Math.abs(c.x - a.x) > 0.04 * (hi - lo)) ?? cand[1];
  return [a.o, b.o];
}

/** Nombre d'os de pieds trouvés (sert au recalage des pieds sur le sol). */
const FOOT_RE = /foot|toe|ankle|heel|ball/i;

/**
 * Réglages d'un modèle chargé : image T-pose parasite en début d'animation, pose debout, hauteur des pieds.
 * (Exporté pour pouvoir être testé.)
 */
export function finishTemplate(tpl: RigTemplate) {
  for (const [n, c] of tpl.spare) if (!tpl.clips.has(n)) tpl.clips.set(n, c); // ce que le personnage n'a pas : on prend la bibliothèque
  const bonesOf = (root: THREE.Object3D) => { const out: THREE.Bone[] = []; root.traverse((o) => { if ((o as THREE.Bone).isBone) out.push(o as THREE.Bone); }); return out; };

  // 1) Les exports Mixamo commencent souvent par UNE image en T-pose : elle ferait clignoter chaque boucle
  //    et serait prise pour la "pose debout". On la repère (identique à la posture de liaison alors que la suite ne l'est pas) et on la retire.
  for (const [name, clip] of [...tpl.clips]) {
    if (clip.duration < 0.3) continue;
    const p = cloneSkinned(tpl.scene), bs = bonesOf(p);
    if (bs.length < 5) continue;
    const bq = bs.map((b) => b.quaternion.clone());
    const dev = () => bs.reduce((sum, b, i) => sum + b.quaternion.angleTo(bq[i]), 0) / bs.length;
    const mx = new THREE.AnimationMixer(p);
    mx.clipAction(clip).play();
    mx.setTime(0); const d0 = dev();
    mx.setTime(clip.duration * 0.35); const d1 = dev();
    if (d0 < 0.03 && d1 > 0.12) tpl.clips.set(name, THREE.AnimationUtils.subclip(clip, clip.name, 1, Math.round(clip.duration * 30) + 1, 30));
  }

  // 1b) une animation "idle" qui tient les bras écartés ou levés (T-pose, victoire…) n'est pas une attente : on l'ignore
  const idle = tpl.clips.get("idle");
  if (idle) {
    const p = cloneSkinned(tpl.scene);
    const bones: THREE.Bone[] = [];
    p.traverse((o) => { if ((o as THREE.Bone).isBone) bones.push(o as THREE.Bone); });
    const bq = bones.map((x) => x.quaternion.clone());
    const dev = () => (bones.length ? bones.reduce((sum, x, i) => sum + x.quaternion.angleTo(bq[i]), 0) / bones.length : 1);
    const bindUp = (handRatio(p) ?? 0) >= 0.7; // le modèle au repos a les bras écartés (T-pose habituelle)
    const mx = new THREE.AnimationMixer(p);
    mx.clipAction(idle).play();
    let up = 0, still = 0;
    const marks = [0, 0.25, 0.5, 0.75];
    for (const f of marks) { mx.setTime(idle.duration * f); if (armsUp(p)) up++; if (dev() < 0.05) still++; }
    // bras levés à chaque instant, OU quasi identique à la posture de repos alors que celle-ci est une T-pose
    if (up === marks.length || (bindUp && still === marks.length)) { tpl.clips.delete("idle"); const sp = tpl.spare.get("idle"); if (sp) tpl.clips.set("idle", sp); tpl.notes.push(sp ? "animation idle du personnage ignorée (T-pose) : celle de la bibliothèque est utilisée" : "animation idle ignorée : bras écartés/levés (T-pose) — ajoute une vraie attente"); }
  }

  // 2) pose "debout" : instant de la marche où les pieds se croisent (en ignorant T-pose et bras levés)
  const run = tpl.clips.get("run");
  const probe = cloneSkinned(tpl.scene);
  const feet: THREE.Object3D[] = [];
  feet.push(...pickFeet(probe));
  tpl.feetCount = bonesOf(probe).filter((b) => FOOT_RE.test(b.name)).length;
  if (run && !tpl.clips.has("idle") && feet.length >= 2) {
    const bs = bonesOf(probe), bq = bs.map((b) => b.quaternion.clone());
    const dev = () => bs.reduce((sum, b, i) => sum + b.quaternion.angleTo(bq[i]), 0) / bs.length;
    const mixer = new THREE.AnimationMixer(probe);
    mixer.clipAction(run).play();
    let best = Infinity;
    const a = new THREE.Vector3(), b = new THREE.Vector3();
    for (let k = 1; k < 24; k++) {
      const t = (run.duration * k) / 24;
      mixer.setTime(t);
      if (dev() < 0.06 || armsUp(probe)) continue; // T-pose ou bras levés : ce n'est pas une posture debout
      probe.updateMatrixWorld(true);
      feet[0].getWorldPosition(a);
      feet[1].getWorldPosition(b);
      const d = Math.abs(a.x - b.x) + Math.abs(a.z - b.z);
      if (d < best) { best = d; tpl.restTime = t; }
    }
  }

  // 4) hauteur : chaque animation place le bassin à sa façon ; on mesure le point le plus bas du corps
  //    sur l'animation et on décale le modèle pour que ce point touche le sol (sauf sauts et chutes)
  const f = tpl.fit();
  const probe4 = cloneSkinned(tpl.scene);
  probe4.scale.multiplyScalar(f.k);
  probe4.position.set(f.x, f.y, f.z);
  const holder = new THREE.Group();
  holder.add(probe4);
  const v = new THREE.Vector3();
  const lowest = () => {
    holder.updateMatrixWorld(true);
    let lo = Infinity;
    probe4.traverse((o) => {
      const m = o as THREE.SkinnedMesh;
      if (!m.isSkinnedMesh) return;
      m.skeleton.update();
      const n = m.geometry.attributes.position.count;
      for (let i = 0; i < n; i += 5) { m.getVertexPosition(i, v); v.applyMatrix4(m.matrixWorld); if (v.y < lo) lo = v.y; }
    });
    return lo;
  };
  const resetPose = () => probe4.traverse((o) => (o as THREE.SkinnedMesh).isSkinnedMesh && (o as THREE.SkinnedMesh).skeleton.pose());
  for (const [name, clip] of tpl.clips) {
    if (name === "jump" || name === "fall") continue;
    resetPose();
    const mixer = new THREE.AnimationMixer(probe4);
    mixer.clipAction(clip).play();
    let lo = Infinity;
    for (let k = 0; k < 8; k++) { mixer.setTime((clip.duration * k) / 8); lo = Math.min(lo, lowest()); }
    if (Number.isFinite(lo)) tpl.groundOffset.set(name, -lo);
    if (name === "run") { // pose debout = marche figée à restTime
      mixer.setTime(tpl.restTime);
      const r = lowest();
      if (Number.isFinite(r)) tpl.restOffset = -r;
    }
    mixer.stopAllAction();
    mixer.uncacheRoot(probe4);
  }
}

/** Cherche public/models/<prefix>.glb (et <prefix>_idle.glb, _run.glb …). Renvoie null s'il n'y a pas de modèle rigué. */
let manifest: Promise<Partial<Record<AnimName, string>>> | null = null;
/** public/models/animations.json : { "idle": "idle.fbx", "run": "run.fbx", ... } (noms de fichiers relatifs à public/models/). */
function loadLibrary(): Promise<Partial<Record<AnimName, string>>> {
  manifest ??= (async () => {
    try {
      const url = `${BASE}models/animations.json`;
      if (!(await fileExists(url))) return {};
      const raw = (await (await fetch(url)).json()) as Record<string, string>;
      const out: Partial<Record<AnimName, string>> = {};
      for (const [k, v] of Object.entries(raw)) if (typeof v === "string" && (ANIM_NAMES as string[]).includes(k)) out[k as AnimName] = `${BASE}models/${encodeURI(v)}`;
      return out;
    } catch {
      return {};
    }
  })();
  return manifest;
}

/** Cherche public/models/<prefix>.glb, ses animations <prefix>_idle.glb|.fbx …, et la bibliothèque partagée animations.json. */
export async function discoverRig(prefix: string, height: number): Promise<RigTemplate | null> {
  const url = `${BASE}models/${prefix}.glb`;
  if (!(await fileExists(url))) return null;
  const anims: Partial<Record<AnimName, string>> = {};
  await Promise.all(
    [...ANIM_NAMES, "walk" as const].flatMap((n) =>
      (["glb", "fbx"] as const).map(async (ext) => {
        const u = `${BASE}models/${prefix}_${n}.${ext}`;
        const key = n === "walk" ? "run" : n;
        if (!anims[key] && (await fileExists(u))) anims[key] = u;
      }),
    ),
  );
  const library = await loadLibrary();
  try {
    const tpl = await loadRig({ url, height, anims, library });
    console.info(`[rig] ${prefix}.glb`, { hauteur: height, animations: [...tpl.clips.keys()], osDePieds: tpl.feetCount, poseDebout: +tpl.restTime.toFixed(2), bibliotheque: Object.keys(library).length, pistes: tpl.report, remarques: tpl.notes });
    return tpl;
  } catch (e) {
    console.warn(`[rig] ${prefix}.glb illisible :`, e);
    return null;
  }
}

// ---------- instance jouable ----------
export class RiggedActor {
  readonly root = new THREE.Group(); // pieds à y = 0, face vers +z
  private mixer: THREE.AnimationMixer;
  private actions = new Map<AnimName, THREE.AnimationAction>();
  private cur: AnimName | null = null;
  private curFrozen = false;
  private model: THREE.Object3D;
  private baseY: number;
  private feet: THREE.Object3D[] = [];
  private soleDelta = 0;
  private skinned: THREE.SkinnedMesh[] = [];
  private scanT = Math.random() * 0.25; // décalé d'un personnage à l'autre pour étaler le travail
  private scanFoot: number | null = null;
  private scanBottom = 0;

  constructor(private tpl: RigTemplate) {
    const model = cloneSkinned(tpl.scene);
    // mise à l'échelle : hauteur voulue, pieds au sol, centré (les exports Mixamo sont souvent en centimètres)
    const f = tpl.fit();
    model.scale.multiplyScalar(f.k);
    model.position.set(f.x, f.y, f.z);
    this.model = model;
    this.baseY = f.y;
    model.traverse((o) => {
      const m = o as THREE.Mesh;
      if (m.isMesh) { m.castShadow = true; m.frustumCulled = false; } // la pose change : on évite les disparitions de maillage
    });
    this.root.add(model);
    model.traverse((o) => { if ((o as THREE.Bone).isBone && FOOT_RE.test(o.name)) this.feet.push(o); });
    if (this.feet.length < 2) { // noms d'os inhabituels : on prend les os les plus bas du squelette
      this.root.updateMatrixWorld(true);
      const bones: { o: THREE.Object3D; y: number }[] = [];
      const v = new THREE.Vector3();
      model.traverse((o) => { if ((o as THREE.Bone).isBone) { o.getWorldPosition(v); bones.push({ o, y: v.y }); } });
      this.feet = bones.sort((p, q) => p.y - q.y).slice(0, 4).map((p) => p.o);
    }
    model.traverse((o) => { if ((o as THREE.SkinnedMesh).isSkinnedMesh) this.skinned.push(o as THREE.SkinnedMesh); });
    if (this.feet.length >= 2) this.soleDelta = this.lowestFoot(); // en posture de liaison, le bas du pied est à 0
    this.mixer = new THREE.AnimationMixer(model);
    for (const [name, clip] of tpl.clips) this.actions.set(name, this.mixer.clipAction(clip));
  }

  has(n: AnimName) { return this.tpl.clips.has(n); }
  duration(n: AnimName) { const r = this.resolve(n); return r ? this.tpl.clips.get(r.anim)?.duration ?? 1 : 1; }

  /** Meilleure animation disponible pour un besoin donné ; frozen = on fige la marche sur la pose debout. */
  private resolve(n: AnimName): { anim: AnimName; frozen: boolean } | null {
    const c = this.tpl.clips;
    const pick = (...list: AnimName[]) => list.find((x) => c.has(x));
    switch (n) {
      case "idle": case "parry": case "crouch": {
        const a = pick(n, "idle");
        if (a) return { anim: a, frozen: false };
        return c.has("run") ? { anim: "run", frozen: true } : null;
      }
      case "jump": case "fall": {
        const a = pick(n, n === "jump" ? "fall" : "jump");
        if (a) return { anim: a, frozen: false };
        return c.has("run") ? { anim: "run", frozen: true } : null;
      }
      case "dash": { const a = pick("dash", "run"); return a ? { anim: a, frozen: false } : null; }
      case "attack2": case "attack3": case "kick": case "cast": { const a = pick(n, "attack"); return a ? { anim: a, frozen: false } : null; }
      case "land": { const a = pick("land", "idle"); if (a) return { anim: a, frozen: false }; return c.has("run") ? { anim: "run", frozen: true } : null; }
      default: { const a = pick(n); return a ? { anim: a, frozen: false } : null; }
    }
  }

  /** Joue une animation. Renvoie false si le personnage n'en a aucune qui convienne. */
  play(n: AnimName, o: { once?: boolean; speed?: number; fade?: number } = {}): boolean {
    const r = this.resolve(n);
    if (!r) return false;
    const a = this.actions.get(r.anim)!;
    const speed = r.frozen ? 0 : o.speed ?? 1;
    if (this.cur === n && !o.once) { a.timeScale = speed; return true; }
    for (const [k, other] of this.actions) if (k !== r.anim) other.fadeOut(o.fade ?? 0.12);
    a.reset();
    a.setLoop(o.once ? THREE.LoopOnce : THREE.LoopRepeat, Infinity);
    a.clampWhenFinished = !!o.once;
    if (r.frozen) { a.time = this.tpl.restTime; a.paused = true; } else a.paused = false;
    a.timeScale = speed;
    a.fadeIn(o.fade ?? 0.12).play();
    this.cur = n;
    this.curFrozen = r.frozen;
    return true;
  }

  /** Correction de hauteur "pieds au sol", suivie pendant les fondus entre animations (sinon le corps saute d'un coup). */
  private groundNow(): number {
    let off = 0;
    for (const [name, a] of this.actions) {
      const w = a.getEffectiveWeight();
      if (!w) continue;
      off += w * (name === "run" && this.curFrozen ? this.tpl.restOffset : this.tpl.groundOffset.get(name) ?? 0);
    }
    return off;
  }

  private lowestFoot(): number {
    const v = new THREE.Vector3();
    let lo = Infinity;
    this.root.updateWorldMatrix(true, false);
    for (const f of this.feet) { f.getWorldPosition(v); this.root.worldToLocal(v); if (v.y < lo) lo = v.y; }
    return lo;
  }

  /** Point le plus bas du corps (vrais sommets) : précis, donc réservé aux poses fixes et mesuré rarement. */
  private exactBottom(): number {
    const v = new THREE.Vector3();
    let lo = Infinity;
    this.root.updateWorldMatrix(true, false);
    this.model.updateMatrixWorld(true);
    for (const m of this.skinned) {
      m.skeleton.update();
      const n = m.geometry.attributes.position.count;
      for (let i = 0; i < n; i += 6) { m.getVertexPosition(i, v); v.applyMatrix4(m.matrixWorld); this.root.worldToLocal(v); if (v.y < lo) lo = v.y; }
    }
    return lo;
  }

  update(dt: number) {
    this.mixer.update(dt);
    if (this.feet.length >= 2) {
      // pieds au sol, mesurés en continu sur les os des pieds (indépendant des unités et de la hauteur du bassin dans l'animation)
      if (this.cur !== "jump" && this.cur !== "fall" && this.cur !== "death") {
        const foot = this.lowestFoot();
        // le point le plus bas n'est pas toujours le pied (genou au sol, accroupi, appui sur les mains) : de temps en temps
        // on mesure les vrais sommets, et entre deux mesures on suit les pieds
        let bottom = foot - this.soleDelta;
        if (this.skinned.length) {
          this.scanT += dt;
          if (this.scanFoot === null || this.scanT > 0.25) { this.scanT = 0; this.scanFoot = foot; this.scanBottom = this.exactBottom(); }
          bottom = foot - this.scanFoot + this.scanBottom;
        } else this.scanFoot = null;
        const target = this.model.position.y - bottom;
        this.model.position.y += (target - this.model.position.y) * Math.min(1, dt * 20);
      }
    } else this.model.position.y = this.baseY + this.groundNow(); // pas d'os de pieds : correction mesurée à l'avance
  }
  get frozen() { return this.curFrozen; }
}
