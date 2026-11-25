import type { Element } from "../game/jutsu";
import { ELEMENTS, TABS, type TechTab } from "../game/techniques";
import "./techBar.css";

// Barre des techniques en bas de l'écran : les onglets servent à changer de technique PENDANT le combat
// (touches 1 à 5). Ce qui est équipé se prépare avant, dans le menu PARCHEMIN.
export function TechBar({ tab, els, active, locked, cd }: { tab: TechTab; els: Element[]; active: Element[]; locked: TechTab[]; cd: number }) {
  return (
    <>
      {(tab === "ninjutsu" || tab === "special" || els.length > 0) && (
        <div className="tech-els" aria-label="Éléments choisis">
          {ELEMENTS.map((e) => {
            const on = els.includes(e.id), act = active.includes(e.id);
            return (
              <span key={e.id} className={"tech-el" + (on ? " on" : "") + (act ? " act" : "")} title={e.name}>
                <img src={e.img} alt={e.name} />
              </span>
            );
          })}
        </div>
      )}
      <nav className="tech-bar" aria-label="Techniques">
        {TABS.map((t, i) => (
          <div key={t.id} className={"tech-tab" + (t.id === tab ? " on" : "") + (locked.includes(t.id) ? " locked" : "")}>
            <small>{i + 1}</small>
            <span>{t.label}</span>
            {t.id === tab && cd > 0 && t.id !== "katana" && t.id !== "taijutsu" && <em>{cd} s</em>}
          </div>
        ))}
      </nav>
    </>
  );
}
