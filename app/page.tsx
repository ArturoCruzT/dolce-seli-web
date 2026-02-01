import { getPaquetesActivosOrdenados } from "@/lib/catalogo";
import Link from "next/link";

export default function HomePage() {
  const paquetes = getPaquetesActivosOrdenados();

  return (
    <main className="ds-page">
      <div className="ds-container">
        <header className="ds-hero">
          <h1 className="ds-title">
            <span className="ds-brand">Dolce Seli</span> 🍓
          </h1>

          <p className="ds-subtitle">
            Paquetes disponibles para pedidos diarios
          </p>
        </header>

        <section className="ds-grid" aria-label="Paquetes disponibles">
          {paquetes.map((p) => (
            <article key={p.id} className="ds-card">
              <div>
                <h2 className="ds-cardTitle">{p.nombre}</h2>
                <p className="ds-cardDesc">{p.descripcion}</p>
              </div>

              <div className="ds-priceRow">
                <span className="ds-price">💰 ${p.precioBase}</span>
                <span className="ds-chip">🍓 Fresco y al momento
</span>
              </div>

              <div className="ds-actions">
                <Link
                  href={`/pedido?paquete=${encodeURIComponent(p.id)}`}
                  className="ds-btn ds-btnPrimary"
                >
                  Pedir ahora
                </Link>

                {/* opcional: segundo botón (puedes quitarlo si no lo ocupas) */}
                <Link
                  href={`/pedido?paquete=${encodeURIComponent(p.id)}`}
                  className="ds-btn ds-btnGhost"
                >
                  Ver detalles
                </Link>
              </div>
            </article>
          ))}
        </section>
      </div>
    </main>
  );
}
