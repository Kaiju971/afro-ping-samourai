import * as THREE from "three";
import {
  GLTFLoader,
  type GLTF,
} from "three/examples/jsm/loaders/GLTFLoader.js";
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

export type AnimName =
  | "idle"
  | "run"
  | "jump"
  | "fall"
  | "attack"
  | "hurt"
  | "dash"
  | "parry"
  | "death"
  | "crouch";
export const ANIM_NAMES: AnimName[] = [
  "idle",
  "run",
  "jump",
  "fall",
  "attack",
  "hurt",
  "dash",
  "parry",
  "death",
  "crouch",
];

export interface RigSpec {
  url: string;
  height: number; // hauteur voulue en jeu (le héros mesure ~2)
  anims?: Partial<Record<AnimName, string>>; // fichiers d'animation supplémentaires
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
      if (new TextDecoder().decode(buf.slice(0, 4)) !== "glTF")
        throw new Error(`Modèle introuvable : ${url}`);
      return new GLTFLoader().parseAsync(buf, "");
    })();
    cache.set(url, p);
    p.catch(() => cache.delete(url));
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

/** Retire le déplacement du bassin : l'animation se joue "sur place" (c'est le jeu qui déplace le personnage). */
function inPlace(clip: THREE.AnimationClip): THREE.AnimationClip {
  const c = clip.clone();
  c.tracks = c.tracks.filter(
    (t) => !/(hips|pelvis|root)[^.]*\.position$/i.test(t.name),
  );
  return c;
}

export class RigTemplate {
  readonly clips = new Map<AnimName, THREE.AnimationClip>();
  restTime = 0; // instant de la marche où les pieds sont le plus rapprochés (pose "debout")
  constructor(
    readonly scene: THREE.Object3D,
    readonly height: number,
  ) {}

  instantiate(): RiggedActor {
    return new RiggedActor(this);
  }
}

export async function loadRig(spec: RigSpec): Promise<RigTemplate> {
  const gltf = await loadGLTF(spec.url);
  const tpl = new RigTemplate(gltf.scene, spec.height);

  // 1) clips du fichier principal
  const loose: THREE.AnimationClip[] = [];
  for (const clip of gltf.animations) {
    const hit = PATTERNS.find(
      ([name, re]) => re.test(clip.name) && !tpl.clips.has(name),
    );
    if (hit) tpl.clips.set(hit[0], inPlace(clip));
    else loose.push(clip);
  }
  // clips génériques : le premier devient la course (et sert de pose d'attente si rien d'autre)
  if (loose.length && !tpl.clips.has("run"))
    tpl.clips.set("run", inPlace(loose[0]));

  // 2) fichiers d'animation séparés (Mixamo : un fichier par animation)
  await Promise.all(
    Object.entries(spec.anims ?? {}).map(async ([name, url]) => {
      try {
        const g = await loadGLTF(url as string);
        if (g.animations[0])
          tpl.clips.set(name as AnimName, inPlace(g.animations[0]));
      } catch {
        /* animation absente : on l'ignore */
      }
    }),
  );

  // 3) pose "debout" : instant de la marche où les pieds se croisent
  const run = tpl.clips.get("run");
  if (run && !tpl.clips.has("idle")) {
    const probe = cloneSkinned(tpl.scene);
    const feet: THREE.Object3D[] = [];
    probe.traverse((o) => {
      if (/foot|ankle/i.test(o.name) && !/toe/i.test(o.name)) feet.push(o);
    });
    if (feet.length >= 2) {
      const mixer = new THREE.AnimationMixer(probe);
      const action = mixer.clipAction(run);
      action.play();
      let best = Infinity;
      const a = new THREE.Vector3(),
        b = new THREE.Vector3();
      for (let k = 0; k < 24; k++) {
        const t = (run.duration * k) / 24;
        mixer.setTime(t);
        probe.updateMatrixWorld(true);
        feet[0].getWorldPosition(a);
        feet[1].getWorldPosition(b);
        const d = Math.abs(a.x - b.x) + Math.abs(a.z - b.z);
        if (d < best) {
          best = d;
          tpl.restTime = t;
        }
      }
    }
  }
  return tpl;
}

/** Cherche public/models/<prefix>.glb (et <prefix>_idle.glb, _run.glb …). Renvoie null s'il n'y a pas de modèle rigué. */
export async function discoverRig(
  prefix: string,
  height: number,
): Promise<RigTemplate | null> {
  const url = `${BASE}models/${prefix}.glb`;
  if (!(await fileExists(url))) return null;
  const anims: Partial<Record<AnimName, string>> = {};
  await Promise.all(
    [...ANIM_NAMES, "walk" as const].map(async (n) => {
      const u = `${BASE}models/${prefix}_${n}.glb`;
      if (await fileExists(u)) anims[n === "walk" ? "run" : n] = u;
    }),
  );
  try {
    return await loadRig({ url, height, anims });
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

  constructor(private tpl: RigTemplate) {
    const model = cloneSkinned(tpl.scene);
    // mise à l'échelle : hauteur voulue, pieds au sol, centré (les exports Mixamo sont souvent en centimètres)
    const box = new THREE.Box3().setFromObject(model);
    const h = box.max.y - box.min.y || 1;
    model.scale.multiplyScalar(tpl.height / h);
    const box2 = new THREE.Box3().setFromObject(model);
    model.position.set(
      -(box2.min.x + box2.max.x) / 2,
      -box2.min.y,
      -(box2.min.z + box2.max.z) / 2,
    );
    model.traverse((o) => {
      const m = o as THREE.Mesh;
      if (m.isMesh) {
        m.castShadow = true;
        m.frustumCulled = false;
      } // la pose change : on évite les disparitions de maillage
    });
    this.root.add(model);
    this.mixer = new THREE.AnimationMixer(model);
    for (const [name, clip] of tpl.clips)
      this.actions.set(name, this.mixer.clipAction(clip));
  }

  has(n: AnimName) {
    return this.tpl.clips.has(n);
  }
  duration(n: AnimName) {
    return this.tpl.clips.get(n)?.duration ?? 1;
  }

  /** Meilleure animation disponible pour un besoin donné ; frozen = on fige la marche sur la pose debout. */
  private resolve(n: AnimName): { anim: AnimName; frozen: boolean } | null {
    const c = this.tpl.clips;
    const pick = (...list: AnimName[]) => list.find((x) => c.has(x));
    switch (n) {
      case "idle":
      case "parry":
      case "crouch": {
        const a = pick(n, "idle");
        if (a) return { anim: a, frozen: false };
        return c.has("run") ? { anim: "run", frozen: true } : null;
      }
      case "jump":
      case "fall": {
        const a = pick(n, n === "jump" ? "fall" : "jump");
        if (a) return { anim: a, frozen: false };
        return c.has("run") ? { anim: "run", frozen: true } : null;
      }
      case "dash": {
        const a = pick("dash", "run");
        return a ? { anim: a, frozen: false } : null;
      }
      default: {
        const a = pick(n);
        return a ? { anim: a, frozen: false } : null;
      }
    }
  }

  /** Joue une animation. Renvoie false si le personnage n'en a aucune qui convienne. */
  play(
    n: AnimName,
    o: { once?: boolean; speed?: number; fade?: number } = {},
  ): boolean {
    const r = this.resolve(n);
    if (!r) return false;
    const a = this.actions.get(r.anim)!;
    const speed = r.frozen ? 0 : (o.speed ?? 1);
    if (this.cur === n && !o.once) {
      a.timeScale = speed;
      return true;
    }
    for (const [k, other] of this.actions)
      if (k !== r.anim) other.fadeOut(o.fade ?? 0.12);
    a.reset();
    a.setLoop(o.once ? THREE.LoopOnce : THREE.LoopRepeat, Infinity);
    a.clampWhenFinished = !!o.once;
    if (r.frozen) {
      a.time = this.tpl.restTime;
      a.paused = true;
    } else a.paused = false;
    a.timeScale = speed;
    a.fadeIn(o.fade ?? 0.12).play();
    this.cur = n;
    this.curFrozen = r.frozen;
    return true;
  }

  update(dt: number) {
    this.mixer.update(dt);
  }
  get frozen() {
    return this.curFrozen;
  }
}
