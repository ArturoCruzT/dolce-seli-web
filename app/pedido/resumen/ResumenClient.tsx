"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { getPaquetesActivosOrdenados, getToppingsActivosOrdenados } from "@/lib/catalogo";
import { useMemo } from "react";

type VasoConfig = {
  toppings: string[];
  chocolateLiquido: boolean;
  granillo: "chocolate" | "colores";
};

type Payload = {
  paqueteId: string;
  cantidad: number;
  entrega: "recoger" | "domicilio";
  vasos: VasoConfig[];
  total: number;
};

export default function ResumenClient() {
  const searchParams = useSearchParams();
  const data = searchParams.get("data");

  const paquetes = getPaquetesActivosOrdenados();
  const toppings = getToppingsActivosOrdenados();

  const payload: Payload | null = useMemo(() => {
    if (!data) return null;
    try {
      return JSON.parse(decodeURIComponent(data));
    } catch {
      return null;
    }
  }, [data]);

  const paquete = payload ? paquetes.find((p) => p.id === payload.paqueteId) : null;

  function toppingName(id: string) {
    return toppings.find((t) => t.id === id)?.nombre ?? id;
  }

  function confirmarWhatsApp() {
    if (!payload || !paquete) return;

    let mensaje = `Hola 🍓✨ Quiero confirmar mi pedido en Dolce Seli:\n\n`;
    mensaje += `📦 Paquete: ${paquete.nombre}\n`;
    mensaje += `🔢 Cantidad: ${payload.cantidad}\n`;
    mensaje += `🚚 Entrega: ${payload.entrega === "domicilio" ? "Envío a domicilio" : "Recoger"}\n\n`;

    mensaje += `🥤 Configuración de vasos:\n`;

    payload.vasos.forEach((v, i) => {
      mensaje += `\nVaso ${i + 1}:\n`;
      mensaje += `- Chocolate líquido: ${v.chocolateLiquido ? "Sí" : "No"}\n`;
      mensaje += `- Granillo: ${v.granillo === "colores" ? "Colores" : "Chocolate"}\n`;
      mensaje += `- Toppings: ${v.toppings.length ? v.toppings.map(toppingName).join(", ") : "—"}\n`;
    });

    mensaje += `\n💰 Total: $${payload.total}\n\n`;
    mensaje += `📍 Me ayudan a confirmar ubicación y disponibilidad. Gracias 😊`;

    const phone = "5217221645362";
    const url = `https://wa.me/${phone}?text=${encodeURIComponent(mensaje)}`;
    window.open(url, "_blank");
  }

  if (!payload || !paquete) {
    return (
      <main className="ds-page">
        <div className="ds-container">
          <header className="ds-hero">
            <h1 className="ds-summaryTitle">Resumen</h1>
            <p className="ds-subtitle">No se pudo cargar el resumen del pedido.</p>
          </header>

          <Link href="/pedido" className="ds-linkBack">
            ← Volver a pedido
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="ds-page">
      <div className="ds-container">
        <header className="ds-hero">
          <h1 className="ds-summaryTitle">Resumen 🍓</h1>
          <p className="ds-subtitle">Revisa tu pedido y confírmalo por WhatsApp.</p>
        </header>

        <section className="ds-panel ds-summaryCard">
          <div className="ds-packageHeader">
            <h2 className="ds-packageName">{paquete.nombre}</h2>
            <p className="ds-packageDesc">{paquete.descripcion}</p>

            <div className="ds-packageMeta">
              <span className="ds-price">💰 ${paquete.precioBase}</span>
              <span className="ds-chip">🍓 Fresco al momento</span>
            </div>
          </div>

          <div className="ds-kv">
            <div className="ds-kvRow">
              <div className="ds-kvKey">Cantidad</div>
              <div className="ds-kvVal">{payload.cantidad}</div>
            </div>

            <div className="ds-kvRow">
              <div className="ds-kvKey">Entrega</div>
              <div className="ds-kvVal">
                {payload.entrega === "domicilio" ? "Envío a domicilio" : "Recoger"}
              </div>
            </div>
          </div>

          <div className="ds-divider">
            <div className="ds-totalRow">
              <div className="ds-totalLabel">Total</div>
              <div className="ds-totalValue">${payload.total}</div>
            </div>

            <p className="ds-note">
              Nota: el costo de envío puede variar ligeramente según tu ubicación. Te contactaremos para confirmarlo.
            </p>
          </div>

          <div className="ds-divider">
            <div className="ds-label">Vasos</div>

            <div className="ds-cupList">
              {payload.vasos.map((v, i) => (
                <article key={i} className="ds-cupItem">
                  <div className="ds-cupItemTop">
                    <div className="ds-cupItemTitle">Vaso {i + 1}</div>
                    <span className="ds-pill">🥤 {v.toppings.length} toppings</span>
                  </div>

                  <div className="ds-lines">
                    <div className="ds-line">
                      <b>Chocolate líquido</b>
                      <span>{v.chocolateLiquido ? "Sí" : "No"}</span>
                    </div>

                    <div className="ds-line">
                      <b>Granillo</b>
                      <span>{v.granillo === "colores" ? "Colores" : "Chocolate"}</span>
                    </div>

                    <div className="ds-line">
                      <b>Toppings</b>
                      <span>{v.toppings.length ? v.toppings.map(toppingName).join(", ") : "—"}</span>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </div>

          <div className="ds-stickyBar">
            <div className="ds-stickyTop">
              <div className="ds-totalLabel">Total</div>
              <div className="ds-totalValue">${payload.total}</div>
            </div>

            <button type="button" className="ds-btn ds-btnWhats ds-whatsBtn" onClick={confirmarWhatsApp}>
              Confirmar por WhatsApp
            </button>

            <div className="ds-actionsRow">
              <Link
                href={`/pedido?paquete=${encodeURIComponent(payload.paqueteId)}`}
                className="ds-linkBack"
              >
                ← Editar pedido
              </Link>

              <Link href="/" className="ds-linkBack">
                Inicio
              </Link>
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}
