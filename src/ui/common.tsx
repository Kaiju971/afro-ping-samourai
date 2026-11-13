// import type { ReactNode } from 'react'

// export const U = (p: string) => `${import.meta.env.BASE_URL}ui/${p}`
// export const CARD = (id: number) => `${import.meta.env.BASE_URL}levels/level${String(id).padStart(2, '0')}.jpg`

// /** Cadre commun des sous-écrans : titre, rappel « B / ÉCHAP RETOUR », fond assombri. */
// export function Frame({ title, onBack, children }: { title: string; onBack: () => void; children: ReactNode }) {
//   return (
//     <div className="sub">
//       <div className="sub-title">{title}</div>
//       <button className="sub-back" onClick={onBack}>B / ÉCHAP&nbsp;&nbsp;&nbsp;RETOUR</button>
//       {children}
//     </div>
//   )
// }

// /** Objet présenté sur le piédestal, sous un cône de lumière. */
// export function Pedestal({ children }: { children: ReactNode }) {
//   return (
//     <div className="ped">
//       <div className="cone" />
//       <div className="item">{children}</div>
//       <img className="base" src={U('pedestal.webp')} alt="" />
//     </div>
//   )
// }

// export function ArrowBtn({ dir, onClick, disabled }: { dir: 'left' | 'right'; onClick: () => void; disabled?: boolean }) {
//   return (
//     <button className="arrow" onClick={onClick} disabled={disabled} aria-label={dir === 'left' ? 'Précédent' : 'Suivant'}>
//       <svg viewBox="0 0 100 100" style={{ transform: dir === 'left' ? 'scaleX(-1)' : undefined }}>
//         <path d="M8 36h42V14l42 36-42 36V64H8z" fill="#fff" />
//       </svg>
//     </button>
//   )
// }

// export function Dots({ count, index, onPick }: { count: number; index: number; onPick: (i: number) => void }) {
//   return (
//     <div className="dots">
//       {Array.from({ length: count }, (_, i) => (
//         <button key={i} className={'dot' + (i === index ? ' on' : '')} onClick={() => onPick(i)} aria-label={`Page ${i + 1}`} />
//       ))}
//     </div>
//   )
// }


import type { ReactNode } from "react";

export const U = (p: string) => `${import.meta.env.BASE_URL}ui/${p}`;
export const CARD = (id: number) =>
  `${import.meta.env.BASE_URL}levels/level${String(id).padStart(2, "0")}.jpg`;

/** Cadre commun des sous-écrans : titre, rappel « B / ÉCHAP RETOUR », fond assombri. */
export function Frame({
  title,
  onBack,
  children,
}: {
  title: string;
  onBack: () => void;
  children: ReactNode;
}) {
  return (
    <div className="sub">
      <div className="sub-title">{title}</div>
      <button className="sub-back" onClick={onBack}>
        B / ÉCHAP&nbsp;&nbsp;&nbsp;RETOUR
      </button>
      {children}
    </div>
  );
}

/** Objet présenté sur le piédestal, sous un cône de lumière. */
export function Pedestal({ children }: { children: ReactNode }) {
  return (
    <div className="ped">
      <div className="cone" />
      <div className="item">{children}</div>
      <img className="base" src={U("pedestal.webp")} alt="" />
    </div>
  );
}

export function ArrowBtn({
  dir,
  onClick,
  disabled,
}: {
  dir: "left" | "right";
  onClick: () => void;
  disabled?: boolean;
}) {
  return (
    <button
      className="arrow"
      onClick={onClick}
      disabled={disabled}
      aria-label={dir === "left" ? "Précédent" : "Suivant"}
    >
      <svg
        viewBox="0 0 100 100"
        style={{ transform: dir === "left" ? "scaleX(-1)" : undefined }}
      >
        <path d="M8 36h42V14l42 36-42 36V64H8z" fill="#fff" />
      </svg>
    </button>
  );
}

export function Dots({
  count,
  index,
  onPick,
}: {
  count: number;
  index: number;
  onPick: (i: number) => void;
}) {
  return (
    <div className="dots">
      {Array.from({ length: count }, (_, i) => (
        <button
          key={i}
          className={"dot" + (i === index ? " on" : "")}
          onClick={() => onPick(i)}
          aria-label={`Page ${i + 1}`}
        />
      ))}
    </div>
  );
}
