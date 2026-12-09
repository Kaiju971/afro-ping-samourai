import { useEffect, useState } from "react";
import { HubLayout, SubPage } from "./HubLayout";
import { DISCIPLINES, MASTERY, SKILLS, effective, isMastered, loadDojo, prereqsMet, summary, train, validate, getSkill, type DisciplineId, type Mastery } from "../game/dojo";

const STEPS = ["Découverte", "Démonstration", "Entraînement", "Validation", "Acquisition"];
const doneSteps = (m: Mastery) => (m === "unknown" ? 0 : m === "discovered" ? 1 : m === "learning" ? 3 : 5);

// LE DOJO : on y apprend, une par une, les compétences découvertes pendant l'aventure.
export function Dojo({ back, testMode }: { back: () => void; testMode?: boolean }) {
  const [d, setD] = useState(loadDojo);
  const [page, setPage] = useState<DisciplineId | null>(null);
  const [sel, setSel] = useState<string | null>(null);
  const refresh = () => setD(loadDojo());

  // Échap / B : d'abord on revient au hall du Dojo, ensuite seulement au menu
  useEffect(() => {
    if (!page) return;
    const k = (e: KeyboardEvent) => { if (e.code === "Escape" || e.code === "KeyB") { e.stopImmediatePropagation(); setPage(null); setSel(null); } };
    window.addEventListener("keydown", k, true);
    return () => window.removeEventListener("keydown", k, true);
  }, [page]);

  const card = (id: DisciplineId) => {
    const disc = DISCIPLINES.find((x) => x.id === id)!;
    const s = summary(id, d), m = MASTERY[s.state];
    return (
      <button key={id} className={`dj-card st-${s.state}`} style={{ ["--c" as string]: m.color }} onClick={() => { setPage(id); setSel(null); }}>
        <span className="dj-name">{disc.name}</span>
        <span className="dj-prog"><i style={{ width: `${s.total ? (100 * s.mastered) / s.total : 0}%` }} /></span>
        <span className="dj-sub">{m.icon} {s.mastered}/{s.total} maîtrisées</span>
      </button>
    );
  };

  if (!page) {
    return (
      <HubLayout theme="dojo" onBack={back}
        left={DISCIPLINES.filter((x) => x.side === "left").map((x) => card(x.id))}
        right={DISCIPLINES.filter((x) => x.side === "right").map((x) => card(x.id))}
        legend={(["unknown", "discovered", "learning", "mastered"] as Mastery[]).map((k) => <span key={k}>{MASTERY[k].icon} {MASTERY[k].label}</span>)} />
    );
  }

  const disc = DISCIPLINES.find((x) => x.id === page)!;
  const list = SKILLS.filter((s) => s.discipline === page);
  const sum = summary(page, d);
  const cur = sel ? getSkill(sel) : null;
  const curState = cur ? effective(cur, d) : "unknown";

  return (
    <SubPage theme="dojo" title={disc.name} subtitle={`${disc.room} — ${disc.intro}`} onBack={() => { setPage(null); setSel(null); }}
      right={<div className="sub-sum">{sum.mastered}/{sum.total} maîtrisées</div>}>
      <div className="sk-list">
        {list.map((s, i) => {
          const st = effective(s, d), m = MASTERY[st];
          const head = s.group && s.group !== list[i - 1]?.group ? <h4 key={`g${s.group}`}>{s.group}</h4> : null;
          return (
            <span key={s.id} style={{ display: "contents" }}>
              {head}
              <button className={`sk-row${sel === s.id ? " on" : ""}${s.soon ? " soon" : ""}`} onClick={() => setSel(s.id)}>
                <span className="dot" style={{ background: m.color }}>{st === "unknown" ? "🔒" : ""}</span>
                <span className="nm">{s.soon ? `${s.name} (à venir)` : s.name}</span>
                <span className="lb" style={{ color: m.color }}>{m.label}</span>
              </button>
            </span>
          );
        })}
      </div>
      <div className="sk-detail">
        {!cur ? <p className="muted">Choisis une compétence pour voir son entraînement.</p> : (<>
          <h3>{cur.name}</h3>
          <p className="state" style={{ color: MASTERY[curState].color }}>{MASTERY[curState].icon} {MASTERY[curState].label}</p>
          <p>{cur.text}</p>
          <div className="steps">
            {STEPS.map((s, i) => <span key={s} className={i < doneSteps(curState) ? "done" : i === doneSteps(curState) ? "now" : ""}>{s}</span>)}
          </div>
          <p className="trial"><b>Épreuve de validation :</b> {cur.trial}</p>
          {cur.soon ? <p className="muted">Cette compétence n'est pas encore dans le jeu.</p>
            : curState === "unknown" ? <p className="muted">🔒 Compétence inconnue : {prereqsMet(cur, d) ? "elle sera révélée au fil de l'histoire (boss, parchemin, événement)." : "maîtrise d'abord la compétence précédente."}</p>
            : curState === "discovered" ? <button className="act" onClick={() => { train(cur.id); refresh(); }}>Commencer l'entraînement</button>
            : curState === "learning" ? (<>
              <p className="muted">L'épreuve en jeu arrive bientôt.</p>
              {testMode && <button className="act test" onClick={() => { validate(cur.id); refresh(); }}>✅ Valider l'épreuve (mode test)</button>}
            </>)
            : isMastered(curState) && <p className="ok">✓ Acquise : utilisable dans l'aventure.</p>}
        </>)}
      </div>
    </SubPage>
  );
}
