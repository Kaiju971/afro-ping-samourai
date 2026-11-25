import * as THREE from "three";
import type { JutsuDef } from "./jutsu";
import type { AreaOpts } from "./Enemies";

// Animations et dégâts des jutsu. Chaque effet est une petite séquence qui se joue dans le temps du jeu
// (donc au ralenti pendant la cinématique : on voit bien le combo à travers l'écran voilé).

export interface FxCtx {
  x: number; y: number; face: number;
  /** Dégâts dans une zone : k = part (0..1) de la puissance totale du jutsu. */
  hit: (x0: number, x1: number, ymax: number, k: number, o?: AreaOpts) => void;
  sparks: (x: number, y: number, color: number, n: number) => void;
  foes?: number[]; // positions des ennemis (effets visuels)
  shake: (amount: number) => void;
}

interface Act { t: number; dur: number; step: (t: number, dt: number) => void; objs: THREE.Object3D[] }

export class JutsuFx {
  private acts: Act[] = [];
  private lite = false; // jutsu simple : version plus petite de l'animation
  constructor(private scene: THREE.Scene) {}

  // ----- petits outils -----
  private mesh(geo: THREE.BufferGeometry, color: number, opacity = 1, additive = true) {
    const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({
      color, transparent: true, opacity, depthWrite: false, side: THREE.DoubleSide,
      blending: additive ? THREE.AdditiveBlending : THREE.NormalBlending,
    }));
    this.scene.add(m);
    return m;
  }
  private bolt(x: number, color: number, top = 12) {
    const g = new THREE.Group();
    let px = x, py = top;
    while (py > 0.2) {
      const nx = x + (Math.random() - 0.5) * 1.8, ny = Math.max(0, py - 1.4 - Math.random() * 0.8);
      const len = Math.hypot(nx - px, ny - py);
      const seg = new THREE.Mesh(new THREE.BoxGeometry(0.16, len, 0.05), new THREE.MeshBasicMaterial({ color, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
      seg.position.set((px + nx) / 2, (py + ny) / 2, 0.2);
      seg.rotation.z = Math.atan2(nx - px, py - ny) * -1;
      g.add(seg);
      px = nx; py = ny;
    }
    this.scene.add(g);
    return g;
  }
  private fade(o: THREE.Object3D, a: number) {
    o.traverse((c) => { const m = (c as THREE.Mesh).material as THREE.Material | undefined; if (m) { m.opacity = Math.max(0, a); m.transparent = true; } });
  }
  private act(dur: number, objs: THREE.Object3D[], step: Act["step"]) {
    this.acts.push({ t: 0, dur, step, objs });
  }

  cast(d: JutsuDef, c: FxCtx) {
    this.lite = !!d.lite;
    c.shake(this.lite ? 0.15 : 0.5);
    this[d.fx](d, c);
  }

  update(dt: number) {
    for (let i = this.acts.length - 1; i >= 0; i--) {
      const a = this.acts[i];
      a.t += dt;
      a.step(a.t, dt);
      if (a.t >= a.dur) {
        for (const o of a.objs) {
          this.scene.remove(o);
          o.traverse((c) => { const m = c as THREE.Mesh; m.geometry?.dispose(); (m.material as THREE.Material | undefined)?.dispose(); });
        }
        this.acts.splice(i, 1);
      }
    }
  }
  clear() { for (const a of this.acts) a.dur = 0; this.update(0); }

  // ===== A1 Tenchi Raijin : éclair + pics de pierre =====
  private spikes(d: JutsuDef, c: FxCtx) {
    const bx = c.x + c.face * 2.4, bolt = this.bolt(bx, d.color);
    const spikes = Array.from({ length: this.lite ? 3 : 7 }, (_, i) => {
      const m = this.mesh(new THREE.ConeGeometry(0.75, 1, 6), 0x8a7a6a, 1, false);
      const x = c.x + c.face * (2.8 + i * 1.9);
      m.position.set(x, 0, 0.2); m.scale.y = 0.01;
      return { m, x, delay: 0.15 + i * 0.09, done: false };
    });
    this.act(2, [bolt, ...spikes.map((s) => s.m)], (t) => {
      this.fade(bolt, 1 - t / 0.5);
      for (const s of spikes) {
        const lt = t - s.delay;
        if (lt <= 0) continue;
        const h = lt < 0.16 ? lt / 0.16 : lt < 1 ? 1 : Math.max(0, 1 - (lt - 1) / 0.35);
        s.m.scale.y = 3.6 * h + 0.01;
        s.m.position.y = s.m.scale.y / 2;
        if (!s.done) { s.done = true; c.hit(s.x - 1.1, s.x + 1.1, 4, 1 / spikes.length, { stun: 0.9 }); c.sparks(s.x, 0.4, d.color, 8); c.shake(0.25); }
      }
    });
  }

  // ===== A2 Raikō Suijin : pluie + éclairs multiples =====
  private bolts(d: JutsuDef, c: FxCtx) {
    const N = this.lite ? 3 : 9, rain = new THREE.Points(new THREE.BufferGeometry(), new THREE.PointsMaterial({ color: d.color2, size: 0.14, transparent: true, depthWrite: false }));
    const pos = new Float32Array(180 * 3), ox = new Float32Array(180), oy = new Float32Array(180);
    for (let i = 0; i < 180; i++) { ox[i] = c.x + (Math.random() - 0.5) * 26; oy[i] = Math.random() * 11; }
    rain.geometry.setAttribute("position", new THREE.BufferAttribute(pos, 3)); rain.frustumCulled = false;
    this.scene.add(rain);
    const strikes = Array.from({ length: N }, (_, i) => ({ x: c.x + (Math.random() - 0.5) * 20, delay: 0.2 + i * 0.16, g: null as THREE.Group | null, born: 0 }));
    const objs: THREE.Object3D[] = [rain];
    this.act(2.6, objs, (t, dt) => {
      for (let i = 0; i < 180; i++) { oy[i] -= 24 * dt; if (oy[i] < 0) oy[i] = 11; pos[i * 3] = ox[i]; pos[i * 3 + 1] = oy[i]; pos[i * 3 + 2] = 0.5; }
      rain.geometry.attributes.position.needsUpdate = true;
      for (const s of strikes) {
        if (!s.g && t > s.delay) {
          s.g = this.bolt(s.x, d.color); s.born = t; objs.push(s.g);
          c.hit(s.x - 1.4, s.x + 1.4, 4, 1 / N, { stun: 0.5 }); c.sparks(s.x, 0.3, d.color, 8); c.shake(0.15);
        }
        if (s.g) this.fade(s.g, 1 - (t - s.born) / 0.3);
      }
    });
  }

  // ===== A3 Shiden no Arashi : tornade violette qui traverse tout =====
  private tornado(d: JutsuDef, c: FxCtx) {
    const g = new THREE.Group();
    for (let i = 0; i < 6; i++) {
      const cone = this.mesh(new THREE.ConeGeometry(0.5 + i * 0.28, 1.1, 10, 1, true), i % 2 ? d.color : d.color2, 0.6);
      cone.rotation.x = Math.PI; cone.position.y = 0.6 + i * 0.85; g.add(cone);
    }
    this.scene.add(g);
    let tick = 0;
    const dur = this.lite ? 0.9 : 1.4;
    this.act(dur, [g], (t, dt) => {
      const x = c.x + c.face * (1.5 + t * 15);
      g.position.set(x, 0, 0.3);
      g.children.forEach((k, i) => { k.rotation.y += dt * (9 + i * 2); });
      g.scale.setScalar(1 + Math.sin(t * 12) * 0.05);
      tick += dt;
      if (tick > 0.1) { tick = 0; c.hit(x - 1.9, x + 1.9, 4.5, 1 / 13, { knock: 5 }); c.sparks(x, 1.5, d.color, 4); }
      this.fade(g, t > dur - 0.3 ? (dur - t) / 0.3 : 1);
    });
  }

  // ===== A4 Gōka Hekireki : colonne de flammes + foudre =====
  private blast(d: JutsuDef, c: FxCtx) {
    const X = c.x + c.face * 3.8;
    const col = this.mesh(new THREE.CylinderGeometry(1.1, 1.8, 9, 14, 1, true), d.color, 0.75);
    const core = this.mesh(new THREE.CylinderGeometry(0.4, 0.8, 9, 10, 1, true), d.color2, 0.9);
    const ring = this.mesh(new THREE.RingGeometry(0.8, 1.2, 28), d.color2, 0.9); ring.rotation.x = -Math.PI / 2;
    col.position.set(X, 4.5, 0.2); core.position.set(X, 4.5, 0.2); ring.position.set(X, 0.1, 0.2);
    const bolts = [-1.6, 0, 1.6].map((o) => this.bolt(X + o, d.color2));
    let h1 = false, h2 = false;
    this.act(1.6, [col, core, ring, ...bolts], (t) => {
      const k = Math.min(1, t / 0.25);
      col.scale.set(k, 1, k); core.scale.set(k, 1, k); ring.scale.setScalar(1 + t * 7);
      this.fade(ring, 1 - t / 1.1); this.fade(col, t > 1 ? (1.6 - t) / 0.6 : 0.75); this.fade(core, t > 1 ? (1.6 - t) / 0.6 : 0.9);
      bolts.forEach((b) => this.fade(b, 1 - t / 0.4));
      if (!h1 && t > 0.3) { h1 = true; c.hit(X - 4.4, X + 4.4, 5.5, 0.65, { stun: 0.7, knock: 5, cx: X }); c.sparks(X, 1, d.color, 24); c.shake(0.9); }
      if (!h2 && t > 0.8) { h2 = true; c.hit(X - 3.6, X + 3.6, 5.5, 0.35, { stun: 0.4 }); c.sparks(X, 1, d.color2, 14); }
    });
  }

  // ===== B1 Fūjin no Ryūboku : vortex de poussière et de roches =====
  private vortex(d: JutsuDef, c: FxCtx) {
    const X = c.x + c.face * 4.4, g = new THREE.Group();
    const funnel = this.mesh(new THREE.ConeGeometry(2.4, 5, 14, 1, true), d.color, 0.35); funnel.rotation.x = Math.PI; funnel.position.y = 2.6; g.add(funnel);
    const rocks = Array.from({ length: 14 }, (_, i) => {
      const r = this.mesh(new THREE.BoxGeometry(0.3, 0.3, 0.3), d.color2, 1, false); g.add(r);
      return { r, a: (i / 14) * Math.PI * 2, h: 0.3 + (i % 7) * 0.7, rad: 0.8 + (i % 7) * 0.28 };
    });
    g.position.set(X, 0, 0.3); this.scene.add(g);
    let tick = 0;
    this.act(3.3, [g], (t, dt) => {
      funnel.rotation.y += dt * 6;
      for (const o of rocks) { o.a += dt * (5 + o.h); o.r.position.set(Math.cos(o.a) * o.rad, o.h, Math.sin(o.a) * o.rad * 0.5); o.r.rotation.set(o.a, o.a * 1.3, 0); }
      tick += dt;
      if (tick > 0.2) { tick = 0; c.hit(X - 3.2, X + 3.2, 4.5, 1 / 16, { pull: 4, stun: 0.5, cx: X }); }
      this.fade(g, t > 2.8 ? (3.3 - t) / 0.5 : 1);
    });
  }

  // ===== B2 Hishō Suiga : lame d'écume qui fend l'écran =====
  private blade(d: JutsuDef, c: FxCtx) {
    const arc = this.mesh(new THREE.RingGeometry(1.5, 2.0, 24, 1, -0.75, 1.5), d.color, 0.95);
    arc.scale.set(1, 2.4, 1); arc.position.y = 1.4; if (c.face < 0) arc.rotation.y = Math.PI;
    const objs: THREE.Object3D[] = [arc];
    const mist: { m: THREE.Mesh; born: number }[] = [];
    let tick = 0, puff = 0;
    this.act(1.1, objs, (t, dt) => {
      const x = c.x + c.face * (1.5 + t * 30);
      arc.position.x = x;
      puff += dt; tick += dt;
      if (puff > 0.04) { puff = 0; const m = this.mesh(new THREE.SphereGeometry(0.35, 6, 5), d.color2, 0.5); m.position.set(x - c.face * 1.2, 0.6 + Math.random() * 1.8, 0.2); mist.push({ m, born: t }); objs.push(m); }
      for (const p of mist) { p.m.scale.setScalar(1 + (t - p.born) * 3); (p.m.material as THREE.Material).opacity = Math.max(0, 0.5 - (t - p.born) * 0.9); }
      if (tick > 0.06) { tick = 0; c.hit(x - 1.5, x + 1.5, 3.8, 1 / 14, { knock: 3 }); }
    });
  }

  // ===== B3 Karyū Gufū : dragon de flammes porté par un cyclone =====
  private dragon(d: JutsuDef, c: FxCtx) {
    const dur = this.lite ? 1.3 : 1.9;
    const segs = Array.from({ length: this.lite ? 7 : 13 }, (_, i) => this.mesh(new THREE.SphereGeometry(0.75 - i * 0.04, 10, 8), i % 3 ? d.color : d.color2, 0.85));
    let tick = 0;
    this.act(dur, segs, (t, dt) => {
      const head = c.x + c.face * (1.5 + t * 11);
      segs.forEach((s, i) => {
        const back = i * 0.75;
        s.position.set(head - c.face * back, 1.7 + Math.sin(t * 7 - i * 0.6) * 0.9, 0.3);
        this.fade(s, t > dur - 0.4 ? (dur - t) / 0.4 : 0.85);
      });
      tick += dt;
      if (tick > 0.1) { tick = 0; c.hit(head - 2.4, head + 1.2, 4.5, 1 / 16, { knock: 2 }); c.sparks(head, 1.7, d.color, 5); }
    });
  }

  // ===== C1 Doryū Sōbaku : sépulture de boue =====
  private mud(d: JutsuDef, c: FxCtx) {
    const X = c.x + c.face * 4.8;
    const pool = this.mesh(new THREE.CircleGeometry(3.5, 28), d.color, 0.95, false); pool.rotation.x = -Math.PI / 2; pool.position.set(X, 0.06, 0.2); pool.scale.setScalar(0.1);
    const bubbles = Array.from({ length: 10 }, (_, i) => { const b = this.mesh(new THREE.SphereGeometry(0.2, 8, 6), d.color2, 0.6); return { b, ph: i * 0.7, dx: (i / 10 - 0.5) * 6 }; });
    let tick = 0;
    this.act(4.2, [pool, ...bubbles.map((b) => b.b)], (t, dt) => {
      pool.scale.setScalar(Math.min(1, t / 0.4));
      for (const b of bubbles) { const k = ((t * 0.9 + b.ph) % 1); b.b.position.set(X + b.dx, 0.2 + k * 1.4, 0.3); b.b.scale.setScalar(1 - k * 0.7); }
      tick += dt;
      if (tick > 0.3) { tick = 0; c.hit(X - 3.5, X + 3.5, 1.4, 1 / 13, { slow: 1.2, stun: 0.2 }); }
      this.fade(pool, t > 3.6 ? (4.2 - t) / 0.6 : 0.95);
    });
  }

  // ===== C2 Kishō Kagerō : geyser de vapeur =====
  private geyser(d: JutsuDef, c: FxCtx) {
    const X = c.x + c.face * 4.2;
    const col = this.mesh(new THREE.CylinderGeometry(0.9, 1.9, 10, 14, 1, true), d.color, 0.6);
    const heat = this.mesh(new THREE.CylinderGeometry(0.5, 1.1, 10, 10, 1, true), d.color2, 0.55);
    const puffs = Array.from({ length: 8 }, () => this.mesh(new THREE.SphereGeometry(0.9, 8, 6), d.color, 0.35));
    col.position.set(X, 5, 0.2); heat.position.set(X, 5, 0.2);
    let h1 = false, h2 = false;
    this.act(1.8, [col, heat, ...puffs], (t) => {
      const k = Math.min(1, t / 0.2);
      col.scale.set(k, 1, k); heat.scale.set(k, 1, k);
      puffs.forEach((p, i) => { p.position.set(X + Math.sin(i * 2 + t * 3) * 2.2, 1 + ((t * 2 + i * 0.4) % 4) * 1.3, 0.3); p.scale.setScalar(0.8 + ((t * 2 + i * 0.4) % 4) * 0.4); });
      this.fade(col, t > 1.2 ? (1.8 - t) / 0.6 : 0.6);
      if (!h1 && t > 0.25) { h1 = true; c.hit(X - 3.7, X + 3.7, 6, 0.6, { stun: 1.5, cx: X, knock: 2 }); c.sparks(X, 1, d.color, 18); c.shake(0.6); }
      if (!h2 && t > 0.75) { h2 = true; c.hit(X - 3.3, X + 3.3, 6, 0.4, { stun: 1 }); }
    });
  }

  // ===== GENJUTSU : la voix du corbeau (des corbeaux traversent l'écran, les ennemis restent figés) =====
  private crows(d: JutsuDef, c: FxCtx) {
    const birds = Array.from({ length: 14 }, (_, i) => {
      const g = new THREE.Group();
      const body = this.mesh(new THREE.SphereGeometry(0.3, 8, 6), 0x0c0814, 1, false); body.scale.set(1.5, 0.75, 0.75);
      const head = this.mesh(new THREE.SphereGeometry(0.17, 8, 6), 0x0c0814, 1, false); head.position.set(-0.45, 0.12, 0);
      const beak = this.mesh(new THREE.ConeGeometry(0.06, 0.28, 5), 0x6a5a40, 1, false); beak.rotation.z = Math.PI / 2; beak.position.set(-0.7, 0.1, 0);
      const eye = this.mesh(new THREE.SphereGeometry(0.04, 5, 4), 0xff3a3a, 1); eye.position.set(-0.52, 0.2, 0.12);
      const wingL = this.mesh(new THREE.PlaneGeometry(0.95, 0.4), 0x0c0814, 1, false); wingL.position.set(0.05, 0.1, 0.25); wingL.rotation.x = -0.4;
      const wingR = this.mesh(new THREE.PlaneGeometry(0.95, 0.4), 0x0c0814, 1, false); wingR.position.set(0.05, 0.1, -0.25); wingR.rotation.x = 0.4;
      g.add(body, head, beak, eye, wingL, wingR);
      this.scene.add(g);
      return { g, wingL, wingR, delay: i * 0.12, y0: 1.4 + (i % 5) * 1.1, sp: 13 + (i % 4) * 2, ph: i };
    });
    let done = false;
    this.act(3.6, birds.map((b) => b.g), (t) => {
      for (const b of birds) {
        const lt = t - b.delay;
        if (lt < 0) { b.g.visible = false; continue; }
        b.g.visible = true;
        const dir = -c.face; // ils traversent l'écran vers l'arrière du joueur puis reviennent en tourbillon
        b.g.position.set(c.x - dir * 15 + dir * lt * b.sp * 0.9, b.y0 + Math.sin(lt * 3 + b.ph) * 0.8, 0.5 + (b.ph % 3) * 0.2);
        b.g.rotation.y = dir > 0 ? Math.PI : 0;
        const flap = Math.sin(lt * 22 + b.ph) * 0.9;
        b.wingL.rotation.x = -0.4 + flap; b.wingR.rotation.x = 0.4 - flap;
      }
      if (!done && t > 0.5) { done = true; c.hit(c.x - 17, c.x + 17, 8, 0, { stun: 4.5 }); c.sparks(c.x, 1.6, d.color, 18); c.shake(0.3); }
    });
  }

  // ===== GENJUTSU : le sommeil (des « Z » montent au-dessus des ennemis qui s'endorment) =====
  private sleep(d: JutsuDef, c: FxCtx) {
    const cv = document.createElement("canvas"); cv.width = cv.height = 64;
    const g2 = cv.getContext("2d")!; g2.font = "bold 54px sans-serif"; g2.textAlign = "center"; g2.textBaseline = "middle";
    g2.lineWidth = 6; g2.strokeStyle = "#10163a"; g2.strokeText("Z", 32, 34); g2.fillStyle = "#cfe0ff"; g2.fillText("Z", 32, 34);
    const tex = new THREE.CanvasTexture(cv);
    const zs: { s: THREE.Sprite; x: number; delay: number }[] = [];
    for (const x of (c.foes ?? []).filter((fx) => Math.abs(fx - c.x) < 18))
      for (let i = 0; i < 3; i++) {
        const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false }));
        s.visible = false; this.scene.add(s); zs.push({ s, x: x + 0.3, delay: 0.5 + i * 0.5 });
      }
    let done = false;
    this.act(4.2, zs.map((z) => z.s), (t) => {
      if (!done && t > 0.3) { done = true; c.hit(c.x - 17, c.x + 17, 8, 0, { stun: 9, sleep: true }); c.sparks(c.x, 1.6, d.color, 14); }
      for (const z of zs) {
        const lt = ((t - z.delay) % 1.8 + 1.8) % 1.8, on = t > z.delay;
        z.s.visible = on; if (!on) continue;
        z.s.position.set(z.x + Math.sin(lt * 3) * 0.3, 2.4 + lt * 1.1, 0.6);
        z.s.scale.setScalar(0.55 + lt * 0.35);
        (z.s.material as THREE.SpriteMaterial).opacity = Math.max(0, 1 - lt / 1.8);
      }
    });
  }

  // ===== D Yōgan no Hōkō : éruption de lave =====
  private lava(d: JutsuDef, c: FxCtx) {
    const X = c.x + c.face * 3.6;
    const glow = this.mesh(new THREE.CircleGeometry(5.2, 30), d.color, 0.7); glow.rotation.x = -Math.PI / 2; glow.position.set(X, 0.08, 0.2); glow.scale.setScalar(0.1);
    const main = this.mesh(new THREE.CylinderGeometry(1.2, 2.0, 8, 12, 1, true), d.color2, 0.85); main.position.set(X, 4, 0.2); main.scale.y = 0.01;
    const pillars = Array.from({ length: 6 }, (_, i) => {
      const side = i % 2 ? 1 : -1, x = X + side * (2.4 + Math.floor(i / 2) * 1.8);
      const m = this.mesh(new THREE.CylinderGeometry(0.5, 0.8, 5, 8, 1, true), d.color, 0.8); m.position.set(x, 0, 0.2); m.scale.y = 0.01;
      return { m, x, delay: 0.35 + Math.floor(i / 2) * 0.12, done: false };
    });
    let hit = false;
    this.act(2.2, [glow, main, ...pillars.map((p) => p.m)], (t) => {
      glow.scale.setScalar(Math.min(1, t / 0.35));
      const k = Math.max(0, Math.min(1, (t - 0.3) / 0.2));
      main.scale.y = 0.01 + k * (t > 1.4 ? Math.max(0, (1.9 - t) / 0.5) : 1); main.position.y = main.scale.y * 4;
      for (const p of pillars) {
        const lt = t - p.delay; if (lt <= 0) continue;
        const h = Math.min(1, lt / 0.18) * (lt > 1 ? Math.max(0, 1 - (lt - 1) / 0.4) : 1);
        p.m.scale.y = 0.01 + h; p.m.position.y = p.m.scale.y * 2.5;
        if (!p.done) { p.done = true; c.hit(p.x - 1, p.x + 1, 5, 0.04, { knock: 3 }); c.sparks(p.x, 0.5, d.color, 6); }
      }
      if (!hit && t > 0.38) { hit = true; c.hit(X - 5.2, X + 5.2, 6, 0.64, { knock: 6, stun: 0.7, cx: X }); c.sparks(X, 1, d.color2, 30); c.shake(1); }
      this.fade(glow, t > 1.6 ? (2.2 - t) / 0.6 : 0.7);
    });
  }
}
