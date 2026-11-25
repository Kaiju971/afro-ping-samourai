import type { CSSProperties } from "react";
import { ELEMENT_NAMES, type JutsuDef } from "../game/jutsu";
import "./jutsuCutIn.css";

// Cinématique de lancement d'un jutsu (façon Akuma / Street Fighter) : barres noires, lignes de vitesse,
// kanji géants qui claquent à l'écran, nom du jutsu. L'écran est voilé mais le centre reste transparent :
// on continue de voir le combat pendant l'attaque.
export function JutsuCutIn({ jutsu, id }: { jutsu: JutsuDef | null; id: number }) {
  if (!jutsu) return null;
  const hex = (c: number) => "#" + c.toString(16).padStart(6, "0");
  return (
    <div className="cutin" key={id} style={{ "--c1": hex(jutsu.color), "--c2": hex(jutsu.color2) } as CSSProperties}>
      <div className="cutin-veil" />
      <div className="cutin-lines" />
      <div className="cutin-bar top" />
      <div className="cutin-bar bottom" />
      <div className="cutin-kanji" aria-hidden="true">
        {[...jutsu.kanji].map((ch, i) => (
          <span key={i} style={{ animationDelay: `${0.09 * i}s` }}>{ch}</span>
        ))}
      </div>
      <div className="cutin-romaji">{jutsu.romaji.toUpperCase()}</div>
      <div className="cutin-fr">{jutsu.fr}</div>
      <div className="cutin-elems">
        {jutsu.elements.map((e) => <span key={e}>{ELEMENT_NAMES[e]}</span>)}
      </div>
    </div>
  );
}
