import * as THREE from 'three'

// Couleur de l'afro (cadeaux du mode extra). Le noir = l'afro d'origine, avec toutes ses mèches blanches.
// Les autres couleurs teintent l'afro en gardant le relief des boucles (texture passée en niveaux de gris).
export const ORIGINAL_AFRO = 0x1a1210

const grays = new WeakMap<THREE.Texture, THREE.Texture>()
function grayscale(tex: THREE.Texture): THREE.Texture {
  const known = grays.get(tex)
  if (known) return known
  const img = tex.image as CanvasImageSource & { width: number; height: number }
  const cv = document.createElement('canvas'); cv.width = img.width; cv.height = img.height
  const c = cv.getContext('2d')!
  c.drawImage(img, 0, 0)
  const d = c.getImageData(0, 0, cv.width, cv.height), p = d.data
  for (let i = 0; i < p.length; i += 4) {
    const l = (0.3 * p[i] + 0.59 * p[i + 1] + 0.11 * p[i + 2]) / 255
    p[i] = p[i + 1] = p[i + 2] = Math.round(255 * Math.pow(Math.min(1, l * 3.2), 0.8)) // éclaircit : la texture d'origine est très sombre
  }
  c.putImageData(d, 0, 0)
  const g = new THREE.CanvasTexture(cv)
  g.colorSpace = tex.colorSpace; g.flipY = tex.flipY; g.wrapS = tex.wrapS; g.wrapT = tex.wrapT; g.anisotropy = tex.anisotropy
  grays.set(tex, g)
  return g
}

export function applyAfro(mesh: THREE.Mesh, hex: number) {
  const mat = mesh.material as THREE.MeshStandardMaterial
  if (!mat.userData.baseMap) mat.userData.baseMap = mat.map
  const base = mat.userData.baseMap as THREE.Texture | null
  if (!base) { mat.color.setHex(hex); mat.needsUpdate = true; return } // modèle sans texture : couleur unie
  const original = hex === ORIGINAL_AFRO
  mat.map = original ? base : grayscale(base)
  mat.color.setHex(original ? 0xffffff : hex)
  mat.needsUpdate = true
}
