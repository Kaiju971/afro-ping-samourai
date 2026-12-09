import type { ReactNode } from "react";
import { U } from "./common";
import "./hub.css";

// Écran à trois panneaux (maquettes Figma du Dojo et des Archives) : cartes à gauche, grande affiche au centre, cartes à droite.
// Fonds : public/ui/<theme>/bg_left.webp et bg_right.webp s'ils existent (sinon un dégradé).
export function HubLayout({ theme, left, right, legend, onBack }: { theme: "dojo" | "archives"; left: ReactNode; right: ReactNode; legend?: ReactNode; onBack: () => void }) {
  const hide = (e: React.SyntheticEvent<HTMLImageElement>) => { e.currentTarget.style.display = "none"; };
  return (
    <div className={`hub hub-${theme}`}>
      <div className="hub-side">
        <img className="hub-bg" src={U(`${theme}/bg_left.webp`)} alt="" onError={hide} />
        <div className="hub-panel">{left}</div>
      </div>
      <div className="hub-center">
        <img src={U(`${theme}/poster.webp`)} alt={theme} />
        {legend && <div className="hub-legend">{legend}</div>}
      </div>
      <div className="hub-side">
        <img className="hub-bg" src={U(`${theme}/bg_right.webp`)} alt="" onError={hide} />
        <div className="hub-panel">{right}</div>
      </div>
      <button className="hub-back" onClick={onBack}>B / ÉCHAP <b>RETOUR</b></button>
    </div>
  );
}

/** Page intérieure (une discipline, une section) : en-tête + contenu, par-dessus le décor flouté. */
export function SubPage({ theme, title, subtitle, right, onBack, children }: { theme: "dojo" | "archives"; title: string; subtitle?: string; right?: ReactNode; onBack: () => void; children: ReactNode }) {
  return (
    <div className={`hub sub hub-${theme}`}>
      <img className="sub-bg" src={U(`${theme}/poster.webp`)} alt="" />
      <header className="sub-head">
        <div><h2>{title}</h2>{subtitle && <p>{subtitle}</p>}</div>
        {right}
        <button className="hub-back inline" onClick={onBack}>B / ÉCHAP <b>RETOUR</b></button>
      </header>
      <div className="sub-body">{children}</div>
    </div>
  );
}
