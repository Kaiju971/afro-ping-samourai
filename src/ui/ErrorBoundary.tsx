// import { Component, type ReactNode } from 'react'

// // Filet de sécurité : si un écran plante, on affiche le message d'erreur au lieu d'une page blanche.
// export class ErrorBoundary extends Component<{ children: ReactNode; onBack?: () => void }, { err: Error | null }> {
//   state = { err: null as Error | null }
//   static getDerivedStateFromError(err: Error) { return { err } }
//   componentDidCatch(err: Error) { console.error('Erreur dans un écran :', err) }
//   render() {
//     const { err } = this.state
//     if (!err) return this.props.children
//     return (
//       <div style={{ position: 'absolute', inset: 0, zIndex: 50, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
//         gap: 12, background: 'rgba(10,6,14,.96)', padding: '5vw', textAlign: 'center', color: '#f4efe6' }}>
//         <h2>😵 Oups, cet écran a rencontré une erreur</h2>
//         <p>Envoie une capture de ce message pour que je corrige :</p>
//         <pre style={{ maxWidth: '90vw', maxHeight: '40vh', overflow: 'auto', textAlign: 'left', background: '#000', color: '#ff9a8a', padding: '14px 18px', borderRadius: 10, fontSize: 14, whiteSpace: 'pre-wrap' }}>
//           {String(err.message)}{'\n\n'}{(err.stack ?? '').split('\n').slice(1, 5).join('\n')}
//         </pre>
//         <div style={{ display: 'flex', gap: 10 }}>
//           {this.props.onBack && <button onClick={() => { this.setState({ err: null }); this.props.onBack!() }}>Retour au menu</button>}
//           <button onClick={() => location.reload()}>Recharger la page</button>
//         </div>
//       </div>
//     )
//   }
// }



import { Component, type ReactNode } from "react";

// Filet de sécurité : si un écran plante, on affiche le message d'erreur au lieu d'une page blanche.
export class ErrorBoundary extends Component<
  { children: ReactNode; onBack?: () => void },
  { err: Error | null }
> {
  state = { err: null as Error | null };
  static getDerivedStateFromError(err: Error) {
    return { err };
  }
  componentDidCatch(err: Error) {
    console.error("Erreur dans un écran :", err);
  }
  render() {
    const { err } = this.state;
    if (!err) return this.props.children;
    return (
      <div
        style={{
          position: "absolute",
          inset: 0,
          zIndex: 50,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          gap: 12,
          background: "rgba(10,6,14,.96)",
          padding: "5vw",
          textAlign: "center",
          color: "#f4efe6",
        }}
      >
        <h2>😵 Oups, cet écran a rencontré une erreur</h2>
        <p>Envoie une capture de ce message pour que je corrige :</p>
        <pre
          style={{
            maxWidth: "90vw",
            maxHeight: "40vh",
            overflow: "auto",
            textAlign: "left",
            background: "#000",
            color: "#ff9a8a",
            padding: "14px 18px",
            borderRadius: 10,
            fontSize: 14,
            whiteSpace: "pre-wrap",
          }}
        >
          {String(err.message)}
          {"\n\n"}
          {(err.stack ?? "").split("\n").slice(1, 5).join("\n")}
        </pre>
        <div style={{ display: "flex", gap: 10 }}>
          {this.props.onBack && (
            <button
              onClick={() => {
                this.setState({ err: null });
                this.props.onBack!();
              }}
            >
              Retour au menu
            </button>
          )}
          <button onClick={() => location.reload()}>Recharger la page</button>
        </div>
      </div>
    );
  }
}
