// import type { Save } from '../game/save'
// import { CHARACTERS, getCharacter, type CharacterId } from '../game/characters'
// import { U } from './common'

// export type Screen = 'main' | 'levels' | 'forge' | 'equip' | 'scrolls' | 'settings' | 'extra'

// const ITEMS: { id: Screen; label: string; icon?: string; emoji?: string }[] = [
//   { id: 'levels', label: 'AVENTURE', icon: 'icon_swords.webp' },
//   { id: 'forge', label: 'FORGE', icon: 'icon_forge.webp' },
//   { id: 'scrolls', label: 'PARCHEMIN', icon: 'icon_scroll.webp' },
//   { id: 'equip', label: 'ÉQUIPEMENTS', icon: 'armor.webp' },
//   { id: 'extra', label: 'EXTRA', emoji: '🎁' },
// ]

// function Gears() {
//   const gear = (cx: number, cy: number, r: number, dash: string) => (
//     <g transform={`translate(${cx} ${cy})`}>
//       <circle r={r} fill="none" stroke="#e5201c" strokeWidth={r * 0.5} strokeDasharray={dash} />
//       <circle r={r * 0.8} fill="#e5201c" />
//       <circle r={r * 0.35} fill="#1a0a0a" />
//     </g>
//   )
//   return <svg viewBox="0 0 100 100">{gear(36, 40, 22, '8 8.2')}{gear(70, 72, 15, '6 5.6')}</svg>
// }

// export function Home({ save, go, dim, onCharacter }: { save: Save; go: (s: Screen) => void; dim: boolean; onCharacter: (id: CharacterId) => void }) {
//   const cur = getCharacter(save.character)
//   return (
//     <div className={'home-ui' + (dim ? ' dim' : '')}>
//       {/* Barre du haut : paramètres, logo, CHOIX DU PERSONNAGE, kobans */}
//       <header className="topbar">
//         <button className="gear" onClick={() => go('settings')} aria-label="Paramètres"><Gears /></button>
//         <div className="brand">AFRO PING SAMOURAÏ</div>
//         <nav className="chars" aria-label="Choix du personnage">
//           {CHARACTERS.map(c => (
//             <button key={c.id} className={'char-tab' + (c.id === cur.id ? ' on' : '')} onClick={() => onCharacter(c.id)} aria-pressed={c.id === cur.id}>
//               <span className="portrait"><img src={c.art} alt="" /></span>
//               <span className="cname">{c.name.toUpperCase()}</span>
//               <small>{c.title}</small>
//             </button>
//           ))}
//         </nav>
//         <div className="wallet">🪙 {save.kobans}<small>{save.cleared.length}/13 boss vaincus</small></div>
//       </header>

//       {/* Menu principal à gauche */}
//       <nav className="side-bar">
//         {ITEMS.map(it => (
//           <button key={it.id} className="side-btn" onClick={() => go(it.id)}>
//             {it.icon ? <img src={U(it.icon)} alt={it.label} /> : <span className="emoji-icon">{it.emoji}</span>}
//             <span className="hover-label">{it.label}</span>
//           </button>
//         ))}
//       </nav>

//       {/* Carte du personnage choisi + gros bouton JOUER */}
//       <section className="char-card" key={cur.id}>
//         <small>PERSONNAGE</small>
//         <h2>{cur.name}</h2>
//         <h3>{cur.title}</h3>
//         <p>{cur.story}</p>
//       </section>
//       <button className="play-btn" onClick={() => go('levels')}>▶ JOUER</button>
//     </div>
//   )
// }


import type { Save } from "../game/save";
import { CHARACTERS, getCharacter, type CharacterId } from "../game/characters";
import { U } from "./common";

export type Screen =
  | "main"
  | "levels"
  | "forge"
  | "equip"
  | "scrolls"
  | "settings"
  | "dojo"
  | "archives";

const ITEMS: { id: Screen; label: string; icon?: string; emoji?: string }[] = [
  { id: "levels", label: "AVENTURE", icon: "icon_swords.webp" },
  { id: "forge", label: "FORGE", icon: "icon_forge.webp" },
  { id: "scrolls", label: "PARCHEMIN", icon: "icon_scroll.webp" },
  { id: "equip", label: "ÉQUIPEMENTS", icon: "armor.webp" },
  { id: "dojo", label: "DOJO", icon: "icon_dojo.webp" },
  { id: "archives", label: "ARCHIVES", icon: "icon_archives.webp" },
];

function Gears() {
  const gear = (cx: number, cy: number, r: number, dash: string) => (
    <g transform={`translate(${cx} ${cy})`}>
      <circle
        r={r}
        fill="none"
        stroke="#e5201c"
        strokeWidth={r * 0.5}
        strokeDasharray={dash}
      />
      <circle r={r * 0.8} fill="#e5201c" />
      <circle r={r * 0.35} fill="#1a0a0a" />
    </g>
  );
  return (
    <svg viewBox="0 0 100 100">
      {gear(36, 40, 22, "8 8.2")}
      {gear(70, 72, 15, "6 5.6")}
    </svg>
  );
}

export function Home({
  save,
  go,
  dim,
  onCharacter,
}: {
  save: Save;
  go: (s: Screen) => void;
  dim: boolean;
  onCharacter: (id: CharacterId) => void;
}) {
  const cur = getCharacter(save.character);
  return (
    <div className={"home-ui" + (dim ? " dim" : "")}>
      {/* Barre du haut : paramètres, logo, CHOIX DU PERSONNAGE, kobans */}
      <header className="topbar">
        <button
          className="gear"
          onClick={() => go("settings")}
          aria-label="Paramètres"
        >
          <Gears />
        </button>
        <div className="brand">AFRO PING SAMOURAÏ</div>
        <nav className="chars" aria-label="Choix du personnage">
          {CHARACTERS.map((c) => (
            <button
              key={c.id}
              className={"char-tab" + (c.id === cur.id ? " on" : "")}
              onClick={() => onCharacter(c.id)}
              aria-pressed={c.id === cur.id}
            >
              <span className="portrait">
                <img src={c.art} alt="" />
              </span>
              <span className="cname">{c.name.toUpperCase()}</span>
              <small>{c.title}</small>
            </button>
          ))}
        </nav>
        <div className="wallet">
          🪙 {save.kobans}
          <small>{save.cleared.length}/13 boss vaincus</small>
        </div>
      </header>

      {/* Menu principal à gauche */}
      <nav className="side-bar">
        {ITEMS.map((it) => (
          <button key={it.id} className="side-btn" onClick={() => go(it.id)}>
            {it.icon ? (
              <img src={U(it.icon)} alt={it.label} />
            ) : (
              <span className="emoji-icon">{it.emoji}</span>
            )}
            <span className="hover-label">{it.label}</span>
          </button>
        ))}
      </nav>

      {/* Carte du personnage choisi + gros bouton JOUER */}
      <section className="char-card" key={cur.id}>
        <small>PERSONNAGE</small>
        <h2>{cur.name}</h2>
        <h3>{cur.title}</h3>
        <p>{cur.story}</p>
      </section>
      <button className="play-btn" onClick={() => go("levels")}>
        ▶ JOUER
      </button>
    </div>
  );
}
