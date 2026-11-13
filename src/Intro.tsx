// import { useEffect, useCallback } from "react";
// import { audio } from "./game/audio";
// import { INTRO } from "./game/music"; // 👈 On importe la constante officielle
// import "./App.css";

// const BASE = import.meta.env.BASE_URL;

// interface IntroProps {
//   onPlay?: () => void;
// }

// interface AudioPlayer {
//   play: (url: string) => void;
//   stop?: () => void;
// }

// export default function Intro({ onPlay }: IntroProps) {
//   const handleTriggerPlay = useCallback(() => {
//     const player = audio as unknown as AudioPlayer;
//     if (typeof player.stop === "function") {
//       player.stop();
//     }
//     onPlay?.();
//   }, [onPlay]);

//   // Lancer la musique d'intro en utilisant la constante du fichier de musique
//   useEffect(() => {
//     const player = audio as unknown as AudioPlayer;
//     player.play(INTRO);
//   }, []);

//   useEffect(() => {
//     const k = (e: KeyboardEvent) => {
//       if (
//         e.code === "Enter" ||
//         e.code === "Space" ||
//         e.code === "Escape" ||
//         e.code === "KeyB"
//       ) {
//         handleTriggerPlay();
//       }
//     };
//     addEventListener("keydown", k);
//     return () => removeEventListener("keydown", k);
//   }, [handleTriggerPlay]);

//   return (
//     <div className="intro-container">
//       {/* Fond de l'intro */}
//       <div className="intro-bg">
//         <img src={`${BASE}backgrounds/intro.webp`} alt="Fond d'intro" />
//       </div>

//       {/* Personnage Yuma (Humain) à gauche */}
//       <div className="intro-character yuma-human">
//         <img src={`${BASE}ui/yuma.webp`} alt="Yuma humain" />
//       </div>

//       {/* Cercle rouge central : titre japonais + PLAY */}
//       <div className="intro-center-badge">
//         <div className="red-circle">
//           <span className="japanese-title">アフロ・ペンギン侍</span>
//           <button className="play-btn" onClick={handleTriggerPlay}>
//             <span>PLAY</span>
//           </button>
//         </div>
//       </div>

//       {/* Personnage Pingouin Samouraï à droite */}
//       <div className="intro-character yuma-ping">
//         <img src={`${BASE}hero/hero_menu.webp`} alt="Ping samouraï" />
//       </div>
//     </div>
//   );
// }
import { useEffect, useCallback } from "react";
import { audio } from "./game/audio";
import { INTRO } from "./game/music";
import "./App.css";

const BASE = import.meta.env.BASE_URL;

interface IntroProps {
  onPlay?: () => void;
}

interface AudioPlayer {
  play: (url: string) => void;
  stop?: () => void;
}
// Pétales de sakura : partent du haut et traversent l'écran de gauche à droite
const PETALS = Array.from({ length: 18 }, (_, i) => {
  const r = (n: number) => {
    // pseudo-aléatoire stable (même rendu à chaque montage)
    const x = Math.sin(i * 127.1 + n * 311.7) * 43758.5453
    return x - Math.floor(x)
  }
  return {
    top: `${(-8 + r(1) * 42).toFixed(1)}%`, // naissent de -8 % (hors écran, en haut) à 34 %    size: 16 + Math.round(r(2) * 24),                // taille (px de maquette 1920)
    size: 16 + Math.round(r(2) * 24), // taille (px de maquette 1920)
    dur: `${(9 + r(3) * 9).toFixed(1)}s`, // durée de traversée
    delay: `${(-r(4) * 18).toFixed(1)}s`, // décalage : le ciel en est déjà rempli
    bob: Math.round((r(5) - 0.4) * 120), // flottement vertical mi-course (±)
    fall: `${(6 + r(6) * 14).toFixed(0)}vh`, // légère descente sur toute la traversée
    kind: r(7) > 0.35 ? "🌸" : "🌸", // (gardé pour varier facilement plus tard)
  };
})
export default function Intro({ onPlay }: IntroProps) {
  const handleTriggerPlay = useCallback(() => {
    const player = audio as unknown as AudioPlayer;
    if (typeof player.stop === "function") {
      player.stop();
    }
    onPlay?.();
  }, [onPlay]);

  // Lancer la musique d'intro au montage
  useEffect(() => {
    const player = audio as unknown as AudioPlayer;
    player.play(INTRO);
  }, []);

  // Raccourcis clavier pour passer l'intro
  useEffect(() => {
    const k = (e: KeyboardEvent) => {
      if (
        e.code === "Enter" ||
        e.code === "Space" ||
        e.code === "Escape" ||
        e.code === "KeyB"
      ) {
        handleTriggerPlay();
      }
    };
    addEventListener("keydown", k);
    return () => removeEventListener("keydown", k);
  }, [handleTriggerPlay]);

  return (
    <div className="intro-container">
      {/* Fond de l'intro (forêt de bambous + lune) */}
      <div className="intro-bg">
        <img src={`${BASE}backgrounds/intro.webp`} alt="Fond d'intro" />
      </div>
            {/* Pétales de sakura emportés par le vent */}
      <div className="intro-petals" aria-hidden="true">
        {PETALS.map((p, k) => (
          <span
            key={k}
            className="intro-petal"
            style={{
              top: p.top,
              fontSize: `calc(var(--px) * ${p.size})`,
              animationDuration: p.dur,
              animationDelay: p.delay,
              "--bob": `calc(var(--px) * ${p.bob})`,
              "--fall": p.fall,
            } as React.CSSProperties}
          >
            {p.kind}
          </span>
        ))}
    
      </div>
      {/* Personnage Yuma (Humain) à gauche */}
      <div className="intro-character yuma-human">
        <img src={`${BASE}ui/yuma.webp`} alt="Yuma humain" />
      </div>

      {/* Cercle rouge central : titre japonais + Bouton PLAY */}
      <div className="intro-center-badge">
        <div className="red-circle">
          <span className="japanese-title">アフロ・ペンギン侍</span>
          <button className="play-btn" onClick={handleTriggerPlay}>
            <span>PLAY</span>
          </button>
        </div>
      </div>
      {/* ⬇️ NOUVEAU : Cassie, entre le cercle rouge et le pingouin */}
      <div className="intro-character cassie">
        <img src={`${BASE}ui/cassie-intro.webp`} alt="Cassie" />
      </div>

      {/* Personnage Pingouin Samouraï à droite */}
      <div className="intro-character yuma-ping">
        <img src={`${BASE}hero/hero_menu.webp`} alt="Ping samouraï" />
      </div>
    </div>
  );
}
