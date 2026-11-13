// import { useEffect, useState } from "react";
// import { SWORDS, swordStats } from "../game/swords";
// import { ARMORS, JUTSUS, KUNAIS, type GearItem } from "../game/gearData";
// import type { Save } from "../game/save";
// import { ArrowBtn, Dots, Frame, Pedestal, U } from "./common";
// import { SwordUpright } from "./Forge";

// // Clés d'équipement valides du Save (typées, plus de any)
// type EquippedKey =
//   | "equipped"
//   | "equippedArmor"
//   | "equippedJutsu"
//   | "equippedKunai";

// const CATS: {
//   id: string;
//   label: string;
//   items: typeof SWORDS | typeof ARMORS | typeof JUTSUS | typeof KUNAIS;
//   equippedKey: EquippedKey;
// }[] = [
//   { id: "katana", label: "Katana", items: SWORDS, equippedKey: "equipped" },
//   {
//     id: "armure",
//     label: "Armure",
//     items: ARMORS,
//     equippedKey: "equippedArmor",
//   },
//   { id: "jutsu", label: "Jutsu", items: JUTSUS, equippedKey: "equippedJutsu" },
//   { id: "kunai", label: "Kunaï", items: KUNAIS, equippedKey: "equippedKunai" },
// ];

// type Upd = (fn: (s: Save) => void) => void;

// export function Equipment({
//   save,
//   upd,
//   back,
// }: {
//   save: Save;
//   upd: Upd;
//   back: () => void;
// }) {
//   const [cat, setCat] = useState(0);
//   const [indices, setIndices] = useState<Record<number, number>>({
//     0: 0,
//     1: 0,
//     2: 0,
//     3: 0,
//   });

//   const currentCat = CATS[cat];

//   // Éléments débloqués (sans boss requis, boss battu, ou déjà possédé)
//   const items = currentCat.items.filter(
//     (it) =>
//       it.unlockBoss === null ||
//       save.cleared.includes(it.unlockBoss) ||
//       (save.owned[it.id] || 0) > 0,
//   );

//   const i = indices[cat] ?? 0;
//   const activeIndex = Math.min(i, Math.max(0, items.length - 1));
//   const item = items[activeIndex] ?? items[0];

//   // ✅ Typé : plus besoin de cast Record<string, any>
//   const currentEquippedId: string = save[currentCat.equippedKey];
//   const isEquipped = item ? currentEquippedId === item.id : false;

//   const go = (n: number) => {
//     if (items.length === 0) return;
//     setIndices((prev) => {
//       const cur = prev[cat] ?? 0;
//       return { ...prev, [cat]: (cur + n + items.length) % items.length };
//     });
//   };

//   const equip = () => {
//     if (!isEquipped && item) {
//       upd((s) => {
//         s[currentCat.equippedKey] = item.id;
//       });
//     }
//   };

//   // Clavier : ← → parcourir, ↑ ↓ catégorie, Entrée équiper
//   useEffect(() => {
//     const goK = (n: number) => {
//       setIndices((prev) => {
//         if (items.length === 0) return prev;
//         const cur = prev[cat] ?? 0;
//         return { ...prev, [cat]: (cur + n + items.length) % items.length };
//       });
//     };
//     const equipK = () => {
//       if (!isEquipped && item)
//         upd((s) => {
//           s[currentCat.equippedKey] = item.id;
//         });
//     };
//     const k = (e: KeyboardEvent) => {
//       if (e.code === "ArrowUp")
//         setCat((c) => (c + CATS.length - 1) % CATS.length);
//       if (e.code === "ArrowDown") setCat((c) => (c + 1) % CATS.length);
//       if (e.code === "ArrowLeft") goK(-1);
//       if (e.code === "ArrowRight") goK(1);
//       if (e.code === "Enter") equipK();
//     };
//     addEventListener("keydown", k);
//     return () => removeEventListener("keydown", k);
//   }, [cat, items.length, isEquipped, item, currentCat.equippedKey, upd]);

//   const isKatana = cat === 0;
//   const lvl = isKatana ? save.owned[item?.id ?? ""] || 1 : 1;
//   const st = isKatana && item ? swordStats(item as never, lvl) : null; // item est un SwordDef ici (cat katana)
//   const lockedCount = currentCat.items.length - items.length;

//   return (
//     <Frame title="EQUIPEMENTS" onBack={back}>
//       <h2 className="sub-h left">Améliore ton arsenal</h2>
//       <div className="cat-list brush">
//         {CATS.map((c, k) => (
//           <button
//             key={c.id}
//             className={k === cat ? "on" : ""}
//             onClick={() => setCat(k)}
//           >
//             {c.label}
//           </button>
//         ))}
//       </div>

//       {item ? (
//         <>
//           <Pedestal>
//             {isKatana ? (
//               <SwordUpright id={item.id} />
//             ) : (
//               // ✅ Cast local : seule une GearItem (armure/jutsu/kunaï) a une image
//               <img
//                 className="item-img tall"
//                 src={U((item as GearItem).image)}
//                 alt={item.name}
//               />
//             )}
//           </Pedestal>

//           <button
//             className="sword-hit"
//             onClick={equip}
//             aria-label={`Équiper ${item.name}`}
//             title={isEquipped ? "Déjà équipé" : "Clique pour équiper"}
//           />
//           {isEquipped && <div className="eq-badge">✔ ÉQUIPÉ</div>}

//           <div className="side-arrow left">
//             <ArrowBtn
//               dir="left"
//               onClick={() => go(-1)}
//               disabled={items.length < 2}
//             />
//           </div>
//           <div className="side-arrow right">
//             <ArrowBtn
//               dir="right"
//               onClick={() => go(1)}
//               disabled={items.length < 2}
//             />
//           </div>

//           <div className="details eq-details">
//             <h3>Détails de l'équipement :</h3>
//             <div
//               className="sword-name"
//               style={{
//                 color:
//                   isKatana && "color" in item
//                     ? "#" + (item.color as number).toString(16).padStart(6, "0")
//                     : "#ff8a3d",
//               }}
//             >
//               {item.name}
//             </div>
//             <p>{item.legend}</p>
//             <p>⚡ {item.power}</p>

//             {isKatana && st && (
//               <p className="muted">
//                 Niv. {lvl} · Dégâts {st.dmg.toFixed(1)} · Portée{" "}
//                 {st.reach.toFixed(1)}
//               </p>
//             )}

//             <button
//               className={"big-btn" + (isEquipped ? " done" : "")}
//               disabled={isEquipped}
//               onClick={equip}
//             >
//               {isEquipped ? "✔ ÉQUIPÉ" : "ÉQUIPER"}
//             </button>

//             <p className="muted small">
//               {items.length > 1
//                 ? "← → changer d'élément · Entrée pour équiper"
//                 : "Un seul élément pour l'instant."}
//               {lockedCount > 0 && ` · ${lockedCount} à débloquer`}
//             </p>
//           </div>

//           <div className="ped-nav">
//             <Dots
//               count={items.length}
//               index={activeIndex}
//               onPick={(idx) => setIndices((prev) => ({ ...prev, [cat]: idx }))}
//             />
//           </div>
//         </>
//       ) : (
//         <div className="details eq-details">
//           <h3>Rien d'équipable ici…</h3>
//           <p className="muted">
//             Vaincs des boss pour débloquer des {currentCat.label.toLowerCase()}.
//           </p>
//         </div>
//       )}
//     </Frame>
//   );
// }

import { useEffect, useState } from "react";
import { SWORDS, swordStats } from "../game/swords";
import { ARMORS, JUTSUS, KUNAIS, type GearItem } from "../game/gearData";
import type { Save } from "../game/save";
import { ArrowBtn, Dots, Frame, Pedestal, U } from "./common";
import { SwordUpright } from "./Forge";

// Clés d'équipement valides du Save (typées, plus de any)
type EquippedKey =
  | "equipped"
  | "equippedArmor"
  | "equippedJutsu"
  | "equippedKunai";

const CATS: {
  id: string;
  label: string;
  items: typeof SWORDS | typeof ARMORS | typeof JUTSUS | typeof KUNAIS;
  equippedKey: EquippedKey;
}[] = [
  { id: "katana", label: "Katana", items: SWORDS, equippedKey: "equipped" },
  {
    id: "armure",
    label: "Armure",
    items: ARMORS,
    equippedKey: "equippedArmor",
  },
  { id: "jutsu", label: "Jutsu", items: JUTSUS, equippedKey: "equippedJutsu" },
  { id: "kunai", label: "Kunaï", items: KUNAIS, equippedKey: "equippedKunai" },
];

type Upd = (fn: (s: Save) => void) => void;

export function Equipment({
  save,
  upd,
  back,
}: {
  save: Save;
  upd: Upd;
  back: () => void;
}) {
  const [cat, setCat] = useState(0);
  const [indices, setIndices] = useState<Record<number, number>>({
    0: 0,
    1: 0,
    2: 0,
    3: 0,
  });

  const currentCat = CATS[cat];

  // Éléments débloqués (sans boss requis, boss battu, ou déjà possédé)
  const items = currentCat.items.filter(
    (it) =>
      it.unlockBoss === null ||
      save.cleared.includes(it.unlockBoss) ||
      (save.owned[it.id] || 0) > 0,
  );

  const i = indices[cat] ?? 0;
  const activeIndex = Math.min(i, Math.max(0, items.length - 1));
  const item = items[activeIndex] ?? items[0];

  // ✅ Typé : plus besoin de cast Record<string, any>
  const currentEquippedId: string = save[currentCat.equippedKey];
  const isEquipped = item ? currentEquippedId === item.id : false;

  const go = (n: number) => {
    if (items.length === 0) return;
    setIndices((prev) => {
      const cur = prev[cat] ?? 0;
      return { ...prev, [cat]: (cur + n + items.length) % items.length };
    });
  };

  const equip = () => {
    if (!isEquipped && item) {
      upd((s) => {
        s[currentCat.equippedKey] = item.id;
      });
    }
  };

  // Clavier : ← → parcourir, ↑ ↓ catégorie, Entrée équiper
  useEffect(() => {
    const goK = (n: number) => {
      setIndices((prev) => {
        if (items.length === 0) return prev;
        const cur = prev[cat] ?? 0;
        return { ...prev, [cat]: (cur + n + items.length) % items.length };
      });
    };
    const equipK = () => {
      if (!isEquipped && item)
        upd((s) => {
          s[currentCat.equippedKey] = item.id;
        });
    };
    const k = (e: KeyboardEvent) => {
      if (e.code === "ArrowUp")
        setCat((c) => (c + CATS.length - 1) % CATS.length);
      if (e.code === "ArrowDown") setCat((c) => (c + 1) % CATS.length);
      if (e.code === "ArrowLeft") goK(-1);
      if (e.code === "ArrowRight") goK(1);
      if (e.code === "Enter") equipK();
    };
    addEventListener("keydown", k);
    return () => removeEventListener("keydown", k);
  }, [cat, items.length, isEquipped, item, currentCat.equippedKey, upd]);

  const isKatana = cat === 0;
  const lvl = isKatana ? save.owned[item?.id ?? ""] || 1 : 1;
  const st = isKatana && item ? swordStats(item as never, lvl) : null; // item est un SwordDef ici (cat katana)
  const lockedCount = currentCat.items.length - items.length;

  return (
    <Frame title="EQUIPEMENTS" onBack={back}>
      <h2 className="sub-h left">Améliore ton arsenal</h2>
      <div className="cat-list brush">
        {CATS.map((c, k) => (
          <button
            key={c.id}
            className={k === cat ? "on" : ""}
            onClick={() => setCat(k)}
          >
            {c.label}
          </button>
        ))}
      </div>

      {item ? (
        <>
          <Pedestal>
            {isKatana ? (
              <SwordUpright id={item.id} />
            ) : (
              // ✅ Cast local : seule une GearItem (armure/jutsu/kunaï) a une image
              <img
                className="item-img tall"
                src={U((item as GearItem).image)}
                alt={item.name}
              />
            )}
          </Pedestal>

          <button
            className="sword-hit"
            onClick={equip}
            aria-label={`Équiper ${item.name}`}
            title={isEquipped ? "Déjà équipé" : "Clique pour équiper"}
          />
          {isEquipped && <div className="eq-badge">✔ ÉQUIPÉ</div>}

          <div className="side-arrow left">
            <ArrowBtn
              dir="left"
              onClick={() => go(-1)}
              disabled={items.length < 2}
            />
          </div>
          <div className="side-arrow right">
            <ArrowBtn
              dir="right"
              onClick={() => go(1)}
              disabled={items.length < 2}
            />
          </div>

          <div className="details eq-details">
            <h3>Détails de l'équipement :</h3>
            <div
              className="sword-name"
              style={{
                color:
                  isKatana && "color" in item
                    ? "#" + (item.color as number).toString(16).padStart(6, "0")
                    : "#ff8a3d",
              }}
            >
              {item.name}
            </div>
            <p>{item.legend}</p>
            <p>⚡ {item.power}</p>

            {isKatana && st && (
              <p className="muted">
                Niv. {lvl} · Dégâts {st.dmg.toFixed(1)} · Portée{" "}
                {st.reach.toFixed(1)}
              </p>
            )}

            <button
              className={"big-btn" + (isEquipped ? " done" : "")}
              disabled={isEquipped}
              onClick={equip}
            >
              {isEquipped ? "✔ ÉQUIPÉ" : "ÉQUIPER"}
            </button>

            <p className="muted small">
              {items.length > 1
                ? "← → changer d'élément · Entrée pour équiper"
                : "Un seul élément pour l'instant."}
              {lockedCount > 0 && ` · ${lockedCount} à débloquer`}
            </p>
          </div>

          <div className="ped-nav">
            <Dots
              count={items.length}
              index={activeIndex}
              onPick={(idx) => setIndices((prev) => ({ ...prev, [cat]: idx }))}
            />
          </div>
        </>
      ) : (
        <div className="details eq-details">
          <h3>Rien d'équipable ici…</h3>
          <p className="muted">
            Vaincs des boss pour débloquer des {currentCat.label.toLowerCase()}.
          </p>
        </div>
      )}
    </Frame>
  );
}