// import { useEffect, useState } from 'react'
// import { LEVELS } from '../game/levels'
// import type { Save } from '../game/save'
// import { ArrowBtn, CARD, Dots, Frame } from './common'

// export function Adventure({ save, back, play }: { save: Save; back: () => void; play: (id: number) => void }) {
//   const next = LEVELS.findIndex(l => !save.cleared.includes(l.id))
//   const [i, setI] = useState(next < 0 ? LEVELS.length - 1 : next) // on arrive sur le niveau en cours
//   const l = LEVELS[i]
//   const open = l.id === 1 || save.cleared.includes(l.id - 1)
//   const done = save.cleared.includes(l.id)

//   useEffect(() => {
//     const k = (e: KeyboardEvent) => {
//       if (e.code === 'ArrowRight') setI(v => Math.min(LEVELS.length - 1, v + 1))
//       if (e.code === 'ArrowLeft') setI(v => Math.max(0, v - 1))
//       if ((e.code === 'Enter' || e.code === 'Space') && open) play(l.id)
//     }
//     addEventListener('keydown', k)
//     return () => removeEventListener('keydown', k)
//   }, [open, l.id, play])

//   return (
//     <Frame title="AVENTURE" onBack={back}>
//       <h2 className="sub-h">Choisis ton niveau</h2>
//       <div className="carousel">
//         <ArrowBtn dir="left" onClick={() => setI(i - 1)} disabled={i === 0} />
//         <button className={'big-card' + (open ? '' : ' locked')} disabled={!open} onClick={() => play(l.id)}
//           title={`${l.subtitle}\nBoss : ${l.boss!.name} — ${l.boss!.power}`}>
//           <img src={CARD(l.id)} alt={`Niveau ${l.id} — ${l.name}`} />
//           {done && <span className="badge">✅ Vaincu</span>}
//           {!open && <span className="lock">🔒<small>Bats le boss du niveau {l.id - 1}</small></span>}
//         </button>
//         <ArrowBtn dir="right" onClick={() => setI(i + 1)} disabled={i === LEVELS.length - 1} />
//       </div>
//       <Dots count={LEVELS.length} index={i} onPick={setI} />
//     </Frame>
//   )
// }


import { useEffect, useState } from "react";
import { LEVELS } from "../game/levels";
import type { Save } from "../game/save";
import { ArrowBtn, CARD, Dots, Frame } from "./common";

export function Adventure({
  save,
  back,
  play,
}: {
  save: Save;
  back: () => void;
  play: (id: number) => void;
}) {
  const next = LEVELS.findIndex((l) => !save.cleared.includes(l.id));
  const [i, setI] = useState(next < 0 ? LEVELS.length - 1 : next); // on arrive sur le niveau en cours
  const l = LEVELS[i];
  const open = l.id === 1 || save.cleared.includes(l.id - 1);
  const done = save.cleared.includes(l.id);

  useEffect(() => {
    const k = (e: KeyboardEvent) => {
      if (e.code === "ArrowRight")
        setI((v) => Math.min(LEVELS.length - 1, v + 1));
      if (e.code === "ArrowLeft") setI((v) => Math.max(0, v - 1));
      if ((e.code === "Enter" || e.code === "Space") && open) play(l.id);
    };
    addEventListener("keydown", k);
    return () => removeEventListener("keydown", k);
  }, [open, l.id, play]);

  return (
    <Frame title="AVENTURE" onBack={back}>
      <h2 className="sub-h">Choisis ton niveau</h2>
      <div className="carousel">
        <ArrowBtn dir="left" onClick={() => setI(i - 1)} disabled={i === 0} />
        <button
          className={"big-card" + (open ? "" : " locked")}
          disabled={!open}
          onClick={() => play(l.id)}
          title={`${l.subtitle}\nBoss : ${l.boss!.name} — ${l.boss!.power}`}
        >
          <img src={CARD(l.id)} alt={`Niveau ${l.id} — ${l.name}`} />
          {done && <span className="badge">✅ Vaincu</span>}
          {!open && (
            <span className="lock">
              🔒<small>Bats le boss du niveau {l.id - 1}</small>
            </span>
          )}
        </button>
        <ArrowBtn
          dir="right"
          onClick={() => setI(i + 1)}
          disabled={i === LEVELS.length - 1}
        />
      </div>
      <Dots count={LEVELS.length} index={i} onPick={setI} />
    </Frame>
  );
}
