// import { AFROS, ultraUnlocked, type Save } from '../game/save'
// import { Frame } from './common'

// type Upd = (fn: (s: Save) => void) => void

// export function ExtraScreen({ save, upd, back, play }: { save: Save; upd: Upd; back: () => void; play: () => void }) {
//   const hex = (c: number) => '#' + c.toString(16).padStart(6, '0')
//   return (
//     <Frame title="MODE EXTRA" onBack={back}>
//       <div className="extra-wrap">
//         <p className="muted">
//           60 secondes dans le dojo : écrase les vagues d’ennemis, attrape les cadeaux. Plus ton score est haut, plus le coffre final est
//           généreux (kobans, nouvelle coiffure afro, éclat de forge). Record : {save.extraBest}
//         </p>
//         <div className="row">
//           <button onClick={play}>▶ Lancer {save.ultra && '(ULTRA)'}</button>
//           <button disabled={!ultraUnlocked(save)} className={save.ultra ? 'on' : ''} onClick={() => upd(s => { s.ultra = !s.ultra })}>
//             🔥 Ultra {ultraUnlocked(save) ? (save.ultra ? 'activé : 90 s, ennemis rapides, gains x2' : 'désactivé') : '— termine les 13 niveaux'}
//           </button>
//         </div>
//         <h3>Coiffures afro</h3>
//         <div className="grid">
//           {AFROS.map(a => {
//             const owned = save.gifts.includes(a.id)
//             return (
//               <button key={a.id} className={'card afro' + (save.afro === a.id ? ' equipped' : '')} disabled={!owned} onClick={() => upd(s => { s.afro = a.id })}>
//                 <span className="swatch" style={{ background: hex(a.color) }} />
//                 <b>{a.name}</b>
//                 <small>{owned ? (save.afro === a.id ? 'Équipée' : 'Équiper') : '🔒 À gagner dans les cadeaux'}</small>
//               </button>
//             )
//           })}
//         </div>
//       </div>
//     </Frame>
//   )
// }


import { AFROS, ultraUnlocked, type Save } from "../game/save";
import { Frame } from "./common";

type Upd = (fn: (s: Save) => void) => void;

export function ExtraScreen({
  save,
  upd,
  back,
  play,
}: {
  save: Save;
  upd: Upd;
  back: () => void;
  play: () => void;
}) {
  const hex = (c: number) => "#" + c.toString(16).padStart(6, "0");
  return (
    <Frame title="MODE EXTRA" onBack={back}>
      <div className="extra-wrap">
        <p className="muted">
          60 secondes dans le dojo : écrase les vagues d’ennemis, attrape les
          cadeaux. Plus ton score est haut, plus le coffre final est généreux
          (kobans, nouvelle coiffure afro, éclat de forge). Record :{" "}
          {save.extraBest}
        </p>
        <div className="row">
          <button onClick={play}>▶ Lancer {save.ultra && "(ULTRA)"}</button>
          <button
            disabled={!ultraUnlocked(save)}
            className={save.ultra ? "on" : ""}
            onClick={() =>
              upd((s) => {
                s.ultra = !s.ultra;
              })
            }
          >
            🔥 Ultra{" "}
            {ultraUnlocked(save)
              ? save.ultra
                ? "activé : 90 s, ennemis rapides, gains x2"
                : "désactivé"
              : "— termine les 13 niveaux"}
          </button>
        </div>
        <h3>Coiffures afro</h3>
        <div className="grid">
          {AFROS.map((a) => {
            const owned = save.gifts.includes(a.id);
            return (
              <button
                key={a.id}
                className={
                  "card afro" + (save.afro === a.id ? " equipped" : "")
                }
                disabled={!owned}
                onClick={() =>
                  upd((s) => {
                    s.afro = a.id;
                  })
                }
              >
                <span className="swatch" style={{ background: hex(a.color) }} />
                <b>{a.name}</b>
                <small>
                  {owned
                    ? save.afro === a.id
                      ? "Équipée"
                      : "Équiper"
                    : "🔒 À gagner dans les cadeaux"}
                </small>
              </button>
            );
          })}
        </div>
      </div>
    </Frame>
  );
}
