// import { useEffect, useState, type CSSProperties } from "react";
// import { LEVELS } from "../game/levels";
// import {
//   MAX_HP,
//   MAX_SWORD_LEVEL,
//   SWORDS,
//   heartCost,
//   swordCost,
//   swordStats,
// } from "../game/swords";
// import type { Save } from "../game/save";
// import { ArrowBtn, Dots, Frame, Pedestal, U } from "./common";

// // Les images de sabres sont horizontales : on les redresse, la poignée en bas.
// const HILT: Record<string, "left" | "right"> = {
//   bokken: "left",
//   kusanagi: "right",
//   masamune: "left",
//   kagutsuchi: "right",
//   totsuka: "right",
//   amaterasu: "left",
//   muramasa: "right",
// };

// export function SwordUpright({ id }: { id: string }) {
//   const rot = HILT[id] === "left" ? -90 : 90;
//   return (
//     <div className="sword-v">
//       <img
//         src={U(`sword_${id}.webp`)}
//         alt=""
//         style={{ "--rot": `${rot}deg` } as CSSProperties}
//       />
//     </div>
//   );
// }

// type Upd = (fn: (s: Save) => void) => void;

// export function Forge({
//   save,
//   upd,
//   back,
// }: {
//   save: Save;
//   upd: Upd;
//   back: () => void;
// }) {
//   const [i, setI] = useState(
//     Math.max(
//       0,
//       SWORDS.findIndex((s) => s.id === save.equipped),
//     ),
//   );
//   const d = SWORDS[i];

//   // Un sabre est débloqué si son boss n'est pas requis (null),
//   // si le boss a déjà été battu dans save.cleared, ou s'il est déjà dans save.owned.
//   const isUnlocked =
//     d.unlockBoss === null ||
//     save.cleared.includes(d.unlockBoss) ||
//     (save.owned[d.id] || 0) > 0;
//   const lvl = save.owned[d.id] || (isUnlocked ? 1 : 0);

//   const st = swordStats(d, Math.max(1, lvl));
//   const boss = d.unlockBoss
//     ? (LEVELS[d.unlockBoss - 1]?.boss?.name ?? "Inconnu")
//     : "";

//   // Utilisation de la mise à jour fonctionnelle pour éviter les fermetures obsolètes
//   const go = (n: number) =>
//     setI((prev) => (prev + n + SWORDS.length) % SWORDS.length);

//   useEffect(() => {
//     const k = (e: KeyboardEvent) => {
//       if (e.code === "ArrowLeft") go(-1);
//       if (e.code === "ArrowRight") go(1);
//     };
//     window.addEventListener("keydown", k);
//     return () => window.removeEventListener("keydown", k);
//   }, []);

//   // S'assure que si le sabre est débloqué via un boss mais absent de save.owned, on l'ajoute à la sauvegarde
//   useEffect(() => {
//     if (isUnlocked && (!save.owned[d.id] || save.owned[d.id] === 0)) {
//       upd((s) => {
//         s.owned[d.id] = 1;
//       });
//     }
//   }, [d.id, isUnlocked]); // eslint-disable-line react-hooks/exhaustive-deps -- volontaire : ne se relance que si le sabre ou son déblocage change

//   return (
//     <Frame title="FORGE SACRÉE" onBack={back}>
//       <div className="purse">🪙 {save.kobans}</div>
//       <img className="forge-art" src={U("icon_forge.webp")} alt="" />
//       <Pedestal>
//         <SwordUpright id={d.id} />
//       </Pedestal>

//       <div className="details">
//         <h3>Détails de l’arme :</h3>
//         <div
//           className="sword-name"
//           style={{ color: "#" + d.color.toString(16).padStart(6, "0") }}
//         >
//           {d.name}
//         </div>
//         <p>{d.legend}</p>
//         <p>⚡ {d.power}</p>
//         {lvl > 0 ? (
//           <>
//             <p className="muted">
//               Niv. {lvl}/{MAX_SWORD_LEVEL} · Dégâts {st.dmg.toFixed(1)} · Portée{" "}
//               {st.reach.toFixed(1)}
//             </p>
//             <div className="row">
//               <button
//                 disabled={save.equipped === d.id}
//                 onClick={() =>
//                   upd((s) => {
//                     s.equipped = d.id;
//                   })
//                 }
//               >
//                 {save.equipped === d.id ? "Équipé" : "Équiper"}
//               </button>
//               {lvl < MAX_SWORD_LEVEL && (
//                 <button
//                   disabled={save.kobans < swordCost(lvl)}
//                   onClick={() =>
//                     upd((s) => {
//                       s.kobans -= swordCost(lvl);
//                       s.owned[d.id] = lvl + 1;
//                     })
//                   }
//                 >
//                   Améliorer · {swordCost(lvl)} 🪙
//                 </button>
//               )}
//             </div>
//           </>
//         ) : (
//           <p>
//             🔒 Bats le boss : <b>{boss}</b> (niveau {d.unlockBoss})
//           </p>
//         )}
//         <div className="heart">
//           ❤️ Cœur du samouraï : {save.maxHp} PV
//           {save.maxHp < MAX_HP && (
//             <button
//               disabled={save.kobans < heartCost(save.maxHp)}
//               onClick={() =>
//                 upd((s) => {
//                   s.kobans -= heartCost(s.maxHp);
//                   s.maxHp++;
//                 })
//               }
//             >
//               +1 PV · {heartCost(save.maxHp)} 🪙
//             </button>
//           )}
//         </div>
//       </div>

//       <div className="ped-nav">
//         <ArrowBtn dir="left" onClick={() => go(-1)} />
//         <Dots count={SWORDS.length} index={i} onPick={setI} />
//         <ArrowBtn dir="right" onClick={() => go(1)} />
//       </div>
//     </Frame>
//   );
// }

import { useEffect, useState, type CSSProperties } from "react";
import { LEVELS } from "../game/levels";
import {
  MAX_HP,
  MAX_SWORD_LEVEL,
  SWORDS,
  heartCost,
  swordCost,
  swordStats,
} from "../game/swords";
import type { Save } from "../game/save";
import { ArrowBtn, Dots, Frame, Pedestal, U } from "./common";



// Les images de sabres sont horizontales : on les redresse, la poignée en bas.
const HILT: Record<string, "left" | "right"> = {
  bokken: "left",
  kusanagi: "right",
  masamune: "left",
  kagutsuchi: "right",
  totsuka: "right",
  amaterasu: "left",
  muramasa: "right",
};

export function SwordUpright({ id }: { id: string }) {
  const rot = HILT[id] === "left" ? -90 : 90;
  return (
    <div className="sword-v">
      <img
        src={U(`sword_${id}.webp`)}
        alt=""
        style={{ "--rot": `${rot}deg` } as CSSProperties}
      />
    </div>
  );
}

type Upd = (fn: (s: Save) => void) => void;

export function Forge({
  save,
  upd,
  back,
}: {
  save: Save;
  upd: Upd;
  back: () => void;
}) {
  const [i, setI] = useState(
    Math.max(
      0,
      SWORDS.findIndex((s) => s.id === save.equipped),
    ),
  );
  const d = SWORDS[i];

  // Un sabre est débloqué si son boss n'est pas requis (null),
  // si le boss a déjà été battu dans save.cleared, ou s'il est déjà dans save.owned.
  const isUnlocked =
    d.unlockBoss === null ||
    save.cleared.includes(d.unlockBoss) ||
    (save.owned[d.id] || 0) > 0;
  const lvl = save.owned[d.id] || (isUnlocked ? 1 : 0);

  const st = swordStats(d, Math.max(1, lvl));
  const boss = d.unlockBoss
    ? (LEVELS[d.unlockBoss - 1]?.boss?.name ?? "Inconnu")
    : "";

  // Utilisation de la mise à jour fonctionnelle pour éviter les fermetures obsolètes
  const go = (n: number) =>
    setI((prev) => (prev + n + SWORDS.length) % SWORDS.length);

  useEffect(() => {
    const k = (e: KeyboardEvent) => {
      if (e.code === "ArrowLeft") go(-1);
      if (e.code === "ArrowRight") go(1);
    };
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, []);

  // S'assure que si le sabre est débloqué via un boss mais absent de save.owned, on l'ajoute à la sauvegarde
  useEffect(() => {
    if (isUnlocked && (!save.owned[d.id] || save.owned[d.id] === 0)) {
      upd((s) => {
        s.owned[d.id] = 1;
      });
    }
  }, [d.id, isUnlocked]); // eslint-disable-line react-hooks/exhaustive-deps -- volontaire : ne se relance que si le sabre ou son déblocage change

  return (
    <Frame title="FORGE SACRÉE" onBack={back}>
      <div className="purse">🪙 {save.kobans}</div>
      <img className="forge-art" src={U("icon_forge.webp")} alt="" />
      <Pedestal>
        <SwordUpright id={d.id} />
      </Pedestal>

      <div className="details">
        <h3>Détails de l’arme :</h3>
        <div
          className="sword-name"
          style={{ color: "#" + d.color.toString(16).padStart(6, "0") }}
        >
          {d.name}
        </div>
        <p>{d.legend}</p>
        <p>⚡ {d.power}</p>
        {lvl > 0 ? (
          <>
            <p className="muted">
              Niv. {lvl}/{MAX_SWORD_LEVEL} · Dégâts {st.dmg.toFixed(1)} · Portée{" "}
              {st.reach.toFixed(1)}
            </p>
            <div className="row">
              <button
                disabled={save.equipped === d.id}
                onClick={() =>
                  upd((s) => {
                    s.equipped = d.id;
                  })
                }
              >
                {save.equipped === d.id ? "Équipé" : "Équiper"}
              </button>
              {lvl < MAX_SWORD_LEVEL && (
                <button
                  disabled={save.kobans < swordCost(lvl)}
                  onClick={() =>
                    upd((s) => {
                      s.kobans -= swordCost(lvl);
                      s.owned[d.id] = lvl + 1;
                    })
                  }
                >
                  Améliorer · {swordCost(lvl)} 🪙
                </button>
              )}
            </div>
          </>
        ) : (
          <p>
            🔒 Bats le boss : <b>{boss}</b> (niveau {d.unlockBoss})
          </p>
        )}
        <div className="heart">
          ❤️ Cœur du samouraï : {save.maxHp} PV
          {save.maxHp < MAX_HP && (
            <button
              disabled={save.kobans < heartCost(save.maxHp)}
              onClick={() =>
                upd((s) => {
                  s.kobans -= heartCost(s.maxHp);
                  s.maxHp++;
                })
              }
            >
              +1 PV · {heartCost(save.maxHp)} 🪙
            </button>
          )}
        </div>
      </div>

      <div className="ped-nav">
        <ArrowBtn dir="left" onClick={() => go(-1)} />
        <Dots count={SWORDS.length} index={i} onPick={setI} />
        <ArrowBtn dir="right" onClick={() => go(1)} />
      </div>
    </Frame>
  );
}