"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { getPaquetesActivosOrdenados, getToppingsActivosOrdenados } from "@/lib/catalogo";
import { useEffect, useMemo, useState } from "react";

function vasosPorPaquete(paqueteId: string) {
    if (paqueteId === "combo_pareja") return 2;
    if (paqueteId === "combo_familiar") return 4;
    return 1;
}

type VasoConfig = {
    toppings: string[];
    chocolateLiquido: boolean;
    granillo: "chocolate" | "colores";
};
export default function PedidoClient() {
    const router = useRouter();
    const searchParams = useSearchParams();
    const paqueteId = searchParams.get("paquete");

    const paquetes = getPaquetesActivosOrdenados();
    const toppings = getToppingsActivosOrdenados();

    const paqueteSeleccionado = paqueteId
        ? paquetes.find((p) => p.id === paqueteId)
        : null;

    const [cantidad, setCantidad] = useState<number>(1);
    const [entrega, setEntrega] = useState<"recoger" | "domicilio">("recoger");
    const [vasos, setVasos] = useState<VasoConfig[]>([]);

    useEffect(() => {
        if (!paqueteSeleccionado) return;

        const totalVasos = vasosPorPaquete(paqueteSeleccionado.id) * cantidad;

        setVasos((prev) => {
            if (prev.length === totalVasos) return prev;

            const base: VasoConfig = {
                toppings: [],
                chocolateLiquido: true,
                granillo: "chocolate",
            };

            return Array.from({ length: totalVasos }, (_, i) => prev[i] ?? base);
        });
    }, [paqueteSeleccionado, cantidad]);

    const premiumExtra = useMemo(() => {
        const premiumSet = new Set(
            toppings.filter((t) => t.categoria === "PREMIUM").map((t) => t.id)
        );

        let totalPremium = 0;

        for (const vaso of vasos) {
            for (const toppingId of vaso.toppings) {
                if (premiumSet.has(toppingId)) {
                    const t = toppings.find((x) => x.id === toppingId);
                    totalPremium += t?.extra ?? 0;
                }
            }
        }
        return totalPremium;
    }, [toppings, vasos]);

    const total = useMemo(() => {
        if (!paqueteSeleccionado) return 0;
        const base = paqueteSeleccionado.precioBase * cantidad;
        return base + premiumExtra;
    }, [paqueteSeleccionado, cantidad, premiumExtra]);

    function validarToppingsPorVaso() {
        if (!paqueteSeleccionado) return { ok: false as const, index: 0 };
        const requeridos = paqueteSeleccionado.toppingsIncluidos;

        const idx = vasos.findIndex((v) => v.toppings.length !== requeridos);
        if (idx !== -1) return { ok: false as const, index: idx };

        return { ok: true as const };
    }

    function irAResumen() {
        if (!paqueteSeleccionado) return;

        const payload = {
            paqueteId: paqueteSeleccionado.id,
            cantidad,
            entrega,
            vasos,
            total,
        };

        const encoded = encodeURIComponent(JSON.stringify(payload));
        router.push(`/pedido/resumen?data=${encoded}`);
    }

    return (
        <main className="ds-page">
            <div className="ds-container">
                <header className="ds-hero">
                    <h1 className="ds-pageTitle">Pedido 🍓</h1>
                    <p className="ds-subtitle">
                        Configura tus vasos y termina tu pedido en segundos.
                    </p>
                </header>

                {!paqueteSeleccionado ? (
                    <section className="ds-panel">
                        <div className="ds-section">
                            <p className="ds-muted">Elige un paquete para continuar:</p>

                            <div className="ds-packageList">
                                {paquetes.map((p) => (
                                    <Link
                                        key={p.id}
                                        href={`/pedido?paquete=${encodeURIComponent(p.id)}`}
                                        className="ds-packageItem"
                                    >
                                        <article className="ds-card">
                                            <div className="ds-packageHeader">
                                                <div className="ds-packageName">{p.nombre}</div>
                                                <div className="ds-packageDesc">{p.descripcion}</div>
                                                <div className="ds-packageMeta">
                                                    <span className="ds-price">💰 ${p.precioBase}</span>
                                                    <span className="ds-chip">🍓 Fresco al momento</span>
                                                </div>
                                            </div>

                                            <div className="ds-actions">
                                                <span className="ds-btn ds-btnPrimary">Elegir paquete</span>
                                            </div>
                                        </article>
                                    </Link>
                                ))}
                            </div>
                        </div>

                        <div className="ds-spacer-8" />
                        <Link href="/" className="ds-linkBack">
                            ← Volver al inicio
                        </Link>
                    </section>
                ) : (
                    <section className="ds-panel">
                        <div className="ds-packageHeader">
                            <div className="ds-help">Paquete seleccionado</div>
                            <h2 className="ds-packageName">{paqueteSeleccionado.nombre}</h2>
                            <p className="ds-packageDesc">{paqueteSeleccionado.descripcion}</p>

                            <div className="ds-packageMeta">
                                <span className="ds-price">💰 ${paqueteSeleccionado.precioBase}</span>
                                <span className="ds-chip">🍓 Fresco al momento</span>
                            </div>
                        </div>

                        <form
                            className="ds-section"
                            onSubmit={(e) => {
                                e.preventDefault();

                                const valid = validarToppingsPorVaso();
                                if (!valid.ok) {
                                    const requeridos = paqueteSeleccionado.toppingsIncluidos;
                                    alert(
                                        `Faltan toppings en el Vaso ${valid.index + 1}. Debe tener ${requeridos}.`
                                    );
                                    return;
                                }

                                irAResumen();
                            }}
                        >
                            <div className="ds-inline">
                                <div className="ds-field">
                                    <div className="ds-field">
                                        <div className="ds-label">Cantidad</div>

                                        <div className="ds-stepper" role="group" aria-label="Cantidad de paquetes">
                                            <button
                                                type="button"
                                                className="ds-stepperBtn"
                                                onClick={() => setCantidad((c) => Math.max(1, c - 1))}
                                                disabled={cantidad <= 1}
                                                aria-label="Disminuir cantidad"
                                            >
                                                −
                                            </button>

                                            <div className="ds-stepperValue" aria-live="polite">
                                                {cantidad}
                                            </div>

                                            <button
                                                type="button"
                                                className="ds-stepperBtn"
                                                onClick={() => setCantidad((c) => c + 1)}
                                                aria-label="Aumentar cantidad"
                                            >
                                                +
                                            </button>
                                        </div>

                                        <div className="ds-stepperHint">
                                            Tip: si es combo, la cantidad multiplica los vasos.
                                        </div>
                                    </div>

                                    <div className="ds-help">
                                        Si es combo, la cantidad multiplica los vasos.
                                    </div>
                                </div>

                                <div className="ds-field">
                                    <div className="ds-label">Tipo de entrega</div>
                                    <select
                                        className="ds-select"
                                        value={entrega}
                                        onChange={(e) =>
                                            setEntrega(e.target.value === "domicilio" ? "domicilio" : "recoger")
                                        }
                                    >
                                        <option value="recoger">Recoger</option>
                                        <option value="domicilio">Envío a domicilio</option>
                                    </select>
                                    <div className="ds-help">
                                        El envío a domicilio puede tener costo extra en el resumen.
                                    </div>
                                </div>
                            </div>

                            <div className="ds-section">
                                <div className="ds-label">Configura tus vasos</div>
                                <div className="ds-help">
                                    Selecciona exactamente{" "}
                                    <b>{paqueteSeleccionado.toppingsIncluidos}</b> toppings por vaso.
                                    (⭐ Premium suma extra)
                                </div>

                                <div className="ds-cups">
                                    {vasos.map((vaso, idx) => {
                                        const maxIncluidos = paqueteSeleccionado.toppingsIncluidos;
                                        const faltan = Math.max(0, maxIncluidos - vaso.toppings.length);

                                        return (
                                            <article key={idx} className="ds-cupCard">
                                                <div className="ds-cupTitleRow">
                                                    <div className="ds-cupTitle">Vaso {idx + 1}</div>
                                                    <div className="ds-cupProgress">
                                                        {faltan > 0 ? `Faltan ${faltan}` : "Listo ✅"}
                                                    </div>
                                                </div>

                                                <div className="ds-options">
                                                    <label className="ds-check">
                                                        <input
                                                            type="checkbox"
                                                            checked={vaso.chocolateLiquido}
                                                            onChange={(e) => {
                                                                const checked = e.target.checked;
                                                                setVasos((prev) =>
                                                                    prev.map((v, i) =>
                                                                        i === idx ? { ...v, chocolateLiquido: checked } : v
                                                                    )
                                                                );
                                                            }}
                                                        />
                                                        <span className="ds-checkText">
                                                            Chocolate líquido <span className="ds-help">(incluido)</span>
                                                        </span>
                                                    </label>

                                                    <div className="ds-check" style={{ justifyContent: "space-between" }}>
                                                        <span className="ds-checkText">
                                                            Granillo <span className="ds-help">(incluido)</span>
                                                        </span>

                                                        <select
                                                            className="ds-select"
                                                            value={vaso.granillo}
                                                            onChange={(e) => {
                                                                const value =
                                                                    e.target.value === "colores" ? "colores" : "chocolate";
                                                                setVasos((prev) =>
                                                                    prev.map((v, i) =>
                                                                        i === idx ? { ...v, granillo: value } : v
                                                                    )
                                                                );
                                                            }}
                                                            style={{ maxWidth: 180 }}
                                                        >
                                                            <option value="chocolate">Chocolate</option>
                                                            <option value="colores">Colores</option>
                                                        </select>
                                                    </div>
                                                </div>

                                                <div className="ds-section" style={{ marginTop: 2 }}>
                                                    <div className="ds-label">Toppings</div>

                                                    <div className="ds-options">
                                                        {toppings.map((t) => {
                                                            const seleccionado = vaso.toppings.includes(t.id);
                                                            const disabled =
                                                                !seleccionado && vaso.toppings.length >= maxIncluidos;

                                                            return (
                                                                <label
                                                                    key={t.id}
                                                                    className={
                                                                        "ds-check" + (disabled ? " ds-checkDisabled" : "")
                                                                    }
                                                                >
                                                                    <input
                                                                        type="checkbox"
                                                                        checked={seleccionado}
                                                                        disabled={disabled}
                                                                        onChange={(e) => {
                                                                            const checked = e.target.checked;

                                                                            setVasos((prev) =>
                                                                                prev.map((v, i) => {
                                                                                    if (i !== idx) return v;

                                                                                    if (checked) {
                                                                                        if (v.toppings.length >= maxIncluidos) return v;
                                                                                        return { ...v, toppings: [...v.toppings, t.id] };
                                                                                    }

                                                                                    return {
                                                                                        ...v,
                                                                                        toppings: v.toppings.filter((x) => x !== t.id),
                                                                                    };
                                                                                })
                                                                            );
                                                                        }}
                                                                    />

                                                                    <span className="ds-checkText">
                                                                        {t.nombre}
                                                                        {t.categoria === "PREMIUM" && (
                                                                            <span className="ds-badgePremium">⭐ Premium</span>
                                                                        )}
                                                                    </span>
                                                                </label>
                                                            );
                                                        })}
                                                    </div>

                                                    <div className="ds-help">
                                                        Seleccionados: <b>{vaso.toppings.length}</b> / {maxIncluidos}
                                                    </div>
                                                </div>
                                            </article>
                                        );
                                    })}
                                </div>
                            </div>

                            <div className="ds-totalBar">
                                <div className="ds-totalRow">
                                    <div className="ds-totalLabel">Total</div>
                                    <div className="ds-totalValue">${total}</div>
                                </div>

                                <div className="ds-actionsRow">
                                    <button type="submit" className="ds-btn ds-btnPrimary">
                                        Continuar
                                    </button>

                                    <Link href="/" className="ds-linkBack">
                                        ← Volver
                                    </Link>
                                </div>

                                <div className="ds-help">
                                    Tip: si un vaso no está completo, te avisamos antes de continuar.
                                </div>
                            </div>
                        </form>
                    </section>
                )}
            </div>
        </main>
    );
}
