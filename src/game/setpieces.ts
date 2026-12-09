// import * as THREE from 'three'
// import type { Platform } from './config'
// import type { PropKind } from './levels'

// // Décors JOUABLES : maisons à étages, arbres à branches, piles de rochers (on grimpe dessus),
// // étangs (on tombe dedans si on rate le saut) et herbe qui ondule. Tout est généré par le code.

// export interface Pit { x0: number; x1: number }
// export interface SetPieces {
//   platforms: Platform[]
//   pits: Pit[]
//   occupied: [number, number][] // zones prises par un décor (pour ne pas y superposer d'autres plateformes)
//   pieces: { kind: string; platforms: Platform[]; x: number }[] // chaque décor et ses plateformes (utile pour tester l'accès)
//   setStrip(on: boolean): void // true : le sol devient une bande étroite (quand un fond peint est affiché)
//   update(dt: number): void
// }

// type Piece = 'house' | 'tree' | 'rock' | 'pond'
// type HouseKind = 'jp' | 'adobe' | 'wood' | 'ruin'
// interface Palette { wall: number; roof: number; trim: number; glow: number }
// interface Style {
//   house: { kind: HouseKind; tiers: 2 | 3; p: Palette; tilt?: number }
//   tree: { kind: 'round' | 'pine' | 'dead' | 'palm'; trunk: number; leaf: number }
//   rock: number
//   liquid: { color: number; glow: number }
//   grass: { color: number; per: number } // per = brins d'herbe par unité de longueur (0 = aucune)
//   mix: [Piece, number][]               // pièces possibles et leur poids
// }

// const jp = (wall: number, roof: number, trim: number, glow: number): Palette => ({ wall, roof, trim, glow })

// // Un style par ambiance de niveau
// const STYLES: Record<PropKind, Style> = {
//   bamboo: { house: { kind: 'jp', tiers: 2, p: jp(0xd8cdb4, 0x2c3a4a, 0x6a3a2a, 0xffd27a) }, tree: { kind: 'round', trunk: 0x4a3328, leaf: 0xf2a6c2 },
//     rock: 0x6a7080, liquid: { color: 0x2a6ac8, glow: 0x102a5a }, grass: { color: 0x3f8a52, per: 3 }, mix: [['house', 3], ['tree', 3], ['pond', 3], ['rock', 1]] },
//   dunes: { house: { kind: 'adobe', tiers: 2, p: jp(0xd9b27a, 0xd9b27a, 0x9a6f3a, 0xfff0b0) }, tree: { kind: 'palm', trunk: 0x8a6a3a, leaf: 0x3f9a4a },
//     rock: 0xb08a55, liquid: { color: 0x2ab0c8, glow: 0x0a3a4a }, grass: { color: 0xb09a4a, per: 1.2 }, mix: [['house', 2], ['tree', 2], ['pond', 2], ['rock', 3]] },
//   cave: { house: { kind: 'ruin', tiers: 2, p: jp(0x4a3a3a, 0x3a2c2c, 0x2a1c1c, 0xff6a3a) }, tree: { kind: 'dead', trunk: 0x3a2a2a, leaf: 0 },
//     rock: 0x4a3434, liquid: { color: 0xc8481a, glow: 0x7a2a0a }, grass: { color: 0x4a2a2a, per: 0 }, mix: [['rock', 5], ['pond', 3], ['house', 1]] },
//   acid: { house: { kind: 'ruin', tiers: 3, p: jp(0x7a8f58, 0x627a42, 0x4a5e2c, 0xbfff4a) }, tree: { kind: 'dead', trunk: 0x2f3a24, leaf: 0 },
//     rock: 0x6a7f4a, liquid: { color: 0x7aff2a, glow: 0x3a9a0a }, grass: { color: 0x6a8a2a, per: 1.5 }, mix: [['house', 3], ['tree', 1], ['pond', 4], ['rock', 1]] },
//   graves: { house: { kind: 'ruin', tiers: 2, p: jp(0x5a5870, 0x44425a, 0x2a2840, 0x9ad0ff) }, tree: { kind: 'dead', trunk: 0x2a2230, leaf: 0 },
//     rock: 0x5a5870, liquid: { color: 0x2a4a3a, glow: 0x0a2a1a }, grass: { color: 0x3a4a44, per: 2 }, mix: [['house', 2], ['tree', 3], ['pond', 1], ['rock', 2]] },
//   dreams: { house: { kind: 'jp', tiers: 3, p: jp(0xe8d8ff, 0x9a7acb, 0xffb0e0, 0xfff0ff), tilt: 0.03 }, tree: { kind: 'round', trunk: 0xc9a8ff, leaf: 0x8ad0ff },
//     rock: 0xb9a8e8, liquid: { color: 0x9a6ae8, glow: 0x5a2aa8 }, grass: { color: 0x9ad8c8, per: 2 }, mix: [['house', 3], ['tree', 2], ['pond', 2], ['rock', 2]] },
//   temple: { house: { kind: 'jp', tiers: 3, p: jp(0xe8d8b4, 0x7a2a1a, 0xd9a520, 0xffc864) }, tree: { kind: 'pine', trunk: 0x4a3a2a, leaf: 0x2f6a3a },
//     rock: 0x8a7a6a, liquid: { color: 0x2a6a8a, glow: 0x0a2a3a }, grass: { color: 0x4a7a3a, per: 2.5 }, mix: [['house', 3], ['tree', 2], ['pond', 2], ['rock', 1]] },
//   ruins: { house: { kind: 'ruin', tiers: 3, p: jp(0xb98a5a, 0xa8784a, 0x8a5a2a, 0xffe0a0) }, tree: { kind: 'palm', trunk: 0x7a5a3a, leaf: 0x6a8a3a },
//     rock: 0xb98a5a, liquid: { color: 0x2a8aa8, glow: 0x0a3a4a }, grass: { color: 0xa89a4a, per: 1 }, mix: [['house', 4], ['tree', 1], ['pond', 1], ['rock', 3]] },
//   western: { house: { kind: 'wood', tiers: 2, p: jp(0x8a5a3a, 0x6a3a22, 0x4a2a14, 0xffc864) }, tree: { kind: 'dead', trunk: 0x5a3a22, leaf: 0 },
//     rock: 0xa8703a, liquid: { color: 0x5a7a8a, glow: 0x1a2a3a }, grass: { color: 0xa8984a, per: 1.2 }, mix: [['house', 4], ['tree', 2], ['pond', 1], ['rock', 2]] },
//   shrine: { house: { kind: 'jp', tiers: 3, p: jp(0xe8e0d0, 0x3a3a52, 0xc9302a, 0xffc864) }, tree: { kind: 'round', trunk: 0x4a3328, leaf: 0xf2a6c2 },
//     rock: 0x7a8090, liquid: { color: 0x2a5ab8, glow: 0x0a1a4a }, grass: { color: 0x4a8a5a, per: 3 }, mix: [['house', 2], ['tree', 3], ['pond', 2], ['rock', 1]] },
//   neon: { house: { kind: 'jp', tiers: 3, p: jp(0x2a1a4a, 0x1a1030, 0xff3ac8, 0x3ad0ff) }, tree: { kind: 'palm', trunk: 0x4a2a6a, leaf: 0xff3ac8 },
//     rock: 0x3a2a5a, liquid: { color: 0xff3ac8, glow: 0xaa1a90 }, grass: { color: 0x3ad0ff, per: 0 }, mix: [['house', 4], ['tree', 1], ['pond', 2], ['rock', 1]] },
//   pumpkins: { house: { kind: 'jp', tiers: 2, p: jp(0x4a3a5a, 0x2a1a3a, 0x8a4a1a, 0xff8a1a), tilt: 0.05 }, tree: { kind: 'dead', trunk: 0x2a1a2a, leaf: 0 },
//     rock: 0x4a3a4a, liquid: { color: 0x5a2a7a, glow: 0x2a0a4a }, grass: { color: 0x4a5a2a, per: 2 }, mix: [['house', 3], ['tree', 3], ['pond', 1], ['rock', 1]] },
// }

// // ---------- petits outils de construction ----------
// const stdCache = new Map<string, THREE.MeshStandardMaterial>()
// const M = (c: number) => {
//   const k = String(c)
//   let m = stdCache.get(k)
//   if (!m) { m = new THREE.MeshStandardMaterial({ color: c, roughness: 0.88 }); stdCache.set(k, m) }
//   return m
// }
// const glowCache = new Map<number, THREE.MeshBasicMaterial>()
// const G = (c: number) => {
//   let m = glowCache.get(c)
//   if (!m) { m = new THREE.MeshBasicMaterial({ color: c }); glowCache.set(c, m) }
//   return m
// }
// const unitBox = new THREE.BoxGeometry(1, 1, 1)

// function box(g: THREE.Object3D, w: number, h: number, d: number, mat: THREE.Material, x: number, y: number, z: number, cast = false) {
//   const m = new THREE.Mesh(unitBox, mat)
//   m.scale.set(w, h, d); m.position.set(x, y, z)
//   m.castShadow = cast; m.receiveShadow = true
//   g.add(m)
//   return m
// }

// // ---------- maison à étages : on monte porche -> toit -> toit supérieur ----------
// function buildHouse(S: Style, x: number, side: number, rnd: () => number, g: THREE.Group, plats: Platform[]): number {
//   const { kind, tiers, p, tilt = 0 } = S.house
//   const W = 7 + Math.floor(rnd() * 3)
//   const grp = new THREE.Group(); grp.position.x = x; grp.rotation.z = tilt * (rnd() > 0.5 ? 1 : -1); g.add(grp)

//   // porche / marche d'entrée (côté au hasard)
//   const px = side * (W / 2 + 1.2)
//   box(grp, 2.6, 0.9, 2.4, M(p.trim), px, 0.45, 0, true)
//   box(grp, 2.8, 0.12, 2.6, M(p.roof), px, 0.94, 0)
//   plats.push({ x: x + px, y: 0.9, w: 2.6 })
//   // lanterne suspendue au porche
//   box(grp, 0.08, 0.5, 0.08, M(p.trim), px, 1.9, 1.0)
//   box(grp, 0.4, 0.5, 0.4, G(p.glow), px, 1.5, 1.0)

//   const roofTops = [2.6, 4.2, 5.6], widths = [W + 1.4, W - 0.6, W - 2.6]
//   for (let t = 0; t < tiers; t++) {
//     const top = roofTops[t], w = widths[t], base = t === 0 ? 0 : roofTops[t - 1]
//     const wh = top - 0.35 - base, ww = t === 0 ? W : w - 1.0

//     if (kind === 'ruin') { // ruine : piliers de pierre au lieu de murs
//       for (let k = 0; k < 4; k++) {
//         const h = wh * (0.55 + rnd() * 0.45)
//         const c = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.4, h, 8), M(p.wall))
//         c.position.set(-ww / 2 + (k * ww) / 3, base + h / 2, -1.2); c.castShadow = true; grp.add(c)
//       }
//     } else {
//       box(grp, ww, wh, 1.9, M(p.wall), 0, base + wh / 2, -1.4, true)
//       const n = Math.max(2, Math.floor(ww / 1.6))
//       for (let k = 0; k <= n; k++) box(grp, 0.22, wh, 0.3, M(p.trim), -ww / 2 + (k * ww) / n, base + wh / 2, -0.42) // poteaux
//       for (let k = 0; k < n; k++) box(grp, ww / n - 0.5, wh * 0.55, 0.06, G(p.glow), -ww / 2 + ((k + 0.5) * ww) / n, base + wh * 0.5, -0.43) // fenêtres éclairées
//     }
//     // toit = plateforme jouable
//     box(grp, w, 0.35, 3.0, M(p.roof), 0, top - 0.175, 0, true)
//     box(grp, w + 0.2, 0.12, 3.1, M(p.trim), 0, top - 0.41, 0)
//     plats.push({ x, y: top, w })
//     if (kind === 'jp') for (const s of [-1, 1]) { // bords de toit relevés
//       const e = box(grp, 1.1, 0.28, 3.0, M(p.roof), s * (w / 2 + 0.35), top + 0.02, 0)
//       e.rotation.z = s * -0.4
//     }
//     if (kind === 'adobe') box(grp, w, 0.4, 0.22, M(p.wall), 0, top + 0.2, 0.9)     // petit parapet
//     if (kind === 'wood' && t === tiers - 1) box(grp, w - 0.4, 2.2, 0.3, M(p.wall), 0, top + 1.1, -0.7) // façade de saloon
//   }
//   if (kind === 'jp') { // ornements dorés sur le faîte
//     const top = roofTops[tiers - 1], w = widths[tiers - 1]
//     for (const s of [-1, 1]) { const o = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.7, 5), G(0xd9a520)); o.position.set(s * (w / 2 - 0.2), top + 0.5, 0); grp.add(o) }
//   }
//   return W + 2.8
// }

// // ---------- arbre : branches = plateformes ----------
// function buildTree(S: Style, x: number, rnd: () => number, g: THREE.Group, plats: Platform[]): number {
//   const { kind, trunk, leaf } = S.tree
//   const tr = new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.6, 7.2, 9), M(trunk))
//   tr.position.set(x, 3.6, -0.9); tr.castShadow = true; g.add(tr)
//   const branches: [number, number, number][] = [[-1, 2.2, 3.2], [1, 3.9, 3.3], [-1, 5.5, 3.0]] // [côté, hauteur, largeur]
//   for (const [s, y, w] of branches) {
//     const bx = x + s * (w / 2 - 0.2)
//     box(g, w, 0.32, 0.9, M(trunk), bx, y - 0.16, -0.4, true) // la branche (surface où l'on marche)
//     plats.push({ x: bx, y, w })
//     if (kind === 'round') for (let k = 0; k < 2; k++) { // touffes de feuillage derrière le héros
//       const r = 0.9 + rnd() * 0.7
//       const f = new THREE.Mesh(new THREE.SphereGeometry(r, 9, 7), M(leaf)); f.position.set(bx + (rnd() - 0.5) * w * 0.8, y + 0.7 + rnd() * 0.5, -1.4 - rnd() * 0.6); g.add(f)
//     }
//     if (kind === 'dead') box(g, 1.2, 0.12, 0.12, M(trunk), bx + s * (w / 2 + 0.3), y + 0.35, -0.4).rotation.z = s * 0.5 // brindille
//   }
//   if (kind === 'round') for (let k = 0; k < 4; k++) {
//     const f = new THREE.Mesh(new THREE.SphereGeometry(1.5 + rnd() * 0.8, 10, 8), M(leaf)); f.position.set(x + (k - 1.5) * 1.1, 7.0 + rnd() * 0.8, -1.2 - rnd() * 0.5); g.add(f)
//   }
//   if (kind === 'pine') for (let k = 0; k < 4; k++) {
//     const c = new THREE.Mesh(new THREE.ConeGeometry(2.6 - k * 0.5, 2.2, 8), M(leaf)); c.position.set(x, 3.4 + k * 1.5, -1.3); g.add(c)
//   }
//   if (kind === 'palm') for (let k = 0; k < 6; k++) {
//     const fr = new THREE.Mesh(new THREE.ConeGeometry(0.35, 2.6, 4), M(leaf)); fr.position.set(x + Math.cos(k) * 1.2, 7.4, -1.0 + Math.sin(k) * 0.6); fr.rotation.z = Math.cos(k) * 1.2; fr.rotation.x = Math.sin(k) * 0.6; g.add(fr)
//   }
//   return 7
// }

// // ---------- pile de rochers ----------
// function buildRocks(S: Style, x: number, rnd: () => number, g: THREE.Group, plats: Platform[]): number {
//   const slabs: [number, number, number][] = [[-1.0, 1.1, 2.6], [1.2, 2.4, 2.8], [-0.6, 3.7, 2.4]]
//   for (const [dx, y, w] of slabs) {
//     const bx = x + dx
//     box(g, w, 0.5, 2.6, M(S.rock), bx, y - 0.25, 0, true)
//     const col = new THREE.Mesh(new THREE.DodecahedronGeometry(1, 0), M(S.rock)) // bloc qui sert de socle
//     col.scale.set(w * 0.42, y * 0.5, 1.2); col.position.set(bx, (y - 0.5) / 2, -0.2); col.rotation.y = rnd() * 3; col.castShadow = true; g.add(col)
//     plats.push({ x: bx, y, w })
//   }
//   return 6
// }

// // ---------- étang : un trou dans le sol, rempli d'eau ----------
// interface PondOut { width: number; pit: Pit }
// function buildPond(S: Style, x: number, rnd: () => number, g: THREE.Group, plats: Platform[], waters: THREE.Texture[], strips: { m: THREE.Mesh; axis: 'y' | 'z' }[]): PondOut {
//   const w = 4.2 + rnd() * 3.2
//   const pit = { x0: x, x1: x + w }
//   const cx = x + w / 2
//   // bassin sombre + surface d'eau animée
//   const tex = waterTexture(); tex.repeat.set(w / 3, 6); waters.push(tex)
//   const surf = new THREE.Mesh(new THREE.PlaneGeometry(w, 40), new THREE.MeshStandardMaterial({
//     color: S.liquid.color, map: tex, transparent: true, opacity: 0.88, roughness: 0.25, emissive: S.liquid.glow, emissiveIntensity: 0.6 }))
//   surf.rotation.x = -Math.PI / 2; surf.position.set(cx, -0.32, -12); g.add(surf); strips.push({ m: surf, axis: 'y' })
//   strips.push({ m: box(g, w + 0.2, 4, 40, M(0x14121c), cx, -2.4, -12), axis: 'z' })
//   // nénuphars et roseaux
//   for (let k = 0; k < Math.floor(w / 1.4); k++) {
//     const pad = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.04, 10), M(0x3f9a52)); pad.position.set(x + 0.6 + rnd() * (w - 1.2), -0.28, rnd() * 3 - 1); g.add(pad)
//   }
//   for (const ex of [x - 0.25, x + w + 0.25]) for (let k = 0; k < 4; k++) {
//     const r = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.9 + rnd() * 0.5, 4), M(0x4a7a3a)); r.position.set(ex + (rnd() - 0.5) * 0.4, 0.4, 0.8 + rnd() * 1.5); g.add(r)
//   }
//   if (w > 5.8) { // trop large pour sauter : pont de bois
//     box(g, w + 1.6, 0.22, 2.6, M(0x6a4a2a), cx, 0.11, 0, true)
//     for (const s of [-1, 1]) for (let k = 0; k <= 4; k++) box(g, 0.14, 0.9, 0.14, M(0x4a2a14), cx + (k / 4 - 0.5) * (w + 1.4), 0.65, s * 1.25)
//     plats.push({ x: cx, y: 0.22, w: w + 1.6 })
//   } else if (w > 4.9) { // moyen : deux pierres plates pour s'aider
//     for (const s of [-1, 1]) {
//       box(g, 1.5, 0.3, 1.8, M(S.rock), cx + s * 1.1, 0.15, 0, true)
//       plats.push({ x: cx + s * 1.1, y: 0.4, w: 1.5 })
//     }
//   }
//   return { width: w, pit }
// }

// function waterTexture() {
//   const cv = document.createElement('canvas'); cv.width = cv.height = 128
//   const c = cv.getContext('2d')!
//   c.fillStyle = '#9ab8ff'; c.fillRect(0, 0, 128, 128)
//   c.strokeStyle = 'rgba(255,255,255,0.85)'; c.lineWidth = 2
//   for (let y = 10; y < 128; y += 22) { c.beginPath(); for (let x = 0; x <= 128; x += 4) c.lineTo(x, y + Math.sin(x / 10 + y) * 4); c.stroke() }
//   const t = new THREE.CanvasTexture(cv); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace
//   return t
// }

// // ---------- herbe qui ondule au vent (un seul objet pour tout le niveau) ----------
// function buildGrass(S: Style, from: number, to: number, pits: Pit[], rnd: () => number, g: THREE.Group): ((t: number) => void) | null {
//   const N = Math.floor((to - from) * S.grass.per * 3)
//   if (!S.grass.per || N <= 0) return null
//   const geo = new THREE.ConeGeometry(0.07, 0.55, 3); geo.translate(0, 0.275, 0)
//   const mat = new THREE.MeshLambertMaterial({ color: 0xffffff })
//   let shaderRef: { uniforms: { uTime: { value: number } } } | null = null
//   mat.onBeforeCompile = shader => {
//     shader.uniforms.uTime = { value: 0 }
//     shader.vertexShader = 'uniform float uTime;\n' + shader.vertexShader.replace('#include <begin_vertex>',
//       '#include <begin_vertex>\n transformed.x += sin(uTime * 2.2 + instanceMatrix[3].x * 0.9 + instanceMatrix[3].z) * 0.16 * (position.y / 0.55);')
//     shaderRef = shader as unknown as typeof shaderRef
//   }
//   const mesh = new THREE.InstancedMesh(geo, mat, N)
//   const m4 = new THREE.Matrix4(), col = new THREE.Color(), base = new THREE.Color(S.grass.color)
//   let n = 0
//   for (let i = 0; i < N; i++) {
//     const x = from + rnd() * (to - from)
//     if (pits.some(p => x > p.x0 - 0.2 && x < p.x1 + 0.2)) continue
//     const z = -3.6 + rnd() * 7, s = 0.7 + rnd() * 0.9
//     m4.compose(new THREE.Vector3(x, 0, z), new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 0, 1), (rnd() - 0.5) * 0.4), new THREE.Vector3(s, s, s))
//     mesh.setMatrixAt(n, m4)
//     mesh.setColorAt(n, col.copy(base).offsetHSL((rnd() - 0.5) * 0.04, 0, (rnd() - 0.5) * 0.14))
//     n++
//   }
//   mesh.count = n
//   mesh.instanceMatrix.needsUpdate = true
//   if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true
//   g.add(mesh)
//   return t => { if (shaderRef) shaderRef.uniforms.uTime.value = t }
// }

// export function buildSetPieces(scene: THREE.Scene, prop: PropKind, length: number, arenaW: number, rnd: () => number): SetPieces {
//   const S = STYLES[prop]
//   const g = new THREE.Group(); scene.add(g)
//   const platforms: Platform[] = [], pits: Pit[] = [], occupied: [number, number][] = [], waters: THREE.Texture[] = []
//   const pieces: SetPieces['pieces'] = []
//   const strips: { m: THREE.Mesh; axis: 'y' | 'z' }[] = []

//   let x = 26 // le début du niveau reste dégagé
//   const pool: Piece[] = S.mix.flatMap(([k, w]) => Array(w).fill(k) as Piece[])
//   let last: Piece | null = null
//   while (x < length - 26) {
//     let kind = pool[Math.floor(rnd() * pool.length)]
//     if (kind === last && kind === 'pond') kind = 'house' // jamais deux étangs de suite
//     last = kind
//     let used: number
//     const before = platforms.length
//     if (kind === 'house') used = buildHouse(S, x + 5, rnd() < 0.5 ? -1 : 1, rnd, g, platforms)
//     else if (kind === 'tree') used = buildTree(S, x + 3, rnd, g, platforms)
//     else if (kind === 'rock') used = buildRocks(S, x + 3, rnd, g, platforms)
//     else { const p = buildPond(S, x, rnd, g, platforms, waters, strips); pits.push(p.pit); used = p.width }
//     occupied.push([x - 1, x + used + 4])
//     pieces.push({ kind, platforms: platforms.slice(before), x })
//     x += used + 10 + rnd() * 14
//   }
//   const grass = buildGrass(S, -10, length + arenaW + 20, pits, rnd, g)

//   let t = 0
//   return {
//     platforms, pits, occupied, pieces,
//     setStrip(on) {
//       const k = on ? 12 / 40 : 1
//       for (const s of strips) { if (s.axis === 'y') s.m.scale.y = k; else s.m.scale.z = on ? 12 : 40; s.m.position.z = on ? 2 : -12 }
//     },
//     update(dt) {
//       t += dt
//       for (const w of waters) w.offset.x = t * 0.05
//       grass?.(t)
//     },
//   }
// }

// import * as THREE from "three";
// import type { Platform } from "./config";
// import type { PropKind } from "./levels";

// // Décors JOUABLES : maisons à étages, arbres à branches, piles de rochers (on grimpe dessus),
// // étangs (on tombe dedans si on rate le saut) et herbe qui ondule. Tout est généré par le code.

// export interface Pit {
//   x0: number;
//   x1: number;
// }
// export interface SetPieces {
//   platforms: Platform[];
//   pits: Pit[];
//   occupied: [number, number][]; // zones prises par un décor (pour ne pas y superposer d'autres plateformes)
//   pieces: { kind: string; platforms: Platform[]; x: number }[]; // chaque décor et ses plateformes (utile pour tester l'accès)
//   setStrip(on: boolean): void; // true : le sol devient une bande étroite (quand un fond peint est affiché)
//   update(dt: number): void;
// }

// type Piece = "house" | "tree" | "rock" | "pond";
// type HouseKind = "jp" | "adobe" | "wood" | "ruin";
// interface Palette {
//   wall: number;
//   roof: number;
//   trim: number;
//   glow: number;
// }
// interface Style {
//   house: { kind: HouseKind; tiers: 2 | 3; p: Palette; tilt?: number };
//   tree: {
//     kind: "round" | "pine" | "dead" | "palm";
//     trunk: number;
//     leaf: number;
//   };
//   rock: number;
//   liquid: { color: number; glow: number };
//   grass: { color: number; per: number }; // per = brins d'herbe par unité de longueur (0 = aucune)
//   mix: [Piece, number][]; // pièces possibles et leur poids
// }

// const jp = (
//   wall: number,
//   roof: number,
//   trim: number,
//   glow: number,
// ): Palette => ({ wall, roof, trim, glow });

// // Un style par ambiance de niveau
// const STYLES: Record<PropKind, Style> = {
//   bamboo: {
//     house: {
//       kind: "jp",
//       tiers: 2,
//       p: jp(0xd8cdb4, 0x2c3a4a, 0x6a3a2a, 0xffd27a),
//     },
//     tree: { kind: "round", trunk: 0x4a3328, leaf: 0xf2a6c2 },
//     rock: 0x6a7080,
//     liquid: { color: 0x2a6ac8, glow: 0x102a5a },
//     grass: { color: 0x3f8a52, per: 3 },
//     mix: [
//       ["house", 3],
//       ["tree", 3],
//       ["pond", 3],
//       ["rock", 1],
//     ],
//   },
//   dunes: {
//     house: {
//       kind: "adobe",
//       tiers: 2,
//       p: jp(0xd9b27a, 0xd9b27a, 0x9a6f3a, 0xfff0b0),
//     },
//     tree: { kind: "palm", trunk: 0x8a6a3a, leaf: 0x3f9a4a },
//     rock: 0xb08a55,
//     liquid: { color: 0x2ab0c8, glow: 0x0a3a4a },
//     grass: { color: 0xb09a4a, per: 1.2 },
//     mix: [
//       ["house", 2],
//       ["tree", 2],
//       ["pond", 2],
//       ["rock", 3],
//     ],
//   },
//   cave: {
//     house: {
//       kind: "ruin",
//       tiers: 2,
//       p: jp(0x4a3a3a, 0x3a2c2c, 0x2a1c1c, 0xff6a3a),
//     },
//     tree: { kind: "dead", trunk: 0x3a2a2a, leaf: 0 },
//     rock: 0x4a3434,
//     liquid: { color: 0xc8481a, glow: 0x7a2a0a },
//     grass: { color: 0x4a2a2a, per: 0 },
//     mix: [
//       ["rock", 5],
//       ["pond", 3],
//       ["house", 1],
//     ],
//   },
//   acid: {
//     house: {
//       kind: "ruin",
//       tiers: 3,
//       p: jp(0x7a8f58, 0x627a42, 0x4a5e2c, 0xbfff4a),
//     },
//     tree: { kind: "dead", trunk: 0x2f3a24, leaf: 0 },
//     rock: 0x6a7f4a,
//     liquid: { color: 0x7aff2a, glow: 0x3a9a0a },
//     grass: { color: 0x6a8a2a, per: 1.5 },
//     mix: [
//       ["house", 3],
//       ["tree", 1],
//       ["pond", 4],
//       ["rock", 1],
//     ],
//   },
//   graves: {
//     house: {
//       kind: "ruin",
//       tiers: 2,
//       p: jp(0x5a5870, 0x44425a, 0x2a2840, 0x9ad0ff),
//     },
//     tree: { kind: "dead", trunk: 0x2a2230, leaf: 0 },
//     rock: 0x5a5870,
//     liquid: { color: 0x2a4a3a, glow: 0x0a2a1a },
//     grass: { color: 0x3a4a44, per: 2 },
//     mix: [
//       ["house", 2],
//       ["tree", 3],
//       ["pond", 1],
//       ["rock", 2],
//     ],
//   },
//   dreams: {
//     house: {
//       kind: "jp",
//       tiers: 3,
//       p: jp(0xe8d8ff, 0x9a7acb, 0xffb0e0, 0xfff0ff),
//       tilt: 0.03,
//     },
//     tree: { kind: "round", trunk: 0xc9a8ff, leaf: 0x8ad0ff },
//     rock: 0xb9a8e8,
//     liquid: { color: 0x9a6ae8, glow: 0x5a2aa8 },
//     grass: { color: 0x9ad8c8, per: 2 },
//     mix: [
//       ["house", 3],
//       ["tree", 2],
//       ["pond", 2],
//       ["rock", 2],
//     ],
//   },
//   temple: {
//     house: {
//       kind: "jp",
//       tiers: 3,
//       p: jp(0xe8d8b4, 0x7a2a1a, 0xd9a520, 0xffc864),
//     },
//     tree: { kind: "pine", trunk: 0x4a3a2a, leaf: 0x2f6a3a },
//     rock: 0x8a7a6a,
//     liquid: { color: 0x2a6a8a, glow: 0x0a2a3a },
//     grass: { color: 0x4a7a3a, per: 2.5 },
//     mix: [
//       ["house", 3],
//       ["tree", 2],
//       ["pond", 2],
//       ["rock", 1],
//     ],
//   },
//   ruins: {
//     house: {
//       kind: "ruin",
//       tiers: 3,
//       p: jp(0xb98a5a, 0xa8784a, 0x8a5a2a, 0xffe0a0),
//     },
//     tree: { kind: "palm", trunk: 0x7a5a3a, leaf: 0x6a8a3a },
//     rock: 0xb98a5a,
//     liquid: { color: 0x2a8aa8, glow: 0x0a3a4a },
//     grass: { color: 0xa89a4a, per: 1 },
//     mix: [
//       ["house", 4],
//       ["tree", 1],
//       ["pond", 1],
//       ["rock", 3],
//     ],
//   },
//   western: {
//     house: {
//       kind: "wood",
//       tiers: 2,
//       p: jp(0x8a5a3a, 0x6a3a22, 0x4a2a14, 0xffc864),
//     },
//     tree: { kind: "dead", trunk: 0x5a3a22, leaf: 0 },
//     rock: 0xa8703a,
//     liquid: { color: 0x5a7a8a, glow: 0x1a2a3a },
//     grass: { color: 0xa8984a, per: 1.2 },
//     mix: [
//       ["house", 4],
//       ["tree", 2],
//       ["pond", 1],
//       ["rock", 2],
//     ],
//   },
//   shrine: {
//     house: {
//       kind: "jp",
//       tiers: 3,
//       p: jp(0xe8e0d0, 0x3a3a52, 0xc9302a, 0xffc864),
//     },
//     tree: { kind: "round", trunk: 0x4a3328, leaf: 0xf2a6c2 },
//     rock: 0x7a8090,
//     liquid: { color: 0x2a5ab8, glow: 0x0a1a4a },
//     grass: { color: 0x4a8a5a, per: 3 },
//     mix: [
//       ["house", 2],
//       ["tree", 3],
//       ["pond", 2],
//       ["rock", 1],
//     ],
//   },
//   neon: {
//     house: {
//       kind: "jp",
//       tiers: 3,
//       p: jp(0x2a1a4a, 0x1a1030, 0xff3ac8, 0x3ad0ff),
//     },
//     tree: { kind: "palm", trunk: 0x4a2a6a, leaf: 0xff3ac8 },
//     rock: 0x3a2a5a,
//     liquid: { color: 0xff3ac8, glow: 0xaa1a90 },
//     grass: { color: 0x3ad0ff, per: 0 },
//     mix: [
//       ["house", 4],
//       ["tree", 1],
//       ["pond", 2],
//       ["rock", 1],
//     ],
//   },
//   pumpkins: {
//     house: {
//       kind: "jp",
//       tiers: 2,
//       p: jp(0x4a3a5a, 0x2a1a3a, 0x8a4a1a, 0xff8a1a),
//       tilt: 0.05,
//     },
//     tree: { kind: "dead", trunk: 0x2a1a2a, leaf: 0 },
//     rock: 0x4a3a4a,
//     liquid: { color: 0x5a2a7a, glow: 0x2a0a4a },
//     grass: { color: 0x4a5a2a, per: 2 },
//     mix: [
//       ["house", 3],
//       ["tree", 3],
//       ["pond", 1],
//       ["rock", 1],
//     ],
//   },
// };

// // ---------- petits outils de construction ----------
// const stdCache = new Map<string, THREE.MeshStandardMaterial>();
// const M = (c: number) => {
//   const k = String(c);
//   let m = stdCache.get(k);
//   if (!m) {
//     m = new THREE.MeshStandardMaterial({ color: c, roughness: 0.88 });
//     stdCache.set(k, m);
//   }
//   return m;
// };
// const glowCache = new Map<number, THREE.MeshBasicMaterial>();
// const G = (c: number) => {
//   let m = glowCache.get(c);
//   if (!m) {
//     m = new THREE.MeshBasicMaterial({ color: c });
//     glowCache.set(c, m);
//   }
//   return m;
// };
// const unitBox = new THREE.BoxGeometry(1, 1, 1);

// function box(
//   g: THREE.Object3D,
//   w: number,
//   h: number,
//   d: number,
//   mat: THREE.Material,
//   x: number,
//   y: number,
//   z: number,
//   cast = false,
// ) {
//   const m = new THREE.Mesh(unitBox, mat);
//   m.scale.set(w, h, d);
//   m.position.set(x, y, z);
//   m.castShadow = cast;
//   m.receiveShadow = true;
//   g.add(m);
//   return m;
// }

// // ---------- maison à étages : on monte porche -> toit -> toit supérieur ----------
// function buildHouse(
//   S: Style,
//   x: number,
//   side: number,
//   rnd: () => number,
//   g: THREE.Group,
//   plats: Platform[],
// ): number {
//   const { kind, tiers, p, tilt = 0 } = S.house;
//   const W = 7 + Math.floor(rnd() * 3);
//   const grp = new THREE.Group();
//   grp.position.x = x;
//   grp.rotation.z = tilt * (rnd() > 0.5 ? 1 : -1);
//   g.add(grp);

//   // porche / marche d'entrée (côté au hasard)
//   const px = side * (W / 2 + 1.2);
//   box(grp, 2.6, 0.9, 2.4, M(p.trim), px, 0.45, 0, true);
//   box(grp, 2.8, 0.12, 2.6, M(p.roof), px, 0.94, 0);
//   plats.push({ x: x + px, y: 0.9, w: 2.6 });
//   // lanterne suspendue au porche
//   box(grp, 0.08, 0.5, 0.08, M(p.trim), px, 1.9, 1.0);
//   box(grp, 0.4, 0.5, 0.4, G(p.glow), px, 1.5, 1.0);

//   const roofTops = [2.6, 4.2, 5.6],
//     widths = [W + 1.4, W - 0.6, W - 2.6];
//   for (let t = 0; t < tiers; t++) {
//     const top = roofTops[t],
//       w = widths[t],
//       base = t === 0 ? 0 : roofTops[t - 1];
//     const wh = top - 0.35 - base,
//       ww = t === 0 ? W : w - 1.0;

//     if (kind === "ruin") {
//       // ruine : piliers de pierre au lieu de murs
//       for (let k = 0; k < 4; k++) {
//         const h = wh * (0.55 + rnd() * 0.45);
//         const c = new THREE.Mesh(
//           new THREE.CylinderGeometry(0.34, 0.4, h, 8),
//           M(p.wall),
//         );
//         c.position.set(-ww / 2 + (k * ww) / 3, base + h / 2, -1.2);
//         c.castShadow = true;
//         grp.add(c);
//       }
//     } else {
//       box(grp, ww, wh, 1.9, M(p.wall), 0, base + wh / 2, -1.4, true);
//       const n = Math.max(2, Math.floor(ww / 1.6));
//       for (let k = 0; k <= n; k++)
//         box(
//           grp,
//           0.22,
//           wh,
//           0.3,
//           M(p.trim),
//           -ww / 2 + (k * ww) / n,
//           base + wh / 2,
//           -0.42,
//         ); // poteaux
//       for (let k = 0; k < n; k++)
//         box(
//           grp,
//           ww / n - 0.5,
//           wh * 0.55,
//           0.06,
//           G(p.glow),
//           -ww / 2 + ((k + 0.5) * ww) / n,
//           base + wh * 0.5,
//           -0.43,
//         ); // fenêtres éclairées
//     }
//     // toit = plateforme jouable
//     box(grp, w, 0.35, 3.0, M(p.roof), 0, top - 0.175, 0, true);
//     box(grp, w + 0.2, 0.12, 3.1, M(p.trim), 0, top - 0.41, 0);
//     plats.push({ x, y: top, w });
//     if (kind === "jp")
//       for (const s of [-1, 1]) {
//         // bords de toit relevés
//         const e = box(
//           grp,
//           1.1,
//           0.28,
//           3.0,
//           M(p.roof),
//           s * (w / 2 + 0.35),
//           top + 0.02,
//           0,
//         );
//         e.rotation.z = s * -0.4;
//       }
//     if (kind === "adobe") box(grp, w, 0.4, 0.22, M(p.wall), 0, top + 0.2, 0.9); // petit parapet
//     if (kind === "wood" && t === tiers - 1)
//       box(grp, w - 0.4, 2.2, 0.3, M(p.wall), 0, top + 1.1, -0.7); // façade de saloon
//   }
//   if (kind === "jp") {
//     // ornements dorés sur le faîte
//     const top = roofTops[tiers - 1],
//       w = widths[tiers - 1];
//     for (const s of [-1, 1]) {
//       const o = new THREE.Mesh(
//         new THREE.ConeGeometry(0.18, 0.7, 5),
//         G(0xd9a520),
//       );
//       o.position.set(s * (w / 2 - 0.2), top + 0.5, 0);
//       grp.add(o);
//     }
//   }
//   return W + 2.8;
// }

// // ---------- arbre : branches = plateformes ----------
// function buildTree(
//   S: Style,
//   x: number,
//   rnd: () => number,
//   g: THREE.Group,
//   plats: Platform[],
// ): number {
//   const { kind, trunk, leaf } = S.tree;
//   const tr = new THREE.Mesh(
//     new THREE.CylinderGeometry(0.4, 0.6, 7.2, 9),
//     M(trunk),
//   );
//   tr.position.set(x, 3.6, -0.9);
//   tr.castShadow = true;
//   g.add(tr);
//   const branches: [number, number, number][] = [
//     [-1, 2.2, 3.2],
//     [1, 3.9, 3.3],
//     [-1, 5.5, 3.0],
//   ]; // [côté, hauteur, largeur]
//   for (const [s, y, w] of branches) {
//     const bx = x + s * (w / 2 - 0.2);
//     box(g, w, 0.32, 0.9, M(trunk), bx, y - 0.16, -0.4, true); // la branche (surface où l'on marche)
//     plats.push({ x: bx, y, w });
//     if (kind === "round")
//       for (let k = 0; k < 2; k++) {
//         // touffes de feuillage derrière le héros
//         const r = 0.9 + rnd() * 0.7;
//         const f = new THREE.Mesh(new THREE.SphereGeometry(r, 9, 7), M(leaf));
//         f.position.set(
//           bx + (rnd() - 0.5) * w * 0.8,
//           y + 0.7 + rnd() * 0.5,
//           -1.4 - rnd() * 0.6,
//         );
//         g.add(f);
//       }
//     if (kind === "dead")
//       box(
//         g,
//         1.2,
//         0.12,
//         0.12,
//         M(trunk),
//         bx + s * (w / 2 + 0.3),
//         y + 0.35,
//         -0.4,
//       ).rotation.z = s * 0.5; // brindille
//   }
//   if (kind === "round")
//     for (let k = 0; k < 4; k++) {
//       const f = new THREE.Mesh(
//         new THREE.SphereGeometry(1.5 + rnd() * 0.8, 10, 8),
//         M(leaf),
//       );
//       f.position.set(
//         x + (k - 1.5) * 1.1,
//         7.0 + rnd() * 0.8,
//         -1.2 - rnd() * 0.5,
//       );
//       g.add(f);
//     }
//   if (kind === "pine")
//     for (let k = 0; k < 4; k++) {
//       const c = new THREE.Mesh(
//         new THREE.ConeGeometry(2.6 - k * 0.5, 2.2, 8),
//         M(leaf),
//       );
//       c.position.set(x, 3.4 + k * 1.5, -1.3);
//       g.add(c);
//     }
//   if (kind === "palm")
//     for (let k = 0; k < 6; k++) {
//       const fr = new THREE.Mesh(new THREE.ConeGeometry(0.35, 2.6, 4), M(leaf));
//       fr.position.set(x + Math.cos(k) * 1.2, 7.4, -1.0 + Math.sin(k) * 0.6);
//       fr.rotation.z = Math.cos(k) * 1.2;
//       fr.rotation.x = Math.sin(k) * 0.6;
//       g.add(fr);
//     }
//   return 7;
// }

// // ---------- pile de rochers ----------
// function buildRocks(
//   S: Style,
//   x: number,
//   rnd: () => number,
//   g: THREE.Group,
//   plats: Platform[],
// ): number {
//   const slabs: [number, number, number][] = [
//     [-1.0, 1.1, 2.6],
//     [1.2, 2.4, 2.8],
//     [-0.6, 3.7, 2.4],
//   ];
//   for (const [dx, y, w] of slabs) {
//     const bx = x + dx;
//     box(g, w, 0.5, 2.6, M(S.rock), bx, y - 0.25, 0, true);
//     const col = new THREE.Mesh(new THREE.DodecahedronGeometry(1, 0), M(S.rock)); // bloc qui sert de socle
//     col.scale.set(w * 0.42, y * 0.5, 1.2);
//     col.position.set(bx, (y - 0.5) / 2, -0.2);
//     col.rotation.y = rnd() * 3;
//     col.castShadow = true;
//     g.add(col);
//     plats.push({ x: bx, y, w });
//   }
//   return 6;
// }

// // ---------- étang : un trou dans le sol, rempli d'eau ----------
// interface PondOut {
//   width: number;
//   pit: Pit;
// }
// function buildPond(
//   S: Style,
//   x: number,
//   rnd: () => number,
//   g: THREE.Group,
//   plats: Platform[],
//   waters: THREE.Texture[],
//   strips: { m: THREE.Mesh; axis: "y" | "z" }[],
// ): PondOut {
//   const w = 4.2 + rnd() * 3.2;
//   const pit = { x0: x, x1: x + w };
//   const cx = x + w / 2;
//   // bassin sombre + surface d'eau animée
//   const tex = waterTexture();
//   tex.repeat.set(w / 3, 6);
//   waters.push(tex);
//   const surf = new THREE.Mesh(
//     new THREE.PlaneGeometry(w, 40),
//     new THREE.MeshStandardMaterial({
//       color: S.liquid.color,
//       map: tex,
//       transparent: true,
//       opacity: 0.88,
//       roughness: 0.25,
//       emissive: S.liquid.glow,
//       emissiveIntensity: 0.6,
//     }),
//   );
//   surf.rotation.x = -Math.PI / 2;
//   surf.position.set(cx, -0.32, -12);
//   g.add(surf);
//   strips.push({ m: surf, axis: "y" });
//   strips.push({
//     m: box(g, w + 0.2, 4, 40, M(0x14121c), cx, -2.4, -12),
//     axis: "z",
//   });
//   // nénuphars et roseaux
//   for (let k = 0; k < Math.floor(w / 1.4); k++) {
//     const pad = new THREE.Mesh(
//       new THREE.CylinderGeometry(0.32, 0.32, 0.04, 10),
//       M(0x3f9a52),
//     );
//     pad.position.set(x + 0.6 + rnd() * (w - 1.2), -0.28, rnd() * 3 - 1);
//     g.add(pad);
//   }
//   for (const ex of [x - 0.25, x + w + 0.25])
//     for (let k = 0; k < 4; k++) {
//       const r = new THREE.Mesh(
//         new THREE.ConeGeometry(0.06, 0.9 + rnd() * 0.5, 4),
//         M(0x4a7a3a),
//       );
//       r.position.set(ex + (rnd() - 0.5) * 0.4, 0.4, 0.8 + rnd() * 1.5);
//       g.add(r);
//     }
//   if (w > 5.8) {
//     // trop large pour sauter : pont de bois
//     box(g, w + 1.6, 0.22, 2.6, M(0x6a4a2a), cx, 0.11, 0, true);
//     for (const s of [-1, 1])
//       for (let k = 0; k <= 4; k++)
//         box(
//           g,
//           0.14,
//           0.9,
//           0.14,
//           M(0x4a2a14),
//           cx + (k / 4 - 0.5) * (w + 1.4),
//           0.65,
//           s * 1.25,
//         );
//     plats.push({ x: cx, y: 0.22, w: w + 1.6 });
//   } else if (w > 4.9) {
//     // moyen : deux pierres plates pour s'aider
//     for (const s of [-1, 1]) {
//       box(g, 1.5, 0.3, 1.8, M(S.rock), cx + s * 1.1, 0.15, 0, true);
//       plats.push({ x: cx + s * 1.1, y: 0.4, w: 1.5 });
//     }
//   }
//   return { width: w, pit };
// }

// function waterTexture() {
//   const cv = document.createElement("canvas");
//   cv.width = cv.height = 128;
//   const c = cv.getContext("2d")!;
//   c.fillStyle = "#9ab8ff";
//   c.fillRect(0, 0, 128, 128);
//   c.strokeStyle = "rgba(255,255,255,0.85)";
//   c.lineWidth = 2;
//   for (let y = 10; y < 128; y += 22) {
//     c.beginPath();
//     for (let x = 0; x <= 128; x += 4) c.lineTo(x, y + Math.sin(x / 10 + y) * 4);
//     c.stroke();
//   }
//   const t = new THREE.CanvasTexture(cv);
//   t.wrapS = t.wrapT = THREE.RepeatWrapping;
//   t.colorSpace = THREE.SRGBColorSpace;
//   return t;
// }

// // ---------- herbe qui ondule au vent (un seul objet pour tout le niveau) ----------
// function buildGrass(
//   S: Style,
//   from: number,
//   to: number,
//   pits: Pit[],
//   rnd: () => number,
//   g: THREE.Group,
// ): ((t: number) => void) | null {
//   const N = Math.floor((to - from) * S.grass.per * 3);
//   if (!S.grass.per || N <= 0) return null;
//   const geo = new THREE.ConeGeometry(0.07, 0.55, 3);
//   geo.translate(0, 0.275, 0);
//   const mat = new THREE.MeshLambertMaterial({ color: 0xffffff });
//   let shaderRef: { uniforms: { uTime: { value: number } } } | null = null;
//   mat.onBeforeCompile = (shader) => {
//     shader.uniforms.uTime = { value: 0 };
//     shader.vertexShader =
//       "uniform float uTime;\n" +
//       shader.vertexShader.replace(
//         "#include <begin_vertex>",
//         "#include <begin_vertex>\n transformed.x += sin(uTime * 2.2 + instanceMatrix[3].x * 0.9 + instanceMatrix[3].z) * 0.16 * (position.y / 0.55);",
//       );
//     shaderRef = shader as unknown as typeof shaderRef;
//   };
//   const mesh = new THREE.InstancedMesh(geo, mat, N);
//   const m4 = new THREE.Matrix4(),
//     col = new THREE.Color(),
//     base = new THREE.Color(S.grass.color);
//   let n = 0;
//   for (let i = 0; i < N; i++) {
//     const x = from + rnd() * (to - from);
//     if (pits.some((p) => x > p.x0 - 0.2 && x < p.x1 + 0.2)) continue;
//     const z = -3.6 + rnd() * 7,
//       s = 0.7 + rnd() * 0.9;
//     m4.compose(
//       new THREE.Vector3(x, 0, z),
//       new THREE.Quaternion().setFromAxisAngle(
//         new THREE.Vector3(0, 0, 1),
//         (rnd() - 0.5) * 0.4,
//       ),
//       new THREE.Vector3(s, s, s),
//     );
//     mesh.setMatrixAt(n, m4);
//     mesh.setColorAt(
//       n,
//       col.copy(base).offsetHSL((rnd() - 0.5) * 0.04, 0, (rnd() - 0.5) * 0.14),
//     );
//     n++;
//   }
//   mesh.count = n;
//   mesh.instanceMatrix.needsUpdate = true;
//   if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
//   g.add(mesh);
//   return (t) => {
//     if (shaderRef) shaderRef.uniforms.uTime.value = t;
//   };
// }

// export function buildSetPieces(
//   scene: THREE.Scene,
//   prop: PropKind,
//   length: number,
//   arenaW: number,
//   rnd: () => number,
// ): SetPieces {
//   const S = STYLES[prop];
//   const g = new THREE.Group();
//   scene.add(g);
//   const platforms: Platform[] = [],
//     pits: Pit[] = [],
//     occupied: [number, number][] = [],
//     waters: THREE.Texture[] = [];
//   const pieces: SetPieces["pieces"] = [];
//   const strips: { m: THREE.Mesh; axis: "y" | "z" }[] = [];

//   let x = 26; // le début du niveau reste dégagé
//   const pool: Piece[] = S.mix.flatMap(([k, w]) => Array(w).fill(k) as Piece[]);
//   let last: Piece | null = null;
//   while (x < length - 26) {
//     let kind = pool[Math.floor(rnd() * pool.length)];
//     if (kind === last && kind === "pond") kind = "house"; // jamais deux étangs de suite
//     last = kind;
//     let used: number;
//     const before = platforms.length;
//     if (kind === "house")
//       used = buildHouse(S, x + 5, rnd() < 0.5 ? -1 : 1, rnd, g, platforms);
//     else if (kind === "tree") used = buildTree(S, x + 3, rnd, g, platforms);
//     else if (kind === "rock") used = buildRocks(S, x + 3, rnd, g, platforms);
//     else {
//       const p = buildPond(S, x, rnd, g, platforms, waters, strips);
//       pits.push(p.pit);
//       used = p.width;
//     }
//     occupied.push([x - 1, x + used + 4]);
//     pieces.push({ kind, platforms: platforms.slice(before), x });
//     x += used + 10 + rnd() * 14;
//   }
//   const grass = buildGrass(S, -10, length + arenaW + 20, pits, rnd, g);

//   let t = 0;
//   return {
//     platforms,
//     pits,
//     occupied,
//     pieces,
//     setStrip(on) {
//       const k = on ? 12 / 40 : 1;
//       for (const s of strips) {
//         if (s.axis === "y") s.m.scale.y = k;
//         else s.m.scale.z = on ? 12 : 40;
//         s.m.position.z = on ? 2 : -12;
//       }
//     },
//     update(dt) {
//       t += dt;
//       for (const w of waters) w.offset.x = t * 0.05;
//       grass?.(t);
//     },
//   };
// }

import * as THREE from "three";
import type { Platform } from "./config";
import type { PropKind } from "./levels";

// Décors JOUABLES : maisons à étages, arbres à branches, piles de rochers (on grimpe dessus),
// étangs (on tombe dedans si on rate le saut) et herbe qui ondule. Tout est généré par le code.

export interface Pit {
  x0: number;
  x1: number;
}
export interface SetPieces {
  platforms: Platform[];
  pits: Pit[];
  occupied: [number, number][]; // zones prises par un décor (pour ne pas y superposer d'autres plateformes)
  pieces: { kind: string; platforms: Platform[]; x: number }[]; // chaque décor et ses plateformes (utile pour tester l'accès)
  setStrip(on: boolean): void; // true : le sol devient une bande étroite (quand un fond peint est affiché)
  update(dt: number): void;
}

type Piece = "house" | "tree" | "rock" | "pond";
type HouseKind = "jp" | "adobe" | "wood" | "ruin";
interface Palette {
  wall: number;
  roof: number;
  trim: number;
  glow: number;
}
interface Style {
  house: { kind: HouseKind; tiers: 2 | 3; p: Palette; tilt?: number };
  tree: {
    kind: "round" | "pine" | "dead" | "palm";
    trunk: number;
    leaf: number;
  };
  rock: number;
  liquid: { color: number; glow: number };
  grass: { color: number; per: number }; // per = brins d'herbe par unité de longueur (0 = aucune)
  mix: [Piece, number][]; // pièces possibles et leur poids
}

const jp = (
  wall: number,
  roof: number,
  trim: number,
  glow: number,
): Palette => ({ wall, roof, trim, glow });

// Un style par ambiance de niveau
const STYLES: Record<PropKind, Style> = {
  bamboo: {
    house: {
      kind: "jp",
      tiers: 2,
      p: jp(0xd8cdb4, 0x2c3a4a, 0x6a3a2a, 0xffd27a),
    },
    tree: { kind: "round", trunk: 0x4a3328, leaf: 0xf2a6c2 },
    rock: 0x6a7080,
    liquid: { color: 0x2a6ac8, glow: 0x102a5a },
    grass: { color: 0x3f8a52, per: 3 },
    mix: [
      ["house", 3],
      ["tree", 3],
      ["pond", 3],
      ["rock", 1],
    ],
  },
  dunes: {
    house: {
      kind: "adobe",
      tiers: 2,
      p: jp(0xd9b27a, 0xd9b27a, 0x9a6f3a, 0xfff0b0),
    },
    tree: { kind: "palm", trunk: 0x8a6a3a, leaf: 0x3f9a4a },
    rock: 0xb08a55,
    liquid: { color: 0x2ab0c8, glow: 0x0a3a4a },
    grass: { color: 0xb09a4a, per: 1.2 },
    mix: [
      ["house", 2],
      ["tree", 2],
      ["pond", 2],
      ["rock", 3],
    ],
  },
  cave: {
    house: {
      kind: "ruin",
      tiers: 2,
      p: jp(0x4a3a3a, 0x3a2c2c, 0x2a1c1c, 0xff6a3a),
    },
    tree: { kind: "dead", trunk: 0x3a2a2a, leaf: 0 },
    rock: 0x4a3434,
    liquid: { color: 0xc8481a, glow: 0x7a2a0a },
    grass: { color: 0x4a2a2a, per: 0 },
    mix: [
      ["rock", 5],
      ["pond", 3],
      ["house", 1],
    ],
  },
  acid: {
    house: {
      kind: "ruin",
      tiers: 3,
      p: jp(0x7a8f58, 0x627a42, 0x4a5e2c, 0xbfff4a),
    },
    tree: { kind: "dead", trunk: 0x2f3a24, leaf: 0 },
    rock: 0x6a7f4a,
    liquid: { color: 0x7aff2a, glow: 0x3a9a0a },
    grass: { color: 0x6a8a2a, per: 1.5 },
    mix: [
      ["house", 3],
      ["tree", 1],
      ["pond", 4],
      ["rock", 1],
    ],
  },
  graves: {
    house: {
      kind: "ruin",
      tiers: 2,
      p: jp(0x5a5870, 0x44425a, 0x2a2840, 0x9ad0ff),
    },
    tree: { kind: "dead", trunk: 0x2a2230, leaf: 0 },
    rock: 0x5a5870,
    liquid: { color: 0x2a4a3a, glow: 0x0a2a1a },
    grass: { color: 0x3a4a44, per: 2 },
    mix: [
      ["house", 2],
      ["tree", 3],
      ["pond", 1],
      ["rock", 2],
    ],
  },
  dreams: {
    house: {
      kind: "jp",
      tiers: 3,
      p: jp(0xe8d8ff, 0x9a7acb, 0xffb0e0, 0xfff0ff),
      tilt: 0.03,
    },
    tree: { kind: "round", trunk: 0xc9a8ff, leaf: 0x8ad0ff },
    rock: 0xb9a8e8,
    liquid: { color: 0x9a6ae8, glow: 0x5a2aa8 },
    grass: { color: 0x9ad8c8, per: 2 },
    mix: [
      ["house", 3],
      ["tree", 2],
      ["pond", 2],
      ["rock", 2],
    ],
  },
  temple: {
    house: {
      kind: "jp",
      tiers: 3,
      p: jp(0xe8d8b4, 0x7a2a1a, 0xd9a520, 0xffc864),
    },
    tree: { kind: "pine", trunk: 0x4a3a2a, leaf: 0x2f6a3a },
    rock: 0x8a7a6a,
    liquid: { color: 0x2a6a8a, glow: 0x0a2a3a },
    grass: { color: 0x4a7a3a, per: 2.5 },
    mix: [
      ["house", 3],
      ["tree", 2],
      ["pond", 2],
      ["rock", 1],
    ],
  },
  ruins: {
    house: {
      kind: "ruin",
      tiers: 3,
      p: jp(0xb98a5a, 0xa8784a, 0x8a5a2a, 0xffe0a0),
    },
    tree: { kind: "palm", trunk: 0x7a5a3a, leaf: 0x6a8a3a },
    rock: 0xb98a5a,
    liquid: { color: 0x2a8aa8, glow: 0x0a3a4a },
    grass: { color: 0xa89a4a, per: 1 },
    mix: [
      ["house", 4],
      ["tree", 1],
      ["pond", 1],
      ["rock", 3],
    ],
  },
  western: {
    house: {
      kind: "wood",
      tiers: 2,
      p: jp(0x8a5a3a, 0x6a3a22, 0x4a2a14, 0xffc864),
    },
    tree: { kind: "dead", trunk: 0x5a3a22, leaf: 0 },
    rock: 0xa8703a,
    liquid: { color: 0x5a7a8a, glow: 0x1a2a3a },
    grass: { color: 0xa8984a, per: 1.2 },
    mix: [
      ["house", 4],
      ["tree", 2],
      ["pond", 1],
      ["rock", 2],
    ],
  },
  shrine: {
    house: {
      kind: "jp",
      tiers: 3,
      p: jp(0xe8e0d0, 0x3a3a52, 0xc9302a, 0xffc864),
    },
    tree: { kind: "round", trunk: 0x4a3328, leaf: 0xf2a6c2 },
    rock: 0x7a8090,
    liquid: { color: 0x2a5ab8, glow: 0x0a1a4a },
    grass: { color: 0x4a8a5a, per: 3 },
    mix: [
      ["house", 2],
      ["tree", 3],
      ["pond", 2],
      ["rock", 1],
    ],
  },
  neon: {
    house: {
      kind: "jp",
      tiers: 3,
      p: jp(0x2a1a4a, 0x1a1030, 0xff3ac8, 0x3ad0ff),
    },
    tree: { kind: "palm", trunk: 0x4a2a6a, leaf: 0xff3ac8 },
    rock: 0x3a2a5a,
    liquid: { color: 0xff3ac8, glow: 0xaa1a90 },
    grass: { color: 0x3ad0ff, per: 0 },
    mix: [
      ["house", 4],
      ["tree", 1],
      ["pond", 2],
      ["rock", 1],
    ],
  },
  pumpkins: {
    house: {
      kind: "jp",
      tiers: 2,
      p: jp(0x4a3a5a, 0x2a1a3a, 0x8a4a1a, 0xff8a1a),
      tilt: 0.05,
    },
    tree: { kind: "dead", trunk: 0x2a1a2a, leaf: 0 },
    rock: 0x4a3a4a,
    liquid: { color: 0x5a2a7a, glow: 0x2a0a4a },
    grass: { color: 0x4a5a2a, per: 2 },
    mix: [
      ["house", 3],
      ["tree", 3],
      ["pond", 1],
      ["rock", 1],
    ],
  },
};

// ---------- petits outils de construction ----------
const stdCache = new Map<string, THREE.MeshStandardMaterial>();
const M = (c: number) => {
  const k = String(c);
  let m = stdCache.get(k);
  if (!m) {
    m = new THREE.MeshStandardMaterial({ color: c, roughness: 0.88 });
    stdCache.set(k, m);
  }
  return m;
};
const glowCache = new Map<number, THREE.MeshBasicMaterial>();
const G = (c: number) => {
  let m = glowCache.get(c);
  if (!m) {
    m = new THREE.MeshBasicMaterial({ color: c });
    glowCache.set(c, m);
  }
  return m;
};
const unitBox = new THREE.BoxGeometry(1, 1, 1);

function box(
  g: THREE.Object3D,
  w: number,
  h: number,
  d: number,
  mat: THREE.Material,
  x: number,
  y: number,
  z: number,
  cast = false,
) {
  const m = new THREE.Mesh(unitBox, mat);
  m.scale.set(w, h, d);
  m.position.set(x, y, z);
  m.castShadow = cast;
  m.receiveShadow = true;
  g.add(m);
  return m;
}

// ---------- maison à étages : on monte porche -> toit -> toit supérieur ----------
function buildHouse(
  S: Style,
  x: number,
  side: number,
  rnd: () => number,
  g: THREE.Group,
  plats: Platform[],
): number {
  const { kind, tiers, p, tilt = 0 } = S.house;
  const W = 7 + Math.floor(rnd() * 3);
  const grp = new THREE.Group();
  grp.position.x = x;
  grp.rotation.z = tilt * (rnd() > 0.5 ? 1 : -1);
  g.add(grp);

  // porche / marche d'entrée (côté au hasard)
  const px = side * (W / 2 + 1.2);
  box(grp, 2.6, 0.9, 2.4, M(p.trim), px, 0.45, 0, true);
  box(grp, 2.8, 0.12, 2.6, M(p.roof), px, 0.94, 0);
  plats.push({ x: x + px, y: 0.9, w: 2.6 });
  // lanterne suspendue au porche
  box(grp, 0.08, 0.5, 0.08, M(p.trim), px, 1.9, 1.0);
  box(grp, 0.4, 0.5, 0.4, G(p.glow), px, 1.5, 1.0);

  const roofTops = [2.6, 4.2, 5.6],
    widths = [W + 1.4, W - 0.6, W - 2.6];
  for (let t = 0; t < tiers; t++) {
    const top = roofTops[t],
      w = widths[t],
      base = t === 0 ? 0 : roofTops[t - 1];
    const wh = top - 0.35 - base,
      ww = t === 0 ? W : w - 1.0;

    if (kind === "ruin") {
      // ruine : piliers de pierre au lieu de murs
      for (let k = 0; k < 4; k++) {
        const h = wh * (0.55 + rnd() * 0.45);
        const c = new THREE.Mesh(
          new THREE.CylinderGeometry(0.34, 0.4, h, 8),
          M(p.wall),
        );
        c.position.set(-ww / 2 + (k * ww) / 3, base + h / 2, -1.2);
        c.castShadow = true;
        grp.add(c);
      }
    } else {
      box(grp, ww, wh, 1.9, M(p.wall), 0, base + wh / 2, -1.4, true);
      const n = Math.max(2, Math.floor(ww / 1.6));
      for (let k = 0; k <= n; k++)
        box(
          grp,
          0.22,
          wh,
          0.3,
          M(p.trim),
          -ww / 2 + (k * ww) / n,
          base + wh / 2,
          -0.42,
        ); // poteaux
      for (let k = 0; k < n; k++)
        box(
          grp,
          ww / n - 0.5,
          wh * 0.55,
          0.06,
          G(p.glow),
          -ww / 2 + ((k + 0.5) * ww) / n,
          base + wh * 0.5,
          -0.43,
        ); // fenêtres éclairées
    }
    // toit = plateforme jouable
    box(grp, w, 0.35, 3.0, M(p.roof), 0, top - 0.175, 0, true);
    box(grp, w + 0.2, 0.12, 3.1, M(p.trim), 0, top - 0.41, 0);
    plats.push({ x, y: top, w });
    if (kind === "jp")
      for (const s of [-1, 1]) {
        // bords de toit relevés
        const e = box(
          grp,
          1.1,
          0.28,
          3.0,
          M(p.roof),
          s * (w / 2 + 0.35),
          top + 0.02,
          0,
        );
        e.rotation.z = s * -0.4;
      }
    if (kind === "adobe") box(grp, w, 0.4, 0.22, M(p.wall), 0, top + 0.2, 0.9); // petit parapet
    if (kind === "wood" && t === tiers - 1)
      box(grp, w - 0.4, 2.2, 0.3, M(p.wall), 0, top + 1.1, -0.7); // façade de saloon
  }
  if (kind === "jp") {
    // ornements dorés sur le faîte
    const top = roofTops[tiers - 1],
      w = widths[tiers - 1];
    for (const s of [-1, 1]) {
      const o = new THREE.Mesh(
        new THREE.ConeGeometry(0.18, 0.7, 5),
        G(0xd9a520),
      );
      o.position.set(s * (w / 2 - 0.2), top + 0.5, 0);
      grp.add(o);
    }
  }
  return W + 2.8;
}

// ---------- arbre : branches = plateformes ----------
function buildTree(
  S: Style,
  x: number,
  rnd: () => number,
  g: THREE.Group,
  plats: Platform[],
): number {
  const { kind, trunk, leaf } = S.tree;
  const tr = new THREE.Mesh(
    new THREE.CylinderGeometry(0.4, 0.6, 7.2, 9),
    M(trunk),
  );
  tr.position.set(x, 3.6, -0.9);
  tr.castShadow = true;
  g.add(tr);
  const branches: [number, number, number][] = [
    [-1, 2.2, 3.2],
    [1, 3.9, 3.3],
    [-1, 5.5, 3.0],
  ]; // [côté, hauteur, largeur]
  for (const [s, y, w] of branches) {
    const bx = x + s * (w / 2 - 0.2);
    box(g, w, 0.32, 0.9, M(trunk), bx, y - 0.16, -0.4, true); // la branche (surface où l'on marche)
    plats.push({ x: bx, y, w });
    if (kind === "round")
      for (let k = 0; k < 2; k++) {
        // touffes de feuillage derrière le héros
        const r = 0.9 + rnd() * 0.7;
        const f = new THREE.Mesh(new THREE.SphereGeometry(r, 9, 7), M(leaf));
        f.position.set(
          bx + (rnd() - 0.5) * w * 0.8,
          y + 0.7 + rnd() * 0.5,
          -1.4 - rnd() * 0.6,
        );
        g.add(f);
      }
    if (kind === "dead")
      box(
        g,
        1.2,
        0.12,
        0.12,
        M(trunk),
        bx + s * (w / 2 + 0.3),
        y + 0.35,
        -0.4,
      ).rotation.z = s * 0.5; // brindille
  }
  if (kind === "round")
    for (let k = 0; k < 4; k++) {
      const f = new THREE.Mesh(
        new THREE.SphereGeometry(1.5 + rnd() * 0.8, 10, 8),
        M(leaf),
      );
      f.position.set(
        x + (k - 1.5) * 1.1,
        7.0 + rnd() * 0.8,
        -1.2 - rnd() * 0.5,
      );
      g.add(f);
    }
  if (kind === "pine")
    for (let k = 0; k < 4; k++) {
      const c = new THREE.Mesh(
        new THREE.ConeGeometry(2.6 - k * 0.5, 2.2, 8),
        M(leaf),
      );
      c.position.set(x, 3.4 + k * 1.5, -1.3);
      g.add(c);
    }
  if (kind === "palm")
    for (let k = 0; k < 6; k++) {
      const fr = new THREE.Mesh(new THREE.ConeGeometry(0.35, 2.6, 4), M(leaf));
      fr.position.set(x + Math.cos(k) * 1.2, 7.4, -1.0 + Math.sin(k) * 0.6);
      fr.rotation.z = Math.cos(k) * 1.2;
      fr.rotation.x = Math.sin(k) * 0.6;
      g.add(fr);
    }
  return 7;
}

// ---------- pile de rochers ----------
function buildRocks(
  S: Style,
  x: number,
  rnd: () => number,
  g: THREE.Group,
  plats: Platform[],
): number {
  const slabs: [number, number, number][] = [
    [-1.0, 1.1, 2.6],
    [1.2, 2.4, 2.8],
    [-0.6, 3.7, 2.4],
  ];
  for (const [dx, y, w] of slabs) {
    const bx = x + dx;
    box(g, w, 0.5, 2.6, M(S.rock), bx, y - 0.25, 0, true);
    const col = new THREE.Mesh(new THREE.DodecahedronGeometry(1, 0), M(S.rock)); // bloc qui sert de socle
    col.scale.set(w * 0.42, y * 0.5, 1.2);
    col.position.set(bx, (y - 0.5) / 2, -0.2);
    col.rotation.y = rnd() * 3;
    col.castShadow = true;
    g.add(col);
    plats.push({ x: bx, y, w });
  }
  return 6;
}

// ---------- étang : un trou dans le sol, rempli d'eau ----------
interface PondOut {
  width: number;
  pit: Pit;
}
function buildPond(
  S: Style,
  x: number,
  rnd: () => number,
  g: THREE.Group,
  plats: Platform[],
  waters: THREE.Texture[],
  strips: { m: THREE.Mesh; axis: "y" | "z" }[],
): PondOut {
  const w = 4.2 + rnd() * 3.2;
  const pit = { x0: x, x1: x + w };
  const cx = x + w / 2;
  // bassin sombre + surface d'eau animée
  const tex = waterTexture();
  tex.repeat.set(w / 3, 6);
  waters.push(tex);
  const surf = new THREE.Mesh(
    new THREE.PlaneGeometry(w, 40),
    new THREE.MeshStandardMaterial({
      color: S.liquid.color,
      map: tex,
      transparent: true,
      opacity: 0.88,
      roughness: 0.25,
      emissive: S.liquid.glow,
      emissiveIntensity: 0.6,
    }),
  );
  surf.rotation.x = -Math.PI / 2;
  surf.position.set(cx, -0.32, -12);
  g.add(surf);
  strips.push({ m: surf, axis: "y" });
  strips.push({
    m: box(g, w + 0.2, 4, 40, M(0x14121c), cx, -2.4, -12),
    axis: "z",
  });
  // nénuphars et roseaux
  for (let k = 0; k < Math.floor(w / 1.4); k++) {
    const pad = new THREE.Mesh(
      new THREE.CylinderGeometry(0.32, 0.32, 0.04, 10),
      M(0x3f9a52),
    );
    pad.position.set(x + 0.6 + rnd() * (w - 1.2), -0.28, rnd() * 3 - 1);
    g.add(pad);
  }
  for (const ex of [x - 0.25, x + w + 0.25])
    for (let k = 0; k < 4; k++) {
      const r = new THREE.Mesh(
        new THREE.ConeGeometry(0.06, 0.9 + rnd() * 0.5, 4),
        M(0x4a7a3a),
      );
      r.position.set(ex + (rnd() - 0.5) * 0.4, 0.4, 0.8 + rnd() * 1.5);
      g.add(r);
    }
  if (w > 5.8) {
    // trop large pour sauter : pont de bois
    box(g, w + 1.6, 0.22, 2.6, M(0x6a4a2a), cx, 0.11, 0, true);
    for (const s of [-1, 1])
      for (let k = 0; k <= 4; k++)
        box(
          g,
          0.14,
          0.9,
          0.14,
          M(0x4a2a14),
          cx + (k / 4 - 0.5) * (w + 1.4),
          0.65,
          s * 1.25,
        );
    plats.push({ x: cx, y: 0.22, w: w + 1.6 });
  } else if (w > 4.9) {
    // moyen : deux pierres plates pour s'aider
    for (const s of [-1, 1]) {
      box(g, 1.5, 0.3, 1.8, M(S.rock), cx + s * 1.1, 0.15, 0, true);
      plats.push({ x: cx + s * 1.1, y: 0.4, w: 1.5 });
    }
  }
  return { width: w, pit };
}

function waterTexture() {
  const cv = document.createElement("canvas");
  cv.width = cv.height = 128;
  const c = cv.getContext("2d")!;
  c.fillStyle = "#9ab8ff";
  c.fillRect(0, 0, 128, 128);
  c.strokeStyle = "rgba(255,255,255,0.85)";
  c.lineWidth = 2;
  for (let y = 10; y < 128; y += 22) {
    c.beginPath();
    for (let x = 0; x <= 128; x += 4) c.lineTo(x, y + Math.sin(x / 10 + y) * 4);
    c.stroke();
  }
  const t = new THREE.CanvasTexture(cv);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

// ---------- herbe qui ondule au vent (un seul objet pour tout le niveau) ----------
function buildGrass(
  S: Style,
  from: number,
  to: number,
  pits: Pit[],
  rnd: () => number,
  g: THREE.Group,
): { mesh: THREE.InstancedMesh; update: (t: number) => void } | null {
  const N = Math.floor((to - from) * S.grass.per * 3);
  if (!S.grass.per || N <= 0) return null;
  const geo = new THREE.ConeGeometry(0.07, 0.55, 3);
  geo.translate(0, 0.275, 0);
  const mat = new THREE.MeshLambertMaterial({ color: 0xffffff });
  let shaderRef: { uniforms: { uTime: { value: number } } } | null = null;
  mat.onBeforeCompile = (shader) => {
    shader.uniforms.uTime = { value: 0 };
    shader.vertexShader =
      "uniform float uTime;\n" +
      shader.vertexShader.replace(
        "#include <begin_vertex>",
        "#include <begin_vertex>\n transformed.x += sin(uTime * 2.2 + instanceMatrix[3].x * 0.9 + instanceMatrix[3].z) * 0.16 * (position.y / 0.55);",
      );
    shaderRef = shader as unknown as typeof shaderRef;
  };
  const mesh = new THREE.InstancedMesh(geo, mat, N);
  const m4 = new THREE.Matrix4(),
    col = new THREE.Color(),
    base = new THREE.Color(S.grass.color);
  let n = 0;
  for (let i = 0; i < N; i++) {
    const x = from + rnd() * (to - from);
    if (pits.some((p) => x > p.x0 - 0.2 && x < p.x1 + 0.2)) continue;
    const z = -3.6 + rnd() * 7,
      s = 0.7 + rnd() * 0.9;
    m4.compose(
      new THREE.Vector3(x, 0, z),
      new THREE.Quaternion().setFromAxisAngle(
        new THREE.Vector3(0, 0, 1),
        (rnd() - 0.5) * 0.4,
      ),
      new THREE.Vector3(s, s, s),
    );
    mesh.setMatrixAt(n, m4);
    mesh.setColorAt(
      n,
      col.copy(base).offsetHSL((rnd() - 0.5) * 0.04, 0, (rnd() - 0.5) * 0.14),
    );
    n++;
  }
  mesh.count = n;
  mesh.instanceMatrix.needsUpdate = true;
  if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  g.add(mesh);
  return {
    mesh,
    update: (t) => {
      if (shaderRef) shaderRef.uniforms.uTime.value = t;
    },
  };
}

export function buildSetPieces(
  scene: THREE.Scene,
  prop: PropKind,
  length: number,
  arenaW: number,
  rnd: () => number,
): SetPieces {
  const S = STYLES[prop];
  const g = new THREE.Group();
  scene.add(g);
  const platforms: Platform[] = [],
    pits: Pit[] = [],
    occupied: [number, number][] = [],
    waters: THREE.Texture[] = [];
  const pieces: SetPieces["pieces"] = [];
  const strips: { m: THREE.Mesh; axis: "y" | "z" }[] = [];

  let x = 26; // le début du niveau reste dégagé
  const pool: Piece[] = S.mix.flatMap(([k, w]) => Array(w).fill(k) as Piece[]);
  let last: Piece | null = null;
  while (x < length - 26) {
    let kind = pool[Math.floor(rnd() * pool.length)];
    if (kind === last && kind === "pond") kind = "house"; // jamais deux étangs de suite
    last = kind;
    let used: number;
    const before = platforms.length;
    if (kind === "house")
      used = buildHouse(S, x + 5, rnd() < 0.5 ? -1 : 1, rnd, g, platforms);
    else if (kind === "tree") used = buildTree(S, x + 3, rnd, g, platforms);
    else if (kind === "rock") used = buildRocks(S, x + 3, rnd, g, platforms);
    else {
      const p = buildPond(S, x, rnd, g, platforms, waters, strips);
      pits.push(p.pit);
      used = p.width;
    }
    occupied.push([x - 1, x + used + 4]);
    pieces.push({ kind, platforms: platforms.slice(before), x });
    x += used + 10 + rnd() * 14;
  }
  const grass = buildGrass(S, -10, length + arenaW + 20, pits, rnd, g);

  let t = 0;
  return {
    platforms,
    pits,
    occupied,
    pieces,
    setStrip(on) {
      const k = on ? 12 / 40 : 1;
      for (const s of strips) {
        if (s.axis === "y") s.m.scale.y = k;
        else s.m.scale.z = on ? 12 : 40;
        s.m.position.z = on ? 2 : -12;
      }
      if (grass) grass.mesh.visible = !on;
    },
    update(dt) {
      t += dt;
      for (const w of waters) w.offset.x = t * 0.05;
      if (grass && grass.mesh.visible) grass.update(t);
    },
  };
}