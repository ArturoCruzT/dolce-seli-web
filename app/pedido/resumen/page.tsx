import { Suspense } from "react";
import ResumenClient from "./ResumenClient";

export default function Page() {
  return (
    <Suspense fallback={<ResumenSkeleton />}>
      <ResumenClient />
    </Suspense>
  );
}

function ResumenSkeleton() {
  return (
    <main className="ds-page">
      <div className="ds-container">
        <header className="ds-hero">
          <h1 className="ds-summaryTitle">Resumen 🍓</h1>
          <p className="ds-subtitle">Cargando tu pedido…</p>
        </header>

        <section className="ds-panel">
          <div className="ds-card" style={{ minHeight: 160 }} />
          <div className="ds-spacer-16" />
          <div className="ds-card" style={{ minHeight: 220 }} />
        </section>
      </div>
    </main>
  );
}
