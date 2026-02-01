"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
    getPaquetesActivosOrdenados,
    getToppingsActivosOrdenados,
} from "@/lib/catalogo";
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

import { Suspense } from "react";
import PedidoClient from "./PedidoClient";

export default function Page() {
  return (
    <Suspense fallback={<div style={{ padding: 24 }}>Cargando…</div>}>
      <PedidoClient />
    </Suspense>
  );
}
