export type ToppingCategory = "BASICO" | "PREMIUM";

export type Topping = {
  id: string;
  nombre: string;
  categoria: ToppingCategory;
  extra: number; // costo extra por elegir este topping (si aplica)
  activo: boolean;
  orden: number;
};

export type Paquete = {
  id: string;
  nombre: string;
  descripcion: string;
  precioBase: number;
  sizeId: string; // por ahora: 6oz
  toppingsIncluidos: number;
  activo: boolean;
  orden: number;
  tiempoPreparacionMin: number;
};

// Por ahora solo 6 oz (luego se agregan más desde admin/BD)
export const SIZES = [
  { id: "6oz", nombre: "6 oz", activo: true, orden: 1 },
] as const;

// Toppings (globales). Ajusta extras después si quieres.
export const TOPPINGS: Topping[] = [
  { id: "nueces", nombre: "Nueces", categoria: "BASICO", extra: 5, activo: true, orden: 1 },
  { id: "chocoreta", nombre: "Chocoreta", categoria: "BASICO", extra: 0, activo: true, orden: 2 },
  { id: "krankys", nombre: "Krankys", categoria: "BASICO", extra: 0, activo: true, orden: 3 },
  { id: "arroz_inflado", nombre: "Arroz inflado", categoria: "BASICO", extra: 0, activo: true, orden: 4 },
  { id: "chococrispis", nombre: "Choco Crispis", categoria: "BASICO", extra: 0, activo: true, orden: 5 },
  { id: "fruti_lupis", nombre: "Fruti Lupis", categoria: "BASICO", extra: 0, activo: true, orden: 6 },
  { id: "panditas", nombre: "Panditas", categoria: "BASICO", extra: 0, activo: true, orden: 7 },
  { id: "mini_bombon", nombre: "Mini bombón", categoria: "BASICO", extra: 0, activo: true, orden: 8 },
  { id: "coco_rallado", nombre: "Coco rallado", categoria: "BASICO", extra: 5, activo: true, orden: 9 },
  { id: "nueces", nombre: "Nueces", categoria: "PREMIUM", extra: 5, activo: false, orden: 1 },
];

// Paquetes (fase 1)
export const PAQUETES: Paquete[] = [
  {
    id: "seli_clasico",
    nombre: "Seli Clásico",
    descripcion: "Crema + fresa + topping tradicional",
    precioBase: 30,
    sizeId: "6oz",
    toppingsIncluidos: 1,
    activo: true,
    orden: 1,
    tiempoPreparacionMin: 5,
  },
  {
    id: "seli_doble",
    nombre: "Seli Doble",
    descripcion: "Crema + fresa + 2 toppings",
    precioBase: 35,
    sizeId: "6oz",
    toppingsIncluidos: 2,
    activo: true,
    orden: 2,
    tiempoPreparacionMin: 6,
  },
  {
    id: "combo_pareja",
    nombre: "Combo Pareja",
    descripcion: "2 vasos de 6 oz (2 toppings)",
    precioBase: 65,
    sizeId: "6oz",
    toppingsIncluidos: 2,
    activo: true,
    orden: 3,
    tiempoPreparacionMin: 8,
  },
  {
    id: "combo_familiar",
    nombre: "Combo Familiar",
    descripcion: "4 vasos 6 oz (1 topping)",
    precioBase: 110,
    sizeId: "6oz",
    toppingsIncluidos: 1,
    activo: true,
    orden: 4,
    tiempoPreparacionMin: 12,
  },
];

export function getPaquetesActivosOrdenados() {
  return [...PAQUETES].filter(p => p.activo).sort((a, b) => a.orden - b.orden);
}

export function getToppingsActivosOrdenados() {
  return [...TOPPINGS].filter(t => t.activo).sort((a, b) => a.orden - b.orden);
}
