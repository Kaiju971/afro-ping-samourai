// import { useEffect, useState } from "react";
// import Intro from "./Intro";
// import GameScene from "./ui/GameScene";
// import MenuStage from "./ui/MenuStage";
// import { Home, type Screen } from "./ui/Home";
// import { Adventure } from "./ui/Adventure";
// import { Forge } from "./ui/Forge";
// import { Equipment } from "./ui/Equipment";
// import { Scrolls } from "./ui/Scrolls";
// import { SettingsScreen } from "./ui/SettingsScreen";
// import { Dojo } from "./ui/Dojo";
// import { Archives } from "./ui/Archives";
// import { ErrorBoundary } from "./ui/ErrorBoundary";
// import { loadSave, persist, resetSave, type Save } from "./game/save";
// import { MAX_SWORD_LEVEL } from "./game/swords";
// import { audio } from "./game/audio";
// import { MENU_MUSIC } from "./game/music";
// import { getSettings } from "./game/settings";
// import { CharacterId } from "./game/characters";
// import { resetTech } from "./game/techniques";
// import { discoverForLevel, getSkill, resetDojo } from "./game/dojo";
// import { resetArchives } from "./game/archives";
// import type { EndResult } from "./game/Game";
// import "./App.css";
//
// type Play = { mode: "level" | "extra"; levelId: number } | null;
//
// export default function App() {
//   const [save, setSave] = useState<Save>(loadSave);
//   const [screen, setScreen] = useState<Screen>("main");
//   const [play, setPlay] = useState<Play>(null);
//   // compétences découvertes en battant un boss : annoncées dans le menu (« Rendez-vous au Dojo »)
//   const [found, setFound] = useState<string[]>([]);
//
//   // L'intro ne se montre qu'au premier lancement de la session :
//   // un F5 la rejoue (pratique pour tester), un retour menu ne la rejoue pas.
//   const [showIntro, setShowIntro] = useState<boolean>(true);
//
//   // Curseur "main" de ton design + volume enregistré
//   useEffect(() => {
//     document.documentElement.style.setProperty(
//       "--cur-hand",
//       `url(${import.meta.env.BASE_URL}ui/hand.png) 14 2, pointer`,
//     );
//     audio.setVolume(getSettings().music);
//     // Sécurité : l'interface finit toujours par apparaître, même si l'intro est encore à l'écran
//     const t = setTimeout(() => document.body.classList.add("menu-ready"), 9000);
//     return () => clearTimeout(t);
//   }, []);
//
//   // Musique des menus : joue tant qu'on n'est ni en jeu ni dans l'intro
//   useEffect(() => {
//     if (!play && !showIntro) audio.play(MENU_MUSIC);
//   }, [play, showIntro]);
//
//   // Retour au menu principal : Échap ou B (désactivé pendant l'intro et en jeu)
//   useEffect(() => {
//     if (play || showIntro) return;
//     const k = (e: KeyboardEvent) => {
//       if ((e.code === "Escape" || e.code === "KeyB") && screen !== "main")
//         setScreen("main");
//     };
//     addEventListener("keydown", k);
//     return () => removeEventListener("keydown", k);
//   }, [screen, play, showIntro]);
//
//   // Toute modification de la sauvegarde passe ici : copie, modification, enregistrement.
//   const upd = (fn: (s: Save) => void) =>
//     setSave((prev) => {
//       const s: Save = structuredClone(prev);
//       fn(s);
//       persist(s);
//       return s;
//     });
//
//   const applyResult = (r: EndResult) => {
//     if (r.type === "win") {
//       const ids = discoverForLevel(r.levelId); // nouvelles compétences révélées par ce boss
//       if (ids.length) setFound((f) => [...f, ...ids]);
//     }
//     upd((s) => {
//       if (r.type === "win") {
//         s.kobans += r.kobans;
//         if (!s.cleared.includes(r.levelId)) s.cleared.push(r.levelId);
//         if (r.sword) s.owned[r.sword] = 1;
//       } else if (r.type === "lose") {
//         s.kobans += r.kobans;
//       } else {
//         s.kobans += r.kobans;
//         s.extraBest = Math.max(s.extraBest, r.score);
//         if (r.gift) s.gifts.push(r.gift);
//         if (r.shard)
//           s.owned[s.equipped] = Math.min(
//             MAX_SWORD_LEVEL,
//             (s.owned[s.equipped] || 1) + 1,
//           );
//       }
//     });
//   };
//
//   const startGame = () => setShowIntro(false);
//
//   // l'annonce reste 12 s une fois le menu affiché
//   useEffect(() => {
//     if (play || !found.length) return;
//     const t = setTimeout(() => setFound([]), 12000);
//     return () => clearTimeout(t);
//   }, [play, found]);
//
//   // Gestion du changement de personnage dans la sauvegarde
//   const handleCharacterChange = (characterId: CharacterId) => {
//     upd((s) => {
//       s.character = characterId; // Assure-toi que ta structure Save possède bien une propriété pour le personnage (ex: s.character ou s.hero)
//     });
//   };
//
//   if (play) {
//     return (
//       <GameScene
//         key={play.mode + play.levelId}
//         mode={play.mode}
//         levelId={play.levelId}
//         save={save}
//         onEnd={applyResult}
//         onExit={() => setPlay(null)}
//         onNext={() => setPlay({ mode: "level", levelId: play.levelId + 1 })}
//       />
//     );
//   }
//   const back = () => setScreen("main");
//
//   return (
//     <div className="menu-root">
//       {/* Intro cinématique : par-dessus tout, une seule fois par session */}
//       {showIntro && <Intro onPlay={startGame} />}
//
//       <MenuStage mode="main" save={save} />
//       <Home
//         save={save}
//         go={setScreen}
//         dim={screen !== "main"}
//         onCharacter={handleCharacterChange}
//       />
//       {found.length > 0 && (
//         <div className="skill-toast" onClick={() => setFound([])}>
//           🥷 <b>Nouvelle compétence découverte !</b>
//           <span>{found.map((id) => getSkill(id)?.name ?? id).join(" · ")}</span>
//           <small>Rendez-vous au Dojo pour apprendre à la maîtriser.</small>
//         </div>
//       )}
//       <ErrorBoundary key={screen} onBack={back}>
//         {screen === "levels" && (
//           <Adventure
//             save={save}
//             back={back}
//             play={(id) => setPlay({ mode: "level", levelId: id })}
//           />
//         )}
//         {screen === "forge" && <Forge save={save} upd={upd} back={back} />}
//         {screen === "equip" && <Equipment save={save} upd={upd} back={back} />}
//         {screen === "scrolls" && <Scrolls back={back} save={save} upd={upd} />}
//         {screen === "settings" && (
//           <SettingsScreen
//             back={back}
//             onClearSave={() => {
//               setSave(resetSave());
//               resetTech(); // efface aussi les techniques débloquées (Parchemin)
//               resetDojo();
//               resetArchives();
//               back();
//             }}
//           />
//         )}
//         {screen === "dojo" && <Dojo back={back} testMode={false} />}
//         {screen === "archives" && (
//           <Archives
//             back={back}
//             cleared={save.cleared}
//             onCinematic={(which) => {
//               if (which === "intro") {
//                 setScreen("main");
//                 setShowIntro(true); // rejoue l'introduction
//               }
//             }}
//           />
//         )}
//       </ErrorBoundary>
//     </div>
//   );
// }

/////////////////////////////////////////////////////////////////////
//APP VERSION TEST DE JEU
// TOUT EST DEBLOQUES//
////////////////////////////////////////////////////////////////////
import { useEffect, useState } from "react";
import Intro from "./Intro";
import GameScene from "./ui/GameScene";
import MenuStage from "./ui/MenuStage";
import { Home, type Screen } from "./ui/Home";
import { Adventure } from "./ui/Adventure";
import { Forge } from "./ui/Forge";
import { Equipment } from "./ui/Equipment";
import { Scrolls } from "./ui/Scrolls";
import { SettingsScreen } from "./ui/SettingsScreen";
import { Dojo } from "./ui/Dojo";
import { Archives } from "./ui/Archives";
import { ErrorBoundary } from "./ui/ErrorBoundary";
import { loadSave, persist, resetSave, type Save } from "./game/save";
import { MAX_SWORD_LEVEL } from "./game/swords";
import { audio } from "./game/audio";
import { MENU_MUSIC } from "./game/music";
import { getSettings } from "./game/settings";
import { CharacterId } from "./game/characters";
import { resetTech, unlockAllTechniques } from "./game/techniques";
import { discoverForLevel, getSkill, resetDojo, unlockAllDojo } from "./game/dojo";
import { resetArchives, unlockAllArchives } from "./game/archives";
import type { EndResult } from "./game/Game";
import "./App.css";

// ⚠️ MODE TEST : tous les niveaux, sabres et techniques débloqués (simule tous les boss vaincus).
// Remettre à false avant de publier, puis effacer la sauvegarde (Réglages) pour repartir propre !
const TEST_UNLOCK_ALL = true;

type Play = { mode: "level" | "extra"; levelId: number } | null;

export default function App() {
  // MODE TEST : on part d'une partie finie (tous les boss vaincus) et de toutes les techniques débloquées.
  const [save, setSave] = useState<Save>(() => {
    const s = loadSave();
    if (TEST_UNLOCK_ALL) {
      for (let i = 1; i <= 13; i++) if (!s.cleared.includes(i)) s.cleared.push(i);
      persist(s);
      // éléments (Ninjutsu), Genjutsu et Taïjutsu (Nunchaku…) du Parchemin
      unlockAllTechniques();
      unlockAllDojo(); // toutes les compétences du Dojo maîtrisées
      unlockAllArchives(); // toutes les musiques des Archives
    }
    return s;
  });
  const [screen, setScreen] = useState<Screen>("main");
  const [play, setPlay] = useState<Play>(null);
  // compétences découvertes en battant un boss : annoncées dans le menu (« Rendez-vous au Dojo »)
  const [found, setFound] = useState<string[]>([]);

  // L'intro ne se montre qu'au premier lancement de la session :
  // un F5 la rejoue (pratique pour tester), un retour menu ne la rejoue pas.
  const [showIntro, setShowIntro] = useState<boolean>(true);

  // Curseur "main" de ton design + volume enregistré
  useEffect(() => {
    document.documentElement.style.setProperty(
      "--cur-hand",
      `url(${import.meta.env.BASE_URL}ui/hand.png) 14 2, pointer`,
    );
    audio.setVolume(getSettings().music);
    // Sécurité : l'interface finit toujours par apparaître, même si l'intro est encore à l'écran
    const t = setTimeout(() => document.body.classList.add("menu-ready"), 9000);
    return () => clearTimeout(t);
  }, []);

  // Musique des menus : joue tant qu'on n'est ni en jeu ni dans l'intro
  useEffect(() => {
    if (!play && !showIntro) audio.play(MENU_MUSIC);
  }, [play, showIntro]);

  // Retour au menu principal : Échap ou B (désactivé pendant l'intro et en jeu)
  useEffect(() => {
    if (play || showIntro) return;
    const k = (e: KeyboardEvent) => {
      if ((e.code === "Escape" || e.code === "KeyB") && screen !== "main")
        setScreen("main");
    };
    addEventListener("keydown", k);
    return () => removeEventListener("keydown", k);
  }, [screen, play, showIntro]);

  // Toute modification de la sauvegarde passe ici : copie, modification, enregistrement.
  const upd = (fn: (s: Save) => void) =>
    setSave((prev) => {
      const s: Save = structuredClone(prev);
      fn(s);
      persist(s);
      return s;
    });

  const applyResult = (r: EndResult) => {
    if (r.type === "win") {
      const ids = discoverForLevel(r.levelId); // nouvelles compétences révélées par ce boss
      if (ids.length) setFound((f) => [...f, ...ids]);
    }
    upd((s) => {
      if (r.type === "win") {
        s.kobans += r.kobans;
        if (!s.cleared.includes(r.levelId)) s.cleared.push(r.levelId);
        if (r.sword) s.owned[r.sword] = 1;
      } else if (r.type === "lose") {
        s.kobans += r.kobans;
      } else {
        s.kobans += r.kobans;
        s.extraBest = Math.max(s.extraBest, r.score);
        if (r.gift) s.gifts.push(r.gift);
        if (r.shard)
          s.owned[s.equipped] = Math.min(
            MAX_SWORD_LEVEL,
            (s.owned[s.equipped] || 1) + 1,
          );
      }
    });
  };

  const startGame = () => setShowIntro(false);

  // l'annonce reste 12 s une fois le menu affiché
  useEffect(() => {
    if (play || !found.length) return;
    const t = setTimeout(() => setFound([]), 12000);
    return () => clearTimeout(t);
  }, [play, found]);

  // Gestion du changement de personnage dans la sauvegarde
  const handleCharacterChange = (characterId: CharacterId) => {
    upd((s) => {
      s.character = characterId; // Assure-toi que ta structure Save possède bien une propriété pour le personnage (ex: s.character ou s.hero)
    });
  };

  if (play) {
    return (
      <GameScene
        key={play.mode + play.levelId}
        mode={play.mode}
        levelId={play.levelId}
        save={save}
        onEnd={applyResult}
        onExit={() => setPlay(null)}
        onNext={() => setPlay({ mode: "level", levelId: play.levelId + 1 })}
      />
    );
  }
  const back = () => setScreen("main");

  return (
    <div className="menu-root">
      {/* Intro cinématique : par-dessus tout, une seule fois par session */}
      {showIntro && <Intro onPlay={startGame} />}

      <MenuStage mode="main" save={save} />
      <Home
        save={save}
        go={setScreen}
        dim={screen !== "main"}
        onCharacter={handleCharacterChange}
      />
      {found.length > 0 && (
        <div className="skill-toast" onClick={() => setFound([])}>
          🥷 <b>Nouvelle compétence découverte !</b>
          <span>{found.map((id) => getSkill(id)?.name ?? id).join(" · ")}</span>
          <small>Rendez-vous au Dojo pour apprendre à la maîtriser.</small>
        </div>
      )}
      <ErrorBoundary key={screen} onBack={back}>
        {screen === "levels" && (
          <Adventure
            save={save}
            back={back}
            play={(id) => setPlay({ mode: "level", levelId: id })}
          />
        )}
        {screen === "forge" && <Forge save={save} upd={upd} back={back} />}
        {screen === "equip" && <Equipment save={save} upd={upd} back={back} />}
        {screen === "scrolls" && <Scrolls back={back} save={save} upd={upd} />}
        {screen === "settings" && (
          <SettingsScreen
            back={back}
            onClearSave={() => {
              setSave(resetSave());
              resetTech(); // efface aussi les techniques débloquées (Parchemin)
              resetDojo();
              resetArchives();
              back();
            }}
          />
        )}
        {screen === "dojo" && <Dojo back={back} testMode={TEST_UNLOCK_ALL} />}
        {screen === "archives" && (
          <Archives
            back={back}
            cleared={save.cleared}
            onCinematic={(which) => {
              if (which === "intro") {
                setScreen("main");
                setShowIntro(true); // rejoue l'introduction
              }
            }}
          />
        )}
      </ErrorBoundary>
    </div>
  );
}