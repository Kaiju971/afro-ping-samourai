// import { previewVoice } from '../game/jutsu'
// import { useEffect, useState } from 'react'
// import { audio } from '../game/audio'
// import { ACTIONS, defaultSettings, getSettings, keyLabel, saveSettings, type ActionId, type Quality, type Settings } from '../game/settings'
// import { Frame } from './common'

// type Tab = 'controls' | 'audio' | 'graph' | 'game'
// const TABS: { id: Tab; label: string }[] = [
//   { id: 'controls', label: 'CONTRÔLES' }, { id: 'audio', label: 'AUDIO' }, { id: 'graph', label: 'GRAPH' }, { id: 'game', label: 'JEU' },
// ]

// export function SettingsScreen({ back, onClearSave }: { back: () => void; onClearSave: () => void }) {
//   const [tab, setTab] = useState<Tab>('controls')
//   const [draft, setDraft] = useState<Settings>(() => structuredClone(getSettings()))
//   const [wait, setWait] = useState<ActionId | null>(null)
//   const [saved, setSaved] = useState(false)
//   const set = (patch: Partial<Settings>) => { setSaved(false); setDraft(d => ({ ...d, ...patch })) }

//   // Modification d'une touche : la prochaine touche (ou clic de souris) pressée devient la nouvelle commande
//   useEffect(() => {
//     if (!wait) return
//     const assign = (code: string) => { setSaved(false); setDraft(d => ({ ...d, keys: { ...d.keys, [wait]: code } })); setWait(null) }
//     const key = (e: KeyboardEvent) => {
//       e.preventDefault(); e.stopImmediatePropagation()
//       if (e.code === 'Escape') setWait(null); else assign(e.code)
//     }
//     const mouse = (e: MouseEvent) => {
//       if ((e.target as HTMLElement).closest('.key-btn')) return
//       e.preventDefault(); e.stopImmediatePropagation(); assign(`Mouse${e.button}`)
//     }
//     const ctx = (e: Event) => e.preventDefault()
//     addEventListener('keydown', key, true); addEventListener('mousedown', mouse, true); addEventListener('contextmenu', ctx, true)
//     return () => { removeEventListener('keydown', key, true); removeEventListener('mousedown', mouse, true); removeEventListener('contextmenu', ctx, true) }
//   }, [wait])

//   const leave = () => { audio.setVolume(getSettings().music); back() } // on quitte sans sauvegarder : on rétablit le volume enregistré
//   const save = () => { saveSettings(draft); audio.setVolume(draft.music); setSaved(true) }
//   const used = (code: string) => ACTIONS.filter(a => draft.keys[a.id] === code).length > 1

//   return (
//     <Frame title="PARAMÈTRES" onBack={leave}>
//       <div className="set-tabs">
//         {TABS.map(t => <button key={t.id} className={t.id === tab ? 'on' : ''} onClick={() => { setWait(null); setTab(t.id) }}>{t.label}</button>)}
//       </div>

//       <div className="set-panel">
//         {tab === 'controls' && (
//           <>
//             <h4>PÉRI. D’ENTRÉE</h4>
//             <div className="set-choice"><button className="on">Clavier / Souris</button><button disabled title="Bientôt">Manette (bientôt)</button></div>
//             <h4>ASSIGNATION DES TOUCHES (CLAVIER)</h4>
//             <p className="muted small">Clique sur une touche, puis appuie sur la nouvelle touche ou clique avec la souris. Échap annule.</p>
//             {ACTIONS.map(a => (
//               <div className="key-row" key={a.id}>
//                 <span>• {a.label}</span><span className="lead" />
//                 <button className={'key-btn' + (wait === a.id ? ' wait' : '') + (used(draft.keys[a.id]) ? ' dup' : '')} onClick={() => setWait(a.id)}>
//                   {wait === a.id ? 'Appuie…' : `[ ${keyLabel(draft.keys[a.id])} ]`}
//                 </button>
//               </div>
//             ))}
//             <p className="muted small">Les flèches et J / X restent aussi actives pour te déplacer et attaquer.</p>
//           </>
//         )}
//         {tab === 'audio' && (
//           <>
//             <h4>VOLUME</h4>
//             <label className="slider">Musique <input type="range" min={0} max={1} step={0.05} value={draft.music}
//               onChange={e => { const v = +e.target.value; set({ music: v }); audio.setVolume(v) }} /> <b>{Math.round(draft.music * 100)} %</b></label>
//             <label className="slider">Voix des techniques <input type="range" min={0} max={2.5} step={0.1} value={draft.voice}
//               onChange={e => set({ voice: +e.target.value })} /> <b>{Math.round(draft.voice * 100)} %</b></label>
//             <div className="set-choice">
//               <button className="btn-soft" onClick={() => previewVoice(draft.voice, draft.duckMusic)}>▶ Écouter la voix</button>
//             </div>
//             <h4>MUSIQUE PENDANT LES VOIX</h4>
//             <div className="set-choice">
//               <button className={draft.duckMusic ? 'on' : ''} onClick={() => set({ duckMusic: true })}>La baisser</button>
//               <button className={!draft.duckMusic ? 'on' : ''} onClick={() => set({ duckMusic: false })}>Ne pas toucher</button>
//             </div>
//             <p className="muted small">Au-dessus de 100 %, la voix est amplifiée. Pour la tester, appuie sur « Écouter la voix ».</p>
//             <label className="slider off">Effets sonores <input type="range" disabled /> <b>bientôt</b></label>
//           </>
//         )}
//         {tab === 'graph' && (
//           <>
//             <h4>QUALITÉ</h4>
//             <div className="set-choice">
//               {(['low', 'medium', 'high'] as Quality[]).map(q => (
//                 <button key={q} className={draft.quality === q ? 'on' : ''} onClick={() => set({ quality: q })}>{{ low: 'Basse', medium: 'Moyenne', high: 'Haute' }[q]}</button>
//               ))}
//             </div>
//             <h4>OMBRES</h4>
//             <div className="set-choice">
//               <button className={draft.shadows ? 'on' : ''} onClick={() => set({ shadows: true })}>Oui</button>
//               <button className={!draft.shadows ? 'on' : ''} onClick={() => set({ shadows: false })}>Non</button>
//             </div>
//             <p className="muted small">Basse qualité et sans ombres : plus fluide sur un ordinateur modeste. S’applique au prochain niveau.</p>
//           </>
//         )}
//         {tab === 'game' && (
//           <>
//             <h4>AIDE EN JEU</h4>
//             <div className="set-choice">
//               <button className={draft.showHelp ? 'on' : ''} onClick={() => set({ showHelp: true })}>Afficher les touches</button>
//               <button className={!draft.showHelp ? 'on' : ''} onClick={() => set({ showHelp: false })}>Masquer</button>
//             </div>
//             <h4>SAUVEGARDE</h4>
//             <div className="set-choice">
//               <button className="danger" onClick={() => confirm('Effacer toute la progression (niveaux, sabres, kobans) ?') && onClearSave()}>Effacer la sauvegarde</button>
//             </div>
//           </>
//         )}
//         <div className="set-actions">
//           <button className="btn-soft" onClick={() => { setSaved(false); setDraft(defaultSettings()); audio.setVolume(defaultSettings().music) }}>Réinitialiser</button>
//           <button className="btn-green" onClick={save}>Sauvegarder</button>
//           {saved && <span className="ok">✓ Enregistré</span>}
//         </div>
//       </div>
//     </Frame>
//   )
// }

import { previewVoice } from "../game/jutsu";
import { useEffect, useState } from "react";
import { audio } from "../game/audio";
import {
  ACTIONS,
  defaultSettings,
  getSettings,
  keyLabel,
  saveSettings,
  type ActionId,
  type Quality,
  type Settings,
} from "../game/settings";
import { Frame } from "./common";

type Tab = "controls" | "audio" | "graph" | "game";
const TABS: { id: Tab; label: string }[] = [
  { id: "controls", label: "CONTRÔLES" },
  { id: "audio", label: "AUDIO" },
  { id: "graph", label: "GRAPH" },
  { id: "game", label: "JEU" },
];

/** Détecte toute manette connectée (DualSense, Xbox, manettes gaming filaires ou sans fil). */
function useGamepad() {
  const [pad, setPad] = useState<Gamepad | null>(null);
  useEffect(() => {
    const check = () => {
      const gps = navigator.getGamepads?.() ?? [];
      setPad(gps.find((g) => Boolean(g && g.connected)) ?? null);
    };
    check();
    addEventListener("gamepadconnected", check);
    addEventListener("gamepaddisconnected", check);
    const iv = setInterval(check, 500);
    return () => {
      removeEventListener("gamepadconnected", check);
      removeEventListener("gamepaddisconnected", check);
      clearInterval(iv);
    };
  }, []);
  return pad;
}

export function SettingsScreen({
  back,
  onClearSave,
}: {
  back: () => void;
  onClearSave: () => void;
}) {
  const [tab, setTab] = useState<Tab>("controls");
  const [draft, setDraft] = useState<Settings>(() =>
    structuredClone(getSettings()),
  );
  const [wait, setWait] = useState<ActionId | null>(null);
  const [saved, setSaved] = useState(false);
  const pad = useGamepad();
  const set = (patch: Partial<Settings>) => {
    setSaved(false);
    setDraft((d) => ({ ...d, ...patch }));
  };

  useEffect(() => {
    if (!wait) return;
    const assign = (code: string) => {
      setSaved(false);
      setDraft((d) => ({ ...d, keys: { ...d.keys, [wait]: code } }));
      setWait(null);
    };
    const key = (e: KeyboardEvent) => {
      e.preventDefault();
      e.stopImmediatePropagation();
      if (e.code === "Escape") setWait(null);
      else assign(e.code);
    };
    const mouse = (e: MouseEvent) => {
      if ((e.target as HTMLElement).closest(".key-btn")) return;
      e.preventDefault();
      e.stopImmediatePropagation();
      assign(`Mouse${e.button}`);
    };
    const ctx = (e: Event) => e.preventDefault();
    addEventListener("keydown", key, true);
    addEventListener("mousedown", mouse, true);
    addEventListener("contextmenu", ctx, true);
    return () => {
      removeEventListener("keydown", key, true);
      removeEventListener("mousedown", mouse, true);
      removeEventListener("contextmenu", ctx, true);
    };
  }, [wait]);

  const leave = () => {
    audio.setVolume(getSettings().music);
    back();
  };
  const save = () => {
    saveSettings(draft);
    audio.setVolume(draft.music);
    setSaved(true);
  };
  const used = (code: string) =>
    ACTIONS.filter((a) => draft.keys[a.id] === code).length > 1;

  return (
    <Frame title="PARAMÈTRES" onBack={leave}>
      <div className="set-tabs">
        {TABS.map((t) => (
          <button
            key={t.id}
            className={t.id === tab ? "on" : ""}
            onClick={() => {
              setWait(null);
              setTab(t.id);
            }}
          >
            {t.label}
          </button>
        ))}
      </div>

      <div className="set-panel">
        {tab === "controls" && (
          <>
            <h4>PÉRI. D’ENTRÉE</h4>
            <div className="set-choice">
              <button type="button" className={!pad ? "on" : ""} disabled>
                Clavier / Souris
              </button>
              <button
                type="button"
                className={pad ? "on" : ""}
                disabled
                title={
                  pad
                    ? "Manette détectée : elle fonctionne automatiquement"
                    : "Branche une manette (USB ou Bluetooth) puis appuie sur un bouton"
                }
              >
                🎮 {pad ? "Manette détectée" : "Manette : aucune"}
              </button>
            </div>
            {pad ? (
              <p className="muted small">
                ✅ <b>{pad.id.slice(0, 48)}</b> — compatible DualSense, Xbox et
                manettes gaming : A/Croix = saut · X/Carré = sabre · B/Rond =
                kunaï · Y/Triangle = jutsu · RB/R1 = dash · LB/L1 = parade ·
                stick/croix = déplacement · Start = recommencer.
              </p>
            ) : (
              <p className="muted small">
                Clavier et souris actifs en permanence. Branche une manette
                DualSense, Xbox ou gaming (filaire ou sans fil) et appuie sur un
                bouton : elle est détectée automatiquement.
              </p>
            )}
            <h4>ASSIGNATION DES TOUCHES (CLAVIER)</h4>
            <p className="muted small">
              Clique sur une touche, puis appuie sur la nouvelle touche ou
              clique avec la souris. Échap annule.
            </p>
            {ACTIONS.map((a) => (
              <div className="key-row" key={a.id}>
                <span>• {a.label}</span>
                <span className="lead" />
                <button
                  type="button"
                  className={
                    "key-btn" +
                    (wait === a.id ? " wait" : "") +
                    (used(draft.keys[a.id]) ? " dup" : "")
                  }
                  onClick={() => setWait(a.id)}
                >
                  {wait === a.id
                    ? "Appuie…"
                    : `[ ${keyLabel(draft.keys[a.id])} ]`}
                </button>
              </div>
            ))}
            <p className="muted small">
              Les flèches et J / X restent aussi actives pour te déplacer et
              attaquer. Les manettes gardent toujours le même mapping.
            </p>
          </>
        )}
        {tab === "audio" && (
          <>
            <h4>VOLUME</h4>
            <label className="slider">
              Musique{" "}
              <input
                type="range"
                min={0}
                max={1}
                step={0.05}
                value={draft.music}
                onChange={(e) => {
                  const v = +e.target.value;
                  set({ music: v });
                  audio.setVolume(v);
                }}
              />{" "}
              <b>{Math.round(draft.music * 100)} %</b>
            </label>
            <label className="slider">
              Voix des techniques{" "}
              <input
                type="range"
                min={0}
                max={2.5}
                step={0.1}
                value={draft.voice}
                onChange={(e) => set({ voice: +e.target.value })}
              />{" "}
              <b>{Math.round(draft.voice * 100)} %</b>
            </label>
            <div className="set-choice">
              <button
                type="button"
                className="btn-soft"
                onClick={() => previewVoice(draft.voice, draft.duckMusic)}
              >
                ▶ Écouter la voix
              </button>
            </div>
            <h4>MUSIQUE PENDANT LES VOIX</h4>
            <div className="set-choice">
              <button
                type="button"
                className={draft.duckMusic ? "on" : ""}
                onClick={() => set({ duckMusic: true })}
              >
                La baisser
              </button>
              <button
                type="button"
                className={!draft.duckMusic ? "on" : ""}
                onClick={() => set({ duckMusic: false })}
              >
                Ne pas toucher
              </button>
            </div>
            <p className="muted small">
              Au-dessus de 100 %, la voix est amplifiée. Pour la tester, appuie
              sur « Écouter la voix ».
            </p>
            <label className="slider off">
              Effets sonores <input type="range" disabled /> <b>bientôt</b>
            </label>
          </>
        )}
        {tab === "graph" && (
          <>
            <h4>QUALITÉ</h4>
            <div className="set-choice">
              {(["low", "medium", "high"] as Quality[]).map((q) => (
                <button
                  type="button"
                  key={q}
                  className={draft.quality === q ? "on" : ""}
                  onClick={() => set({ quality: q })}
                >
                  {{ low: "Basse", medium: "Moyenne", high: "Haute" }[q]}
                </button>
              ))}
            </div>
            <h4>OMBRES</h4>
            <div className="set-choice">
              <button
                type="button"
                className={draft.shadows ? "on" : ""}
                onClick={() => set({ shadows: true })}
              >
                Oui
              </button>
              <button
                type="button"
                className={!draft.shadows ? "on" : ""}
                onClick={() => set({ shadows: false })}
              >
                Non
              </button>
            </div>
            <p className="muted small">
              Basse qualité et sans ombres : plus fluide sur un ordinateur
              modeste. S’applique au prochain niveau.
            </p>
          </>
        )}
        {tab === "game" && (
          <>
            <h4>AIDE EN JEU</h4>
            <div className="set-choice">
              <button
                type="button"
                className={draft.showHelp ? "on" : ""}
                onClick={() => set({ showHelp: true })}
              >
                Afficher les touches
              </button>
              <button
                type="button"
                className={!draft.showHelp ? "on" : ""}
                onClick={() => set({ showHelp: false })}
              >
                Masquer
              </button>
            </div>
            <h4>SAUVEGARDE</h4>
            <div className="set-choice">
              <button
                type="button"
                className="danger"
                onClick={() =>
                  confirm(
                    "Effacer toute la progression (niveaux, sabres, kobans) ?",
                  ) && onClearSave()
                }
              >
                Effacer la sauvegarde
              </button>
            </div>
          </>
        )}
        <div className="set-actions">
          <button
            type="button"
            className="btn-soft"
            onClick={() => {
              setSaved(false);
              setDraft(defaultSettings());
              audio.setVolume(defaultSettings().music);
            }}
          >
            Réinitialiser
          </button>
          <button type="button" className="btn-green" onClick={save}>
            Sauvegarder
          </button>
          {saved && <span className="ok">✓ Enregistré</span>}
        </div>
      </div>
    </Frame>
  );
}