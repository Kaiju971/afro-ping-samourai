import * as THREE from "three";
import type { CharacterDef } from "./characters";
import { discoverRig, type RigTemplate, type RiggedActor } from "./rigged";
import { loadHeroModel } from "./Player";
import { buildMenuDecor } from "./menuDecor";
import { applyAfro } from "./afro";
import {
  Backdrop,
  findImage,
  type FxSpec,
  type LayerSpec,
  type LoadResult,
} from "./backdrop";

// Images du menu (public/backgrounds/) : menu_bg, menu_mid, menu_fg en .png / .jpg / .webp
const MENU_LAYERS: LayerSpec[] = [
  { name: "menu_bg", role: "bg", z: -60, speed: 0, sway: 0.6, anchorY: 0.3 }, // fond lointain
  { name: "menu_mid", role: "mid", z: -22, speed: 0, sway: 0.5 }, // plan moyen (derrière le héros)
  { name: "menu_fg", role: "fg", z: 3, speed: 0, sway: 0.04 }, // avant-plan (devant le héros, PNG transparent)
];
const MENU_FX: FxSpec = { mist: "auto", leaves: "auto", rays: true }; // effets animés par-dessus

let introDone = false; // la grande arrivée du héros ne se joue qu'une fois par session
const INTRO_DUR = 4.2; // 1re arrivée
const SWITCH_DUR = 2.6; // arrivée quand on change de personnage

export type StageMode = "main" | "forge" | "side";
// Cadrage du héros selon l'écran : x = décalage (x la largeur dispo), s = taille, rim/key = lumières
const MODES: Record<
  StageMode,
  { x: number; s: number; rim: number; key: number }
> = {
  main: { x: 0.6, s: 1.35, rim: 1, key: 1 }, // accueil : le héros en grand (décalé à gauche du bouton JOUER)
  forge: { x: 0.85, s: 1.25, rim: 1.7, key: 1.1 }, // forge : lumière du sabre renforcée
  side: { x: 1.35, s: 0.9, rim: 0.8, key: 0.8 }, // niveaux / extra : plus discret
};

// Scène 3D des menus : héros en pose "lobby", lumière de contour de la couleur du sabre,
// braises, légère rotation qui suit la souris.
export class MenuStage {
  private renderer = new THREE.WebGLRenderer({ antialias: true });
  private scene = new THREE.Scene();
  private camera = new THREE.PerspectiveCamera(30, 1, 0.1, 200);
  private hero = new THREE.Group();
  private model: THREE.Object3D | null = null;
  private sprite: THREE.Mesh | null = null;
  private rigActor: RiggedActor | null = null; // personnage rigué animé (public/models/<id>.glb)
  private halo: THREE.Sprite | null = null;
  private afro: THREE.Object3D | null = null;
  private key = new THREE.DirectionalLight(0xff9a8a, 3);
  private rim = new THREE.DirectionalLight(0xfff2c0, 5);
  private fill = new THREE.DirectionalLight(0xb8c4ff, 2.5); // lumière de face : le héros reste lisible
  private ground: THREE.Mesh;
  private aura: THREE.Mesh;
  private embers: THREE.Points;
  private emberPos = new Float32Array(120 * 3);
  private emberSpd = new Float32Array(120);

  private decor: {
    group: THREE.Object3D;
    update(dt: number, t: number, heroX: number): void;
  };
  private backdrop: Backdrop;
  private hemi: THREE.HemisphereLight;
  private mode: StageMode = "main";
  private cur = { x: 0, s: 1.35, rim: 1, key: 1 };
  private dragging = false;
  private lastX = 0;
  private swordColor = 0xfff2c0;
  private afroColor = 0x1a1210;
  private raf = 0;
  private introOn = false;
  private introDur = INTRO_DUR;
  private charDef: CharacterDef | null = null;
  private ready = false;
  private swapToken = 0;
  private introT = 0;
  private t = 0;
  private disposed = false;

  constructor(private container: HTMLElement) {
    const sc = this.scene;
    sc.fog = new THREE.Fog(0x4a1e2c, 6, 62); // brume épaisse rouge sombre : le torii lointain se devine à peine
    this.hemi = new THREE.HemisphereLight(0xff8a8a, 0x1a2030, 1.5);
    sc.add(this.hemi);
    this.decor = buildMenuDecor(sc);
    this.backdrop = new Backdrop(sc, this.camera, false);
    this.backdrop.load(MENU_LAYERS, MENU_FX).then((r) => this.onBackdrop(r));

    this.key.position.set(-3, 4, 5);
    this.key.castShadow = true;
    Object.assign(this.key.shadow.camera, {
      left: -4,
      right: 4,
      top: 5,
      bottom: -2,
      far: 20,
    });
    this.rim.position.set(3, 2, -4);
    this.fill.position.set(2, 2, 6);
    sc.add(this.key, this.rim, this.fill, this.hero);

    this.ground = new THREE.Mesh(
      new THREE.CircleGeometry(2.6, 48),
      new THREE.MeshStandardMaterial({
        color: 0x3a3a46,
        roughness: 0.7,
        metalness: 0.4,
      }),
    );
    this.ground.rotation.x = -Math.PI / 2;
    this.ground.receiveShadow = true;
    this.aura = new THREE.Mesh(
      new THREE.RingGeometry(1.5, 1.62, 64),
      new THREE.MeshBasicMaterial({
        color: 0xfff2c0,
        transparent: true,
        opacity: 0.6,
        side: THREE.DoubleSide,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      }),
    );
    this.aura.rotation.x = -Math.PI / 2;
    this.aura.position.y = 0.02;
    sc.add(this.ground, this.aura);

    for (let i = 0; i < 120; i++) {
      this.emberPos[i * 3] = (Math.random() - 0.5) * 12;
      this.emberPos[i * 3 + 1] = Math.random() * 6;
      this.emberPos[i * 3 + 2] = -4 + Math.random() * 6;
      this.emberSpd[i] = 0.2 + Math.random() * 0.5;
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(this.emberPos, 3));
    this.embers = new THREE.Points(
      g,
      new THREE.PointsMaterial({
        color: 0xffa050,
        size: 0.05,
        transparent: true,
        opacity: 0.8,
      }),
    );
    this.embers.frustumCulled = false;
    sc.add(this.embers);

    this.renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
    this.renderer.shadowMap.enabled = true;
    container.appendChild(this.renderer.domElement);
    this.camera.position.set(0, 1.5, 6.5);
    this.resize();
    addEventListener("resize", this.resize);
    addEventListener("pointerdown", this.onDown);
    addEventListener("pointermove", this.onMove);
    addEventListener("pointerup", this.onUp);
    addEventListener("pointercancel", this.onUp);
  }

  async init() {
    // Une illustration du héros (public/hero/hero_menu.png ou .webp, fond transparent) remplace le modèle 3D dans les menus.
    if (this.charDef) await this.showCharacter(this.charDef);
    else {
      const art = await findImage("hero_menu", "hero");
      if (art) await this.useArt(art);
      else await this.useModel();
    }
    if (this.disposed) return;
    this.ready = true;
    this.applyLook();
    this.cur.x = this.targetX();
    this.introOn = !introDone;
    if (!this.introOn) document.body.classList.add("menu-ready");
    let last = performance.now();
    const loop = (now: number) => {
      this.raf = requestAnimationFrame(loop);
      this.tick(Math.min((now - last) / 1000, 1 / 30));
      last = now;
    };
    this.raf = requestAnimationFrame(loop);
  }

  private async useModel() {
    const model = (await loadHeroModel()).clone(true); // copie : le jeu garde son propre modèle
    if (this.disposed) return;
    model.traverse((o) => {
      const m = o as THREE.Mesh;
      if (m.isMesh) {
        m.castShadow = true;
        if (o.name === "Ping_Afro") this.afro = o;
      }
    });
    this.afro?.position.set(0, 0, 0);
    this.model = model;
    this.hero.add(model);
    this.hero.rotation.y = -0.45;
  }

  /** Change le personnage affiché dans le menu ; le nouveau personnage arrive en marchant. */
  setCharacter(def: CharacterDef) {
    if (this.charDef?.id === def.id) return;
    const first = !this.charDef;
    this.charDef = def;
    if (first || !this.ready) return; // au tout début, init() s'en charge
    void this.showCharacter(def).then(() => {
      if (this.disposed) return;
      this.introDur = SWITCH_DUR;
      this.introT = 0;
      this.introOn = true;
    });
  }

  private clearHero() {
    for (const o of [this.sprite, this.halo, this.model]) if (o) this.hero.remove(o);
    if (this.rigActor) this.hero.remove(this.rigActor.root);
    this.rigActor = null;
    this.sprite = null;
    this.halo = null;
    this.model = null;
    this.afro = null;
  }

  private async showCharacter(def: CharacterDef) {
    const token = ++this.swapToken;
    this.clearHero();
    const tpl = await discoverRig(def.id, def.menuHeight); // modèle rigué déposé ? il marche et respire dans le menu
    if (token !== this.swapToken) return;
    if (tpl) {
      this.useRig(tpl);
      this.applyLook();
      return;
    }
    try {
      await this.useArt(def.art, def.menuHeight);
    } catch {
      if (def.kind === "model") await this.useModel(); // image absente : modèle 3D de secours
    }
    if (token !== this.swapToken) this.clearHero(); // un autre changement est arrivé entre-temps
    this.applyLook();
  }

  private useRig(tpl: RigTemplate) {
    const actor = tpl.instantiate();
    this.rigActor = actor;
    this.hero.add(actor.root);
    this.hero.rotation.y = -0.3; // légèrement tourné vers le menu
    actor.play("idle");
  }

  private async useArt(url: string, height = 2.0) {
    const tex = await new THREE.TextureLoader().loadAsync(url);
    if (this.disposed) return;
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 8;
    const H = height,
      ia = tex.image.width / tex.image.height;
    const geo = new THREE.PlaneGeometry(H * ia, H);
    geo.translate(0, H / 2, 0); // pieds posés au sol
    this.sprite = new THREE.Mesh(
      geo,
      new THREE.MeshBasicMaterial({
        map: tex,
        transparent: true,
        toneMapped: false,
        fog: false,
        side: THREE.DoubleSide,
      }),
    );
    this.hero.add(this.sprite);
    // halo lumineux derrière lui, de la couleur du sabre équipé
    const cv = document.createElement("canvas");
    cv.width = cv.height = 128;
    const c = cv.getContext("2d")!;
    const g = c.createRadialGradient(64, 64, 0, 64, 64, 64);
    g.addColorStop(0, "rgba(255,255,255,1)");
    g.addColorStop(1, "rgba(255,255,255,0)");
    c.fillStyle = g;
    c.fillRect(0, 0, 128, 128);
    this.halo = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: new THREE.CanvasTexture(cv),
        color: this.swordColor,
        transparent: true,
        opacity: 0.5,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        fog: false,
      }),
    );
    this.halo.scale.set(4.2, 4.2, 1);
    this.halo.position.set(0, 1.1, -0.3);
    this.hero.add(this.halo);
    this.hero.rotation.y = 0;
  }

  // Images de fond trouvées : on masque le décor 3D de secours et on accorde la lumière du héros à leurs couleurs.
  private onBackdrop(r: LoadResult) {
    if (this.disposed || !(r.bg || r.mid)) return;
    this.decor.group.visible = false;
    this.ground.material = new THREE.ShadowMaterial({ opacity: 0.4 }); // le sol peint reçoit l'ombre du héros
    const avg = this.backdrop.avg;
    if (!avg) return;
    const white = new THREE.Color(1, 1, 1);
    const base = avg
      .clone()
      .multiplyScalar(1 / Math.max(avg.r, avg.g, avg.b, 0.001)); // teinte dominante, à pleine luminosité
    this.hemi.color.copy(base).lerp(white, 0.35);
    this.hemi.groundColor.copy(base).multiplyScalar(0.3);
    this.fill.color.copy(base).lerp(white, 0.5);
    this.key.color.copy(white).lerp(base, 0.3);
  }

  setMode(m: StageMode) {
    this.mode = m;
  }
  setLook(swordColor: number, afroColor: number) {
    this.swordColor = swordColor;
    this.afroColor = afroColor;
    this.applyLook();
  }

  private applyLook() {
    this.rim.color.setHex(this.swordColor);
    this.halo?.material.color.setHex(this.swordColor);
    (this.aura.material as THREE.MeshBasicMaterial).color.setHex(
      this.swordColor,
    );
    if (this.afro) applyAfro(this.afro as THREE.Mesh, this.afroColor);
  }

  private targetX() {
    return MODES[this.mode].x * (this.camera.aspect > 1.3 ? 1.7 : 0);
  }

  private tick(dt: number) {
    this.t += dt;
    const m = MODES[this.mode],
      k = Math.min(1, 3 * dt);
    this.cur.x += (this.targetX() - this.cur.x) * k;
    this.cur.s += (m.s - this.cur.s) * k;
    this.cur.rim += (m.rim - this.cur.rim) * k;
    this.cur.key += (m.key - this.cur.key) * k;

    this.hero.position.x = this.cur.x;
    this.hero.scale.setScalar(this.cur.s);
    if (this.model)
      this.model.scale.set(
        0.95,
        0.95 * (1 + Math.sin(this.t * 2.2) * 0.012),
        0.95,
      ); // respiration
    if (this.sprite) this.sprite.scale.y = 1 + Math.sin(this.t * 2.2) * 0.012; // respiration de l'illustration
    if (this.halo)
      this.halo.material.opacity = 0.45 + Math.sin(this.t * 1.6) * 0.08;
    if (this.afro) this.afro.position.x = Math.sin(this.t * 1.5) * 0.012;

    // Arrivée façon menu de jeu de guerre : le héros marche depuis le fond vers le joueur, puis s'arrête
    this.ground.visible = this.aura.visible = !this.introOn;
    if (this.introOn) {
      this.introT += dt;
      const p = Math.min(1, this.introT / this.introDur),
        e = 1 - Math.pow(1 - p, 2),
        walk = 1 - e;
      this.hero.position.x = this.cur.x * (0.35 + 0.65 * e);
      this.hero.position.z = -16 * walk;
      this.hero.position.y =
        Math.abs(Math.sin(this.introT * 7.5)) * 0.16 * (0.3 + 0.7 * walk); // pas lourds, de plus en plus doux
      this.hero.rotation.z = Math.sin(this.introT * 7.5) * 0.05 * walk; // balancement de marche
      if (this.rigActor) {
        this.hero.position.y = 0;
        this.rigActor.play("run", { speed: 0.5 + 1.1 * walk }); // vraie marche, qui ralentit à l'arrivée
      }
      if (this.sprite)
        (this.sprite.material as THREE.MeshBasicMaterial).opacity = Math.min(
          1,
          this.introT / 0.9,
        );
      if (p >= 1) {
        this.introOn = false;
        introDone = true;
        this.introDur = SWITCH_DUR;
        this.hero.position.set(this.cur.x, 0, 0);
        this.hero.rotation.z = 0;
        this.rigActor?.play("idle");
        document.body.classList.add("menu-ready"); // l'interface du menu apparaît
      }
    }

    this.ground.position.x = this.aura.position.x = this.cur.x;
    this.decor.update(dt, this.t, this.cur.x);
    this.aura.scale.setScalar(this.cur.s * (1 + Math.sin(this.t * 2) * 0.03));
    (this.aura.material as THREE.MeshBasicMaterial).opacity =
      0.45 + Math.sin(this.t * 2) * 0.2;
    this.key.intensity = 5.5 * this.cur.key;
    this.rim.intensity = 5 * this.cur.rim;

    for (let i = 0; i < 120; i++) {
      this.emberPos[i * 3 + 1] += this.emberSpd[i] * dt;
      this.emberPos[i * 3] += Math.sin(this.t + i) * 0.1 * dt;
      if (this.emberPos[i * 3 + 1] > 6) this.emberPos[i * 3 + 1] = 0;
    }
    this.embers.geometry.attributes.position.needsUpdate = true;

    this.rigActor?.update(dt);
    // caméra façon Call of Duty : elle avance doucement pendant l'arrivée, puis flotte légèrement
    const kc = this.introOn ? 1 - Math.min(1, this.introT / this.introDur) : 0;
    this.camera.position.set(
      Math.sin(this.t * 0.31) * 0.12 + kc * 0.5,
      1.5 + Math.sin(this.t * 0.47) * 0.05 + kc * 0.15,
      6.5 + kc * 1.2,
    );
    this.camera.lookAt(0, 1.25, 0);
    this.backdrop.update(dt, this.t, 0, this.camera.position.y, 1.25);
    this.renderer.render(this.scene, this.camera);
  }

  // Le héros est statique : il ne tourne que si on clique, maintient et glisse (hors boutons / cartes).
  private onDown = (e: PointerEvent) => {
    if ((e.target as HTMLElement).closest("button, .card, input, a")) return;
    this.dragging = true;
    this.lastX = e.clientX;
  };
  private onMove = (e: PointerEvent) => {
    if (!this.dragging) return;
    this.hero.rotation.y += (e.clientX - this.lastX) * 0.012;
    if (this.sprite)
      this.hero.rotation.y = Math.max(
        -0.7,
        Math.min(0.7, this.hero.rotation.y),
      ); // une illustration ne peut pas tourner à 360°
    this.lastX = e.clientX;
  };
  private onUp = () => {
    this.dragging = false;
  };
  private resize = () => {
    const w = this.container.clientWidth || innerWidth,
      h = this.container.clientHeight || innerHeight;
    this.renderer.setSize(w, h);
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
  };

  dispose() {
    this.disposed = true;
    this.backdrop.dispose();
    cancelAnimationFrame(this.raf);
    removeEventListener("resize", this.resize);
    removeEventListener("pointerdown", this.onDown);
    removeEventListener("pointermove", this.onMove);
    removeEventListener("pointerup", this.onUp);
    removeEventListener("pointercancel", this.onUp);
    this.renderer.dispose();
    this.renderer.domElement.remove();
  }
}
