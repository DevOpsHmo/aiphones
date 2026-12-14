export type PackageId = "luna" | "tierra" | "saturno";

export type RatePackage = {
  id: PackageId;
  name: string;
  tagline: string;
  monthlyFee: number;
  rate: number;
  minMinutes: number;
  /** Rate charged on every minute when usage stays below minMinutes; null bills minMinutes at `rate`. */
  underRate: number | null;
  concurrent: string;
  lines: string;
  voice: string;
};

export const PACKAGES: RatePackage[] = [
  {
    id: "luna",
    name: "Luna",
    tagline: "Sin mensualidad. Pagas solo lo que usas.",
    monthlyFee: 0,
    rate: 2,
    minMinutes: 0,
    underRate: null,
    concurrent: "Hasta 2 llamadas a la vez",
    lines: "1 número de teléfono",
    voice: "Voz genérica de Ai-Phones"
  },
  {
    id: "tierra",
    name: "Tierra",
    tagline: "Menor costo por minuto y voz personalizada.",
    monthlyFee: 1000,
    rate: 1.5,
    minMinutes: 1000,
    underRate: 2,
    concurrent: "Hasta 5 llamadas a la vez",
    lines: "2 números de teléfono",
    voice: "Personalizas lo que dice la IA"
  },
  {
    id: "saturno",
    name: "Saturno",
    tagline: "Sin límites, al precio más bajo.",
    monthlyFee: 3000,
    rate: 0.99,
    minMinutes: 3000,
    underRate: null,
    concurrent: "Llamadas simultáneas ilimitadas",
    lines: "Líneas de teléfono ilimitadas",
    voice: "Voz 100% personalizada: lo que dice y el tono"
  }
];

export function packageTerms(pack: RatePackage) {
  if (!pack.minMinutes) return "Sin mínimo mensual";
  const min = `Mínimo ${formatInt(pack.minMinutes)} min/mes`;
  return pack.underRate
    ? `${min}; si no se alcanza, cada minuto a ${formatRate(pack.underRate)}`
    : `${min} (se cobra el mínimo si no se alcanza)`;
}

export const INSTALL_FEE = 1500;
export const BILLING_DAYS = 30;
export const DEFAULT_CALL_MINUTES = 2;
export const CLABE = "127760021065535929";
export const CLABE_DISPLAY = "1277 6002 1065 5359 29";
export const WHATSAPP_E164 = "526623501632";
export const WHATSAPP_DISPLAY = "662 350 16 32";

export function usageCost(minutes: number, pack: RatePackage) {
  if (minutes >= pack.minMinutes) return minutes * pack.rate;
  if (pack.underRate !== null) return minutes * pack.underRate;
  return pack.minMinutes * pack.rate;
}

export function packageCost(minutes: number, pack: RatePackage) {
  return pack.monthlyFee + usageCost(minutes, pack);
}

export function recommendPackage(minutes: number): PackageId {
  let best = PACKAGES[0];
  let bestCost = packageCost(minutes, best);
  for (const pack of PACKAGES.slice(1)) {
    const cost = packageCost(minutes, pack);
    if (cost < bestCost) {
      best = pack;
      bestCost = cost;
    }
  }
  return best.id;
}

export function formatInt(value: number) {
  const n = Math.round(value);
  const sign = n < 0 ? "-" : "";
  const digits = String(Math.abs(n));
  const grouped = digits.replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  return `${sign}${grouped}`;
}

export function formatMxn(value: number) {
  const n = Math.round(value * 100) / 100;
  const [integer, fraction] = n.toFixed(2).split(".");
  const grouped = integer.replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  return `$${grouped}.${fraction} MXN`;
}

export function formatRate(rate: number) {
  return `$${rate.toFixed(2)} MXN/min`;
}
