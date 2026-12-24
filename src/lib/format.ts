const nf = new Intl.NumberFormat("es-PY", { maximumFractionDigits: 0 });

/** Guaraníes: "Gs. 250.000" */
export const formatPYG = (n: number) => `Gs. ${nf.format(Math.round(n))}`;

export const DEPARTAMENTOS = [
  "Asunción (Capital)",
  "Central",
  "Alto Paraguay",
  "Alto Paraná",
  "Amambay",
  "Boquerón",
  "Caaguazú",
  "Caazapá",
  "Canindeyú",
  "Concepción",
  "Cordillera",
  "Guairá",
  "Itapúa",
  "Misiones",
  "Ñeembucú",
  "Paraguarí",
  "Presidente Hayes",
  "San Pedro",
];

export const waLink = (number: string, text: string) =>
  `https://wa.me/${number.replace(/\D/g, "")}?text=${encodeURIComponent(text)}`;
