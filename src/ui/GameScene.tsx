// import { useEffect, useRef, useState } from "react";
// import { Game, type EndResult, type HudState } from "../game/Game";
// import type { Save } from "../game/save";
// import { SWORDS } from "../game/swords";
// import { getSettings, keyLabel } from "../game/settings";
// import { AFROS } from "../game/save";

// // Aide des touches : affiche les touches réellement configurées dans les paramètres
// function helpRows() {
//   const k = getSettings().keys,
//     L = keyLabel;
//   return [
//     { states: ["run"], keys: `${L(k.left)} ${L(k.right)}`, label: "courir" },
//     { states: ["jump", "doubleJump"], keys: L(k.jump), label: "saut (×2)" },
//     { states: ["attack"], keys: L(k.attack), label: "sabre (combo ×3)" },
//     { states: [], keys: L(k.kunai), label: "lancer un kunaï" },
//     {
//       states: [],
//       keys: L(k.special),
//       label: "attaque spéciale (toutes les 6 s)",
//     },
//     { states: ["dash"], keys: L(k.dash), label: "dash (invincible)" },
//     { states: ["parry"], keys: L(k.parry), label: "parade : renvoie les tirs" },
//     { states: ["crouch"], keys: L(k.down), label: "accroupi" },
//   ];
// }
// const EMPTY: HudState = {
//   state: "idle",
//   hp: 5,
//   maxHp: 5,
//   kobans: 0,
//   hits: 0,
//   title: "",
//   bossName: "",
//   bossHp: 0,
//   bossMax: 0,
//   timer: 0,
//   score: 0,
//   msg: "",
//   lives: 3,
//   over: "",
//   special: 0,
// };

// interface Props {
//   mode: "level" | "extra";
//   levelId: number;
//   save: Save;
//   onEnd: (r: EndResult) => void;
//   onExit: () => void;
//   onNext: () => void;
// }

// export default function GameScene({
//   mode,
//   levelId,
//   save,
//   onEnd,
//   onExit,
//   onNext,
// }: Props) {
//   const mount = useRef<HTMLDivElement>(null);
//   const saveRef = useRef(save);
//   const endRef = useRef(onEnd);
//   useEffect(() => {
//     endRef.current = onEnd; // toujours la dernière version du rappel
//   });
//   const [hud, setHud] = useState<HudState>(EMPTY);
//   const [loading, setLoading] = useState(true);
//   const [error, setError] = useState("");
//   const [result, setResult] = useState<EndResult | null>(null);
//   const [attempt, setAttempt] = useState(0);
//   const gameRef = useRef<Game | null>(null);

//   // Rejouer : on remet l'écran de fin à zéro puis on relance une partie
//   const retry = () => {
//     setResult(null);
//     setLoading(true);
//     setAttempt((a) => a + 1);
//   };

//   useEffect(() => {
//     const game = new Game(mount.current!, {
//       mode,
//       levelId,
//       save: saveRef.current,
//       onHud: setHud,
//       onEnd: (r) => {
//         setResult(r);
//         endRef.current(r);
//       },
//     });
//     gameRef.current = game;
//     game
//       .init()
//       .then(() => setLoading(false))
//       .catch((e) => {
//         console.error(e);
//         setError(String(e.message ?? e));
//       });
//     const esc = (e: KeyboardEvent) => {
//       if (e.code === "Escape") onExit();
//     };
//     addEventListener("keydown", esc);
//     return () => {
//       game.dispose();
//       removeEventListener("keydown", esc);
//     };
//   }, [mode, levelId, attempt]); // eslint-disable-line react-hooks/exhaustive-deps

//   const sword = SWORDS.find((s) => s.id === save.equipped);
//   return (
//     <div className="game" ref={mount}>
//       <div className="panel hud-top">
//         <div className="hearts">
//           {Array.from({ length: hud.maxHp }, (_, i) => (
//             <span key={i}>{i < hud.hp ? "❤️" : "🖤"}</span>
//           ))}
//         </div>
//         <div>
//           🪙 {hud.kobans} · {sword?.name} · 🔁 {hud.lives}
//         </div>
//         <div>
//           ⚡ Spéciale : {hud.special > 0 ? `${hud.special} s` : "prête"}
//         </div>
//         <div className="muted">{hud.title}</div>
//       </div>
//       {mode === "extra" && (
//         <div className="panel hud-extra">
//           ⏱ {hud.timer}s · Score {hud.score}
//         </div>
//       )}
//       {hud.bossMax > 0 && (
//         <div className="boss-bar">
//           <b>{hud.bossName}</b>
//           <div className="bar">
//             <div style={{ width: `${(hud.bossHp / hud.bossMax) * 100}%` }} />
//           </div>
//         </div>
//       )}
//       {getSettings().showHelp && (
//         <div className="panel hud-controls">
//           {helpRows().map((a) => (
//             <div
//               key={a.label}
//               className={"action" + (a.states.includes(hud.state) ? " on" : "")}
//             >
//               <kbd>{a.keys}</kbd> {a.label}
//             </div>
//           ))}
//           <div>
//             <kbd>R</kbd> recommencer · <kbd>Échap</kbd> menu
//           </div>
//         </div>
//       )}
//       {hud.msg && <div className="msg">{hud.msg}</div>}
//       {hud.over === "retry" && (
//         <div className="overlay">
//           <div className="result">
//             <h2>💫 Tu es tombé… mais pas fini !</h2>
//             <p>
//               Il te reste {hud.lives} continue{hud.lives > 1 ? "s" : ""}. Tu
//               repars exactement là où tu as perdu.
//             </p>
//             <div className="row">
//               <button onClick={() => gameRef.current?.continueHere()}>
//                 Continuer ici (Entrée)
//               </button>
//               <button onClick={onExit}>Menu</button>
//             </div>
//           </div>
//         </div>
//       )}
//       {loading && (
//         <div className="overlay">{error || "Chargement du pingouin…"}</div>
//       )}

//       {result && (
//         <div className="overlay">
//           <div className="result">
//             {result.type === "win" && (
//               <>
//                 <h2>🏆 Boss vaincu !</h2>
//                 <p>+{result.kobans} 🪙</p>
//                 {result.sword && (
//                   <p className="gold">
//                     ⚔️ Nouveau sabre sacré :{" "}
//                     {SWORDS.find((s) => s.id === result.sword)?.name}
//                   </p>
//                 )}
//                 <div className="row">
//                   {levelId < 13 && (
//                     <button onClick={onNext}>Niveau suivant</button>
//                   )}
//                   <button onClick={onExit}>Forge / Menu</button>
//                 </div>
//               </>
//             )}
//             {result.type === "lose" && (
//               <>
//                 <h2>💀 GAME OVER</h2>
//                 <p>
//                   Plus de continues : tu recommences depuis le début. (+
//                   {result.kobans} 🪙 sauvés)
//                 </p>
//                 <div className="row">
//                   <button onClick={retry}>
//                     Recommencer
//                   </button>
//                   <button onClick={onExit}>Menu</button>
//                 </div>
//               </>
//             )}
//             {result.type === "extra" && (
//               <>
//                 <h2>🎁 Coffre du mode Extra</h2>
//                 <p>
//                   Score {result.score} · +{result.kobans} 🪙
//                 </p>
//                 {result.gift && (
//                   <p className="gold">
//                     Nouvelle coiffure :{" "}
//                     {AFROS.find((a) => a.id === result.gift)?.name} !
//                   </p>
//                 )}
//                 {result.shard && (
//                   <p className="gold">
//                     Éclat de forge : ton sabre monte d’un niveau
//                   </p>
//                 )}
//                 {!result.gift && !result.shard && (
//                   <p className="muted">
//                     Fais 100+ points pour une coiffure, 150+ pour un éclat.
//                   </p>
//                 )}
//                 <div className="row">
//                   <button onClick={retry}>
//                     Rejouer
//                   </button>
//                   <button onClick={onExit}>Menu</button>
//                 </div>
//               </>
//             )}
//           </div>
//         </div>
//       )}
//     </div>
//   );
// }


import { useEffect, useRef, useState } from "react";
import { Game, type EndResult, type HudState } from "../game/Game";
import type { Save } from "../game/save";
import { SWORDS } from "../game/swords";
import { getSettings, keyLabel } from "../game/settings";
import { AFROS } from "../game/save";

// Aide des touches : affiche les touches réellement configurées dans les paramètres
function helpRows() {
  const k = getSettings().keys,
    L = keyLabel;
  return [
    { states: ["run"], keys: `${L(k.left)} ${L(k.right)}`, label: "courir" },
    { states: ["jump", "doubleJump"], keys: L(k.jump), label: "saut (×2)" },
    { states: ["attack"], keys: L(k.attack), label: "sabre (combo ×3)" },
    { states: [], keys: L(k.kunai), label: "lancer un kunaï" },
    {
      states: [],
      keys: L(k.special),
      label: "attaque spéciale (toutes les 6 s)",
    },
    { states: ["dash"], keys: L(k.dash), label: "dash (invincible)" },
    { states: ["parry"], keys: L(k.parry), label: "parade : renvoie les tirs" },
    { states: ["crouch"], keys: L(k.down), label: "accroupi" },
  ];
}
const EMPTY: HudState = {
  state: "idle",
  hp: 5,
  maxHp: 5,
  kobans: 0,
  hits: 0,
  title: "",
  bossName: "",
  bossHp: 0,
  bossMax: 0,
  timer: 0,
  score: 0,
  msg: "",
  lives: 3,
  over: "",
  special: 0,
};

interface Props {
  mode: "level" | "extra";
  levelId: number;
  save: Save;
  onEnd: (r: EndResult) => void;
  onExit: () => void;
  onNext: () => void;
}

export default function GameScene({
  mode,
  levelId,
  save,
  onEnd,
  onExit,
  onNext,
}: Props) {
  const mount = useRef<HTMLDivElement>(null);
  const saveRef = useRef(save);
  const endRef = useRef(onEnd);
  useEffect(() => {
    endRef.current = onEnd; // toujours la dernière version du rappel
  });
  const [hud, setHud] = useState<HudState>(EMPTY);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [result, setResult] = useState<EndResult | null>(null);
  const [attempt, setAttempt] = useState(0);
  const gameRef = useRef<Game | null>(null);

  // Rejouer : on remet l'écran de fin à zéro puis on relance une partie
  const retry = () => {
    setResult(null);
    setLoading(true);
    setAttempt((a) => a + 1);
  };

  useEffect(() => {
    const game = new Game(mount.current!, {
      mode,
      levelId,
      save: saveRef.current,
      onHud: setHud,
      onEnd: (r) => {
        setResult(r);
        endRef.current(r);
      },
    });
    gameRef.current = game;
    game
      .init()
      .then(() => setLoading(false))
      .catch((e) => {
        console.error(e);
        setError(String(e.message ?? e));
      });
    const esc = (e: KeyboardEvent) => {
      if (e.code === "Escape") onExit();
    };
    addEventListener("keydown", esc);
    return () => {
      game.dispose();
      removeEventListener("keydown", esc);
    };
  }, [mode, levelId, attempt]); // eslint-disable-line react-hooks/exhaustive-deps

  const sword = SWORDS.find((s) => s.id === save.equipped);
  return (
    <div className="game" ref={mount}>
      <div className="panel hud-top">
        <div className="hearts">
          {Array.from({ length: hud.maxHp }, (_, i) => (
            <span key={i}>{i < hud.hp ? "❤️" : "🖤"}</span>
          ))}
        </div>
        <div>
          🪙 {hud.kobans} · {sword?.name} · 🔁 {hud.lives}
        </div>
        <div>
          ⚡ Spéciale : {hud.special > 0 ? `${hud.special} s` : "prête"}
        </div>
        <div className="muted">{hud.title}</div>
      </div>
      {mode === "extra" && (
        <div className="panel hud-extra">
          ⏱ {hud.timer}s · Score {hud.score}
        </div>
      )}
      {hud.bossMax > 0 && (
        <div className="boss-bar">
          <b>{hud.bossName}</b>
          <div className="bar">
            <div style={{ width: `${(hud.bossHp / hud.bossMax) * 100}%` }} />
          </div>
        </div>
      )}
      {getSettings().showHelp && (
        <div className="panel hud-controls">
          {helpRows().map((a) => (
            <div
              key={a.label}
              className={"action" + (a.states.includes(hud.state) ? " on" : "")}
            >
              <kbd>{a.keys}</kbd> {a.label}
            </div>
          ))}
          <div>
            <kbd>R</kbd> recommencer · <kbd>Échap</kbd> menu
          </div>
        </div>
      )}
      {hud.msg && <div className="msg">{hud.msg}</div>}
      {hud.over === "retry" && (
        <div className="overlay">
          <div className="result">
            <h2>💫 Tu es tombé… mais pas fini !</h2>
            <p>
              Il te reste {hud.lives} continue{hud.lives > 1 ? "s" : ""}. Tu
              repars exactement là où tu as perdu.
            </p>
            <div className="row">
              <button onClick={() => gameRef.current?.continueHere()}>
                Continuer ici (Entrée)
              </button>
              <button onClick={onExit}>Menu</button>
            </div>
          </div>
        </div>
      )}
      {loading && (
        <div className="overlay">{error || "Chargement du pingouin…"}</div>
      )}

      {result && (
        <div className="overlay">
          <div className="result">
            {result.type === "win" && (
              <>
                <h2>🏆 Boss vaincu !</h2>
                <p>+{result.kobans} 🪙</p>
                {result.sword && (
                  <p className="gold">
                    ⚔️ Nouveau sabre sacré :{" "}
                    {SWORDS.find((s) => s.id === result.sword)?.name}
                  </p>
                )}
                <div className="row">
                  {levelId < 13 && (
                    <button onClick={onNext}>Niveau suivant</button>
                  )}
                  <button onClick={onExit}>Forge / Menu</button>
                </div>
              </>
            )}
            {result.type === "lose" && (
              <>
                <h2>💀 GAME OVER</h2>
                <p>
                  Plus de continues : tu recommences depuis le début. (+
                  {result.kobans} 🪙 sauvés)
                </p>
                <div className="row">
                  <button onClick={retry}>Recommencer</button>
                  <button onClick={onExit}>Menu</button>
                </div>
              </>
            )}
            {result.type === "extra" && (
              <>
                <h2>🎁 Coffre du mode Extra</h2>
                <p>
                  Score {result.score} · +{result.kobans} 🪙
                </p>
                {result.gift && (
                  <p className="gold">
                    Nouvelle coiffure :{" "}
                    {AFROS.find((a) => a.id === result.gift)?.name} !
                  </p>
                )}
                {result.shard && (
                  <p className="gold">
                    Éclat de forge : ton sabre monte d’un niveau
                  </p>
                )}
                {!result.gift && !result.shard && (
                  <p className="muted">
                    Fais 100+ points pour une coiffure, 150+ pour un éclat.
                  </p>
                )}
                <div className="row">
                  <button onClick={retry}>Rejouer</button>
                  <button onClick={onExit}>Menu</button>
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
