// import { useEffect, useState } from "react";
// import { HubLayout, SubPage } from "./HubLayout";
// import { U } from "./common";
// import { audio } from "../game/audio";
// import { MENU_MUSIC } from "../game/music";
// import { SECTIONS, entriesFor, loadArch, type Entry, type SectionId } from "../game/archives";

// // LES ARCHIVES : la bibliothèque de l'univers. `cleared` = niveaux dont le boss est vaincu.
// export function Archives({ back, cleared, onCinematic }: { back: () => void; cleared: number[]; onCinematic?: (which: "intro" | "ending") => void }) {
//   const [section, setSection] = useState<SectionId | null>(null);
//   const [sel, setSel] = useState<Entry | null>(null);
//   const [playing, setPlaying] = useState<string | null>(null);

//   // la musique de menu revient en quittant les Archives
//   useEffect(() => () => { audio.play(MENU_MUSIC); }, []);
//   useEffect(() => {
//     if (!section) return;
//     const k = (e: KeyboardEvent) => { if (e.code === "Escape" || e.code === "KeyB") { e.stopImmediatePropagation(); setSection(null); setSel(null); } };
//     window.addEventListener("keydown", k, true);
//     return () => window.removeEventListener("keydown", k, true);
//   }, [section]);

//   const tile = (id: SectionId) => {
//     const s = SECTIONS.find((x) => x.id === id)!;
//     const hide = (e: React.SyntheticEvent<HTMLImageElement>) => { e.currentTarget.style.display = "none"; };
//     return (
//       <button key={id} className="ar-tile" onClick={() => { setSection(id); setSel(null); }}>
//         <span className="ar-emoji">{s.emoji}</span>
//         <img src={U(`archives/${id}.webp`)} alt="" onError={hide} />
//         <span className="ar-name">{s.name}</span>
//       </button>
//     );
//   };

//   if (!section) {
//     return <HubLayout theme="archives" onBack={back}
//       left={<div className="ar-grid">{SECTIONS.filter((s) => s.side === "left").map((s) => tile(s.id))}</div>}
//       right={<div className="ar-grid">{SECTIONS.filter((s) => s.side === "right").map((s) => tile(s.id))}</div>} />;
//   }

//   const sec = SECTIONS.find((s) => s.id === section)!;
//   const entries = entriesFor(section, { cleared, heard: loadArch().heard });
//   const unlocked = entries.filter((e) => !e.locked).length;

//   return (
//     <SubPage theme="archives" title={sec.name} subtitle={sec.intro} onBack={() => { setSection(null); setSel(null); }}
//       right={<div className="sub-sum">{unlocked}/{entries.length} débloquées</div>}>
//       <div className="ar-entries">
//         {entries.map((e) => (
//           <button key={e.id} className={`ar-entry${e.locked ? " locked" : ""}${sel?.id === e.id ? " on" : ""}`} onClick={() => setSel(e)}>
//             {e.img && !e.locked ? <img src={e.img} alt="" /> : <span className="ar-q">{e.locked ? "🔒" : sec.emoji}</span>}
//             <span className="nm">{e.title}</span>
//           </button>
//         ))}
//       </div>
//       <div className="sk-detail">
//         {!sel ? <p className="muted">Choisis une entrée.</p> : sel.locked ? (<><h3>???</h3><p className="muted">🔒 {sel.hint ?? "À découvrir."}</p></>) : (<>
//           <h3>{sel.title}</h3>
//           {sel.img && <img className="ar-big" src={sel.img} alt="" />}
//           {sel.text && sel.file ? null : sel.text && <p style={{ whiteSpace: "pre-line" }}>{sel.text}</p>}
//           {sel.file && <button className="act" onClick={() => { audio.play(sel.file!); setPlaying(sel.file!); }}>{playing === sel.file ? "♪ En lecture" : "▶ Écouter"}</button>}
//           {sel.action && (onCinematic ? <button className="act" onClick={() => onCinematic(sel.action!)}>▶ Revoir</button> : <p className="muted">Lecture bientôt disponible ici.</p>)}
//         </>)}
//       </div>
//     </SubPage>
//   );
// }



import { useEffect, useState } from "react";
import type { SyntheticEvent } from "react";

import { HubLayout, SubPage } from "./HubLayout";
import { U } from "./common";
import { audio } from "../game/audio";
import { MENU_MUSIC } from "../game/music";

import {
  SECTIONS,
  entriesFor,
  loadArch,
  type Entry,
  type SectionId,
} from "../game/archives";
import "./Archives.css";

export function Archives({
  back,
  cleared,
  onCinematic,
}: {
  back: () => void;
  cleared: number[];
  onCinematic?: (which: "intro" | "ending") => void;
}) {
  const [section, setSection] = useState<SectionId | null>(null);
  const [sel, setSel] = useState<Entry | null>(null);
  const [playing, setPlaying] = useState<string | null>(null);

  // Cinématique actuellement affichée
  const [cinematicSrc, setCinematicSrc] = useState<string | null>(null);
  const [videoError, setVideoError] = useState(false);

  // La musique du menu revient en quittant les Archives
  useEffect(() => {
    return () => {
      audio.play(MENU_MUSIC);
    };
  }, []);

  // Navigation clavier
  useEffect(() => {
    if (!section) return;

    const k = (e: KeyboardEvent) => {
      if (e.code === "Escape" || e.code === "KeyB") {
        e.stopImmediatePropagation();

        setSection(null);
        setSel(null);
        setCinematicSrc(null);
      }
    };

    window.addEventListener("keydown", k, true);

    return () => window.removeEventListener("keydown", k, true);
  }, [section]);

  // Sélection d'une entrée
  const selectEntry = (entry: Entry) => {
    setSel(entry);
    setCinematicSrc(null);
    setVideoError(false);
  };

  // Lancer la lecture de la cinématique
  const playCinematic = (entry: Entry) => {
    if (!entry.video) return;
    

    setVideoError(false);
    setCinematicSrc(entry.video);
  };

  const tile = (id: SectionId) => {
    const s = SECTIONS.find((x) => x.id === id)!;

    const hide = (e: SyntheticEvent<HTMLImageElement>) => {
      e.currentTarget.style.display = "none";
    };

    return (
      <button
        key={id}
        className="ar-tile"
        onClick={() => {
          setSection(id);
          setSel(null);
          setCinematicSrc(null);
        }}
      >
        <span className="ar-emoji">{s.emoji}</span>

        <img src={U(`archives/${id}.webp`)} alt="" onError={hide} />

        <span className="ar-name">{s.name}</span>
      </button>
    );
  };

  // HUB PRINCIPAL
  if (!section) {
    return (
      <HubLayout
        theme="archives"
        onBack={back}
        left={
          <div className="ar-grid">
            {SECTIONS.filter((s) => s.side === "left").map((s) => tile(s.id))}
          </div>
        }
        right={
          <div className="ar-grid">
            {SECTIONS.filter((s) => s.side === "right").map((s) => tile(s.id))}
          </div>
        }
      />
    );
  }

  // CONTENU DE LA SECTION
  const sec = SECTIONS.find((s) => s.id === section)!;

  const entries = entriesFor(section, {
    cleared,
    heard: loadArch().heard,
  });

  const unlocked = entries.filter((e) => !e.locked).length;

  return (
    <SubPage
      theme="archives"
      title={sec.name}
      subtitle={sec.intro}
      onBack={() => {
        setSection(null);
        setSel(null);
        setCinematicSrc(null);
      }}
      right={
        <div className="sub-sum">
          {unlocked}/{entries.length} débloquées
        </div>
      }
    >
      {/* LISTE DES ENTRÉES */}
      <div className="ar-entries">
        {entries.map((e) => (
          <button
            key={e.id}
            className={`ar-entry${e.locked ? " locked" : ""}${
              sel?.id === e.id ? " on" : ""
            }`}
            onClick={() => selectEntry(e)}
          >
            {e.img && !e.locked ? (
              <img src={e.img} alt="" />
            ) : (
              <span className="ar-q">{e.locked ? "🔒" : sec.emoji}</span>
            )}

            <span className="nm">{e.title}</span>
          </button>
        ))}
      </div>

      {/* PANNEAU DE DÉTAIL */}
      <div className="sk-detail">
        {!sel ? (
          <p className="muted">Choisis une entrée.</p>
        ) : sel.locked ? (
          <>
            <h3>???</h3>

            <p className="muted">🔒 {sel.hint ?? "À découvrir."}</p>
          </>
        ) : (
          <>
            <h3>{sel.title}</h3>

            {/* IMAGE */}
            {sel.img && (
              <img className="ar-big" src={sel.img} alt={sel.title} />
            )}

            {/* TEXTE */}
            {sel.text && !sel.file && (
              <p style={{ whiteSpace: "pre-line" }}>{sel.text}</p>
            )}

            {/* MUSIQUE */}
            {sel.file && (
              <button
                className="act"
                onClick={() => {
                  audio.play(sel.file!);
                  setPlaying(sel.file!);
                }}
              >
                {playing === sel.file ? "♪ En lecture" : "▶ Écouter"}
              </button>
            )}

            {/* CINÉMATIQUE */}
            {sel.action && sel.video && (
              <>
                {!cinematicSrc || cinematicSrc !== sel.video ? (
                  <button className="act" onClick={() => playCinematic(sel)}>
                    ▶ Revoir la cinématique
                  </button>
                ) : (
                  <div className="ar-video-container">
                    {videoError ? (
                      <div className="ar-video-error">
                        <p>Impossible de lire la vidéo.</p>

                        <p className="muted">Vérifie le chemin :</p>

                        <code>{sel.video}</code>

                        <button
                          className="act"
                          onClick={() => {
                            setVideoError(false);
                            setCinematicSrc(sel.video!);
                          }}
                        >
                          ↻ Réessayer
                        </button>
                      </div>
                    ) : (
                      <video
                        key={cinematicSrc}
                        className="ar-video"
                        src={cinematicSrc}
                        controls
                        autoPlay
                        playsInline
                        preload="auto"
                        onError={() => setVideoError(true)}
                      >
                        Ton navigateur ne prend pas en charge la lecture vidéo.
                      </video>
                    )}

                    <button
                      className="act"
                      onClick={() => {
                        setCinematicSrc(null);
                        setVideoError(false);
                      }}
                    >
                      ✕ Fermer la vidéo
                    </button>
                  </div>
                )}
              </>
            )}

            {/* FALLBACK : CINÉMATIQUE EXTERNE */}
            {sel.action && !sel.video && onCinematic && (
              <button className="act" onClick={() => onCinematic(sel.action!)}>
                ▶ Revoir
              </button>
            )}

            {sel.action && !sel.video && !onCinematic && (
              <p className="muted">Lecture bientôt disponible ici.</p>
            )}
          </>
        )}
      </div>
    </SubPage>
  );
}
