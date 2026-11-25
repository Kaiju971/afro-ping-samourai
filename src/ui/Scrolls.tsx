import { useEffect, useMemo, useState } from 'react'
import { ArrowBtn, Dots, Frame, Pedestal, U } from './common'
import type { Save } from '../game/save'
import { JUTSUS } from '../game/jutsu'
import { ELEMENTS, MAX_SELECTED, SKILLS, getElement, loadTech, saveTech, type TechState } from '../game/techniques'
import './scrolls.css'

// PARCHEMIN : le joueur prépare ses techniques AVANT le niveau. En jeu, les onglets (1 à 5) ne servent
// qu'à passer de l'une à l'autre. Sans `save`/`upd`, tout se débloque gratuitement (mode essai).
type Upd = (f: (s: Save) => void) => void

const PAGES = [
  { id: 'genjutsu', name: 'Jutsu d\u2019illusion', scroll: 'GENJUTSU' },
  { id: 'taijutsu', name: 'Jutsu de combat corps à corps', scroll: 'TAÏJUTSU' },
  { id: 'ninjutsu', name: 'Jutsu des éléments', scroll: 'NINJUTSU' },
] as const

// positions (en %) autour de la roue : eau en haut, feu à gauche, vent à droite, terre et foudre en bas
// (coordonnées relevées sur ta maquette, en % de la roue)
const POS: Record<string, [number, number]> = { eau: [47.6, 9.2], feu: [14.7, 33.5], vent: [83.6, 31.5], terre: [22.3, 68.6], foudre: [69.4, 68.6] }
const POS3: [number, number][] = [[20, 44], [50, 15], [80, 44]]

function Arrows() {
  const CX = 314, CY = 279, R = 262
  const ang: Record<string, number> = { eau: -90, vent: -17, foudre: 50, terre: 134, feu: 195 }
  const order = ['eau', 'vent', 'foudre', 'terre', 'feu']
  const pt = (a: number, r = R) => [CX + r * Math.cos((a * Math.PI) / 180), CY + r * Math.sin((a * Math.PI) / 180)]
  const reds = order.map((k, i) => {
    const a0 = ang[k] + 20, a1 = (ang[order[(i + 1) % 5]] + (i === 4 ? 360 : 0)) - 22
    const [x0, y0] = pt(a0), [x1, y1] = pt(a1)
    return <path key={k} d={`M${x0} ${y0} A${R} ${R} 0 0 1 ${x1} ${y1}`} className="arc" markerEnd="url(#hd-red)" />
  })
  const star = order.map((k, i) => {
    const a = ang[k], b = ang[order[(i + 2) % 5]]
    const [x0, y0] = pt(a, 160), [x1, y1] = pt(b, 160)
    const dx = x1 - x0, dy = y1 - y0, l = Math.hypot(dx, dy)
    return <line key={k} x1={x0 + (dx / l) * 50} y1={y0 + (dy / l) * 50} x2={x1 - (dx / l) * 50} y2={y1 - (dy / l) * 50} className="star" markerEnd="url(#hd-black)" />
  })
  return (
    <svg className="wheel-arrows" viewBox="0 0 660 660" aria-hidden="true">
      <defs>
        <marker id="hd-red" viewBox="0 0 10 10" refX="6" refY="5" markerWidth="5" markerHeight="5" orient="auto"><path d="M0 0L10 5L0 10z" fill="#ee1c25" /></marker>
        <marker id="hd-black" viewBox="0 0 10 10" refX="6" refY="5" markerWidth="4.5" markerHeight="4.5" orient="auto"><path d="M0 0L10 5L0 10z" fill="#111" /></marker>
      </defs>
      {reds}{star}
    </svg>
  )
}

export function Scrolls({ back, save, upd }: { back: () => void; save?: Save; upd?: Upd }) {
  const [i, setI] = useState(2)
  const [tech, setTech] = useState<TechState>(loadTech)
  const [focus, setFocus] = useState<string | null>(null)
  const p = PAGES[i]
  const go = (n: number) => { setI((i + n + PAGES.length) % PAGES.length); setFocus(null) }
  useEffect(() => {
    const k = (e: KeyboardEvent) => { if (e.code === 'ArrowLeft') go(-1); if (e.code === 'ArrowRight') go(1) }
    addEventListener('keydown', k)
    return () => removeEventListener('keydown', k)
  })

  const apply = (f: (t: TechState) => void) => { const t = structuredClone(tech); f(t); saveTech(t); setTech(t) }
  const kobans = save?.kobans ?? Infinity
  const pay = (cost: number) => { if (save && upd && cost > 0) upd(s => { s.kobans -= cost }) }

  const unlockEl = (id: string, cost: number) => { pay(cost); apply(t => { if (!t.elements.includes(id as never)) t.elements.push(id as never) }) }
  const toggleEl = (id: string) => apply(t => {
    const k = t.selected.indexOf(id as never)
    if (k >= 0) t.selected.splice(k, 1)
    else if (t.selected.length < MAX_SELECTED) t.selected.push(id as never)
  })
  const unlockSkill = (id: string, cost: number) => { pay(cost); apply(t => { if (!t.skills.includes(id)) t.skills.push(id) }) }

  const combos = useMemo(() => {
    const out: string[] = []
    const s = tech.selected
    for (let a = 0; a < s.length; a++) for (let b = a + 1; b < s.length; b++) {
      const d = JUTSUS.find(j => j.elements.includes(s[a]) && j.elements.includes(s[b]))
      if (d) out.push(`${d.kanji}  ${d.romaji} — ${d.fr}`)
    }
    return out
  }, [tech.selected])

  const skills = SKILLS.filter(s => s.page === p.id)
  const el = p.id === 'ninjutsu' && focus ? getElement(focus) : null
  const sk = p.id !== 'ninjutsu' && focus ? SKILLS.find(s => s.id === focus) : null

  const btn = (owned: boolean, cost: number, onUnlock: () => void, onUse?: () => void, useLabel = '', on = false) => {
    if (!owned) return <button disabled={kobans < cost} onClick={onUnlock}>🔓 Débloquer · {cost} 🪙{kobans < cost ? ' (pas assez)' : ''}</button>
    return onUse ? <button className={on ? 'on' : ''} onClick={onUse}>{on ? '✓ ' : ''}{useLabel}</button> : <span className="owned">✓ Débloqué</span>
  }

  return (
    <Frame title="PARCHEMIN" onBack={back}>
      <h2 className="sub-h">Ici tu peux faire tes invocations de jutsu :</h2>
      <div className="cat-list brush wide">
        {PAGES.map((q, k) => <button key={q.name} className={k === i ? 'on' : ''} onClick={() => { setI(k); setFocus(null) }}>{q.name}</button>)}
      </div>

      <Pedestal><></></Pedestal>
      {(
        <div className="wheel">
          {p.id === 'ninjutsu' && <Arrows />}
          <div className="scroll-mini">
            <img src={U('icon_scroll.webp')} alt="" />
            <span className="brush scroll-text">{p.scroll}</span>
          </div>
          {p.id === 'ninjutsu' && ELEMENTS.map(e => {
            const owned = tech.elements.includes(e.id), sel = tech.selected.includes(e.id), [x, y] = POS[e.id]
            return (
              <button key={e.id} className={'w-item' + (owned ? '' : ' locked') + (sel ? ' sel' : '') + (focus === e.id ? ' focus' : '')}
                style={{ left: `${x}%`, top: `${y}%` }} onClick={() => setFocus(e.id)} onMouseEnter={() => setFocus(e.id)} aria-label={e.name}>
                <img src={e.img} alt={e.name} />
                {!owned && <span className="lock">🔒<small>{e.cost}</small></span>}
                {sel && <span className="tick">✓</span>}
              </button>
            )
          })}
          {p.id !== 'ninjutsu' && skills.map((s, k) => {
            const owned = s.free || tech.skills.includes(s.id), [x, y] = POS3[k]
            const eq = s.page === 'taijutsu' && tech.taijutsu === s.id
            return (
              <button key={s.id} className={'w-item skill' + (owned ? '' : ' locked') + (eq ? ' sel' : '') + (s.soon ? ' soon-item' : '') + (focus === s.id ? ' focus' : '')}
                style={{ left: `${x}%`, top: `${y}%` }} onClick={() => setFocus(s.id)} onMouseEnter={() => setFocus(s.id)} aria-label={s.name}>
                <span className="emoji">{s.icon}</span>
                {!owned && !s.soon && <span className="lock">🔒<small>{s.cost}</small></span>}
                {eq && <span className="tick">✓</span>}
              </button>
            )
          })}
        </div>
      )}

      <div className="details scroll-details">
        <h3>Détails du jutsu :</h3>
        {el ? (<>
          <p className="sword-name" style={{ color: el.color }}>{el.name} — {el.basic}</p>
          <p>{el.text}</p>
          <div className="heart">{btn(tech.elements.includes(el.id), el.cost, () => unlockEl(el.id, el.cost),
            () => toggleEl(el.id), tech.selected.includes(el.id) ? 'Choisi (retirer)' : tech.selected.length >= MAX_SELECTED ? `Maximum ${MAX_SELECTED} éléments` : 'Choisir pour le niveau', tech.selected.includes(el.id))}</div>
        </>) : sk ? (<>
          <p className="sword-name">{sk.icon} {sk.name}</p>
          <p>{sk.text}</p>
          {sk.warn && <p className="warn">⚠️ {sk.warn}</p>}
          {!sk.soon && <div className="heart">{btn(!!sk.free || tech.skills.includes(sk.id), sk.cost, () => unlockSkill(sk.id, sk.cost),
            sk.page === 'taijutsu' ? () => apply(t => { t.taijutsu = sk.id }) : undefined, 'Utiliser ce style', tech.taijutsu === sk.id)}</div>}
        </>) : p.id === 'ninjutsu' ? (<>
          <p>Les éléments sont à choisir selon le boss que tu dois battre. Viens dans la boutique aussi souvent que tu en auras besoin.</p>
          <p>Quand tu auras débloqué minimum 2 éléments tu pourras les combiner.</p>
        </>) : p.id === 'genjutsu' ? (<>
          <p>Endors tes ennemis pour éviter le combat : ils restent figés par la seule force de ta pensée.</p>
          <p className="warn">⚠️ Ne fonctionne pas sur tous les BOSS</p>
        </>) : (<>
          <p>Poings, pieds et armes de mêlée. Des compétences à débloquer pour augmenter tes chances face à tes adversaires.</p>
        </>)}
        {p.id === 'ninjutsu' && (
          <div className="chosen">
            <p>Éléments choisis : <b>{tech.selected.length}/{MAX_SELECTED}</b></p>
            {combos.length > 0 ? combos.map(c => <p key={c} className="combo">⚡ {c}</p>)
              : <p className="muted">Choisis 2 éléments ou plus pour les combiner (onglet SPECIAL JUTSU en jeu).</p>}
          </div>
        )}
      </div>

      <div className="ped-nav">
        <ArrowBtn dir="left" onClick={() => go(-1)} />
        <Dots count={PAGES.length} index={i} onPick={k => { setI(k); setFocus(null) }} />
        <ArrowBtn dir="right" onClick={() => go(1)} />
      </div>
    </Frame>
  )
}
