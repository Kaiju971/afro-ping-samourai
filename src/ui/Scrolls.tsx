// import { useEffect, useState } from 'react'
// import { ArrowBtn, Dots, Frame, Pedestal, U } from './common'

// const PAGES = [
//   { name: 'Jutsu d\u2019illusion', scroll: 'JUTSU D\u2019ILLUSION',
//     text: ['Endors tes ennemis pour éviter le combat.'], warn: 'Ne fonctionne pas sur tous les BOSS' },
//   { name: 'Jutsu de combat corps à corps', scroll: 'JUTSU DE COMBAT',
//     text: ['Augmente tes chances drastiquement vis à vis de tes adversaires.'] },
//   { name: 'Jutsu des éléments', scroll: 'JUTSU DES ÉLÉMENTS',
//     text: ['Les éléments sont à choisir selon le boss que tu dois battre. Viens dans la boutique aussi souvent que tu en auras besoin.',
//       'Quand tu auras débloqué minimum 2 éléments tu pourras les combiner.'] },
// ]
// const ELEMENTS = [
//   { n: 'FEU', c: '#ff6a00', t: '#fff', x: 4, y: 8 }, { n: 'EAU', c: '#1e88e5', t: '#fff', x: 36, y: 0 }, { n: 'VENT', c: '#dcebf7', t: '#123', x: 70, y: 10 },
//   { n: 'TERRE', c: '#8d5b3f', t: '#fff', x: 20, y: 52 }, { n: 'FOUDRE', c: '#ffe500', t: '#111', x: 54, y: 52 },
// ]

// export function Scrolls({ back }: { back: () => void }) {
//   const [i, setI] = useState(0)
//   const p = PAGES[i]
//   const go = (n: number) => setI((i + n + PAGES.length) % PAGES.length)
//   useEffect(() => {
//     const k = (e: KeyboardEvent) => { if (e.code === 'ArrowLeft') go(-1); if (e.code === 'ArrowRight') go(1) }
//     addEventListener('keydown', k)
//     return () => removeEventListener('keydown', k)
//   })

//   return (
//     <Frame title="PARCHEMIN" onBack={back}>
//       <h2 className="sub-h">Ici tu peux faire tes invocations de jutsu :</h2>
//       <div className="cat-list brush wide">
//         {PAGES.map((q, k) => <button key={q.name} className={k === i ? 'on' : ''} onClick={() => setI(k)}>{q.name}</button>)}
//       </div>

//       <Pedestal>
//         <div className={'scroll-wrap' + (i === 2 ? ' raised' : '')}>
//           <img src={U('icon_scroll.webp')} alt="" />
//           <span className="brush scroll-text">{p.scroll}</span>
//         </div>
//         {i === 2 && (
//           <div className="elements">
//             {ELEMENTS.map(e => (
//               <span key={e.n} style={{ left: `${e.x}%`, top: `${e.y}%`, background: e.c, color: e.t }}>{e.n}</span>
//             ))}
//             <em style={{ left: '27%', top: '6%' }}>⇄</em><em style={{ left: '60%', top: '6%' }}>⇄</em>
//             <em style={{ left: '40%', top: '56%' }}>⇄</em><em style={{ left: '10%', top: '32%' }}>⇅</em><em style={{ left: '82%', top: '32%' }}>⇅</em>
//           </div>
//         )}
//         <div className="soon">BIENTÔT DISPONIBLE</div>
//       </Pedestal>

//       <div className="details">
//         <h3>Détails du jutsu :</h3>
//         {p.text.map(t => <p key={t}>{t}</p>)}
//         {p.warn && <p className="warn">⚠️ {p.warn}</p>}
//       </div>
//       <div className="ped-nav">
//         <ArrowBtn dir="left" onClick={() => go(-1)} />
//         <Dots count={PAGES.length} index={i} onPick={setI} />
//         <ArrowBtn dir="right" onClick={() => go(1)} />
//       </div>
//     </Frame>
//   )
// }


import { useEffect, useState } from "react";
import { ArrowBtn, Dots, Frame, Pedestal, U } from "./common";

const PAGES = [
  {
    name: "Jutsu d\u2019illusion",
    scroll: "JUTSU D\u2019ILLUSION",
    text: ["Endors tes ennemis pour éviter le combat."],
    warn: "Ne fonctionne pas sur tous les BOSS",
  },
  {
    name: "Jutsu de combat corps à corps",
    scroll: "JUTSU DE COMBAT",
    text: ["Augmente tes chances drastiquement vis à vis de tes adversaires."],
  },
  {
    name: "Jutsu des éléments",
    scroll: "JUTSU DES ÉLÉMENTS",
    text: [
      "Les éléments sont à choisir selon le boss que tu dois battre. Viens dans la boutique aussi souvent que tu en auras besoin.",
      "Quand tu auras débloqué minimum 2 éléments tu pourras les combiner.",
    ],
  },
];
const ELEMENTS = [
  { n: "FEU", c: "#ff6a00", t: "#fff", x: 4, y: 8 },
  { n: "EAU", c: "#1e88e5", t: "#fff", x: 36, y: 0 },
  { n: "VENT", c: "#dcebf7", t: "#123", x: 70, y: 10 },
  { n: "TERRE", c: "#8d5b3f", t: "#fff", x: 20, y: 52 },
  { n: "FOUDRE", c: "#ffe500", t: "#111", x: 54, y: 52 },
];

export function Scrolls({ back }: { back: () => void }) {
  const [i, setI] = useState(0);
  const p = PAGES[i];
  const go = (n: number) => setI((i + n + PAGES.length) % PAGES.length);
  useEffect(() => {
    const k = (e: KeyboardEvent) => {
      if (e.code === "ArrowLeft") go(-1);
      if (e.code === "ArrowRight") go(1);
    };
    addEventListener("keydown", k);
    return () => removeEventListener("keydown", k);
  });

  return (
    <Frame title="PARCHEMIN" onBack={back}>
      <h2 className="sub-h">Ici tu peux faire tes invocations de jutsu :</h2>
      <div className="cat-list brush wide">
        {PAGES.map((q, k) => (
          <button
            key={q.name}
            className={k === i ? "on" : ""}
            onClick={() => setI(k)}
          >
            {q.name}
          </button>
        ))}
      </div>

      <Pedestal>
        <div className={"scroll-wrap" + (i === 2 ? " raised" : "")}>
          <img src={U("icon_scroll.webp")} alt="" />
          <span className="brush scroll-text">{p.scroll}</span>
        </div>
        {i === 2 && (
          <div className="elements">
            {ELEMENTS.map((e) => (
              <span
                key={e.n}
                style={{
                  left: `${e.x}%`,
                  top: `${e.y}%`,
                  background: e.c,
                  color: e.t,
                }}
              >
                {e.n}
              </span>
            ))}
            <em style={{ left: "27%", top: "6%" }}>⇄</em>
            <em style={{ left: "60%", top: "6%" }}>⇄</em>
            <em style={{ left: "40%", top: "56%" }}>⇄</em>
            <em style={{ left: "10%", top: "32%" }}>⇅</em>
            <em style={{ left: "82%", top: "32%" }}>⇅</em>
          </div>
        )}
        <div className="soon">BIENTÔT DISPONIBLE</div>
      </Pedestal>

      <div className="details">
        <h3>Détails du jutsu :</h3>
        {p.text.map((t) => (
          <p key={t}>{t}</p>
        ))}
        {p.warn && <p className="warn">⚠️ {p.warn}</p>}
      </div>
      <div className="ped-nav">
        <ArrowBtn dir="left" onClick={() => go(-1)} />
        <Dots count={PAGES.length} index={i} onPick={setI} />
        <ArrowBtn dir="right" onClick={() => go(1)} />
      </div>
    </Frame>
  );
}
