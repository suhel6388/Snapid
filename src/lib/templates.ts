export type Unit = "mm" | "in" | "px";

export interface PassportTemplate {
  id: string;
  name: string;
  country: string;
  category: "india" | "international" | "custom";
  width: number;
  height: number;
  unit: Unit;
  dpi: number;
  defaultBgColor: string;
  recommendedBgColors: string[];
  /** Head height percentage guidance (min..max of frame height) */
  headHeightRatio: [number, number];
  /** Eye line measured from top of frame (percentage 0..1) */
  eyeLineFromTop: number;
  /** Top crown margin from top of frame (percentage 0..1) */
  crownTopRatio: number;
  notes: string;
}

export interface PrintPaperPreset {
  id: string;
  name: string;
  widthMm: number;
  heightMm: number;
  description: string;
}

export const PASSPORT_TEMPLATES: PassportTemplate[] = [
  {
    id: "india-passport",
    name: "India Passport & Visa",
    country: "India",
    category: "india",
    width: 35,
    height: 45,
    unit: "mm",
    dpi: 300,
    defaultBgColor: "#FFFFFF",
    recommendedBgColors: ["#FFFFFF", "#F8FAFC", "#E0F2FE"],
    headHeightRatio: [0.62, 0.75],
    eyeLineFromTop: 0.44,
    crownTopRatio: 0.1,
    notes: "35 × 45 mm · Plain white/light background · 70–80% face coverage",
  },
  {
    id: "india-oci-visa",
    name: "India OCI / 2×2 Visa",
    country: "India",
    category: "india",
    width: 51,
    height: 51,
    unit: "mm",
    dpi: 300,
    defaultBgColor: "#FFFFFF",
    recommendedBgColors: ["#FFFFFF", "#F8FAFC"],
    headHeightRatio: [0.55, 0.69],
    eyeLineFromTop: 0.42,
    crownTopRatio: 0.12,
    notes: "51 × 51 mm (2 × 2 in) · Plain white background · Centered head",
  },
  {
    id: "india-pan",
    name: "India PAN Card",
    country: "India",
    category: "india",
    width: 25,
    height: 35,
    unit: "mm",
    dpi: 300,
    defaultBgColor: "#FFFFFF",
    recommendedBgColors: ["#FFFFFF", "#E0F2FE"],
    headHeightRatio: [0.6, 0.74],
    eyeLineFromTop: 0.44,
    crownTopRatio: 0.1,
    notes: "25 × 35 mm · NSDL / UTIITSL standard PAN photo size",
  },
  {
    id: "us-passport",
    name: "US Passport & Visa",
    country: "United States",
    category: "international",
    width: 2,
    height: 2,
    unit: "in",
    dpi: 300,
    defaultBgColor: "#FFFFFF",
    recommendedBgColors: ["#FFFFFF", "#F8FAFC"],
    headHeightRatio: [0.5, 0.69],
    eyeLineFromTop: 0.42,
    crownTopRatio: 0.12,
    notes: "2 × 2 in (51 × 51 mm) · Head 1–1.375 in · Plain white background",
  },
  {
    id: "uk-schengen",
    name: "UK / Schengen / EU",
    country: "Europe & UK",
    category: "international",
    width: 35,
    height: 45,
    unit: "mm",
    dpi: 300,
    defaultBgColor: "#F1F5F9",
    recommendedBgColors: ["#F1F5F9", "#E2E8F0", "#FFFFFF"],
    headHeightRatio: [0.64, 0.78],
    eyeLineFromTop: 0.43,
    crownTopRatio: 0.09,
    notes: "35 × 45 mm · Light grey or cream background · Neutral expression",
  },
  {
    id: "canada-passport",
    name: "Canada Passport",
    country: "Canada",
    category: "international",
    width: 50,
    height: 70,
    unit: "mm",
    dpi: 300,
    defaultBgColor: "#FFFFFF",
    recommendedBgColors: ["#FFFFFF", "#F8FAFC"],
    headHeightRatio: [0.44, 0.52],
    eyeLineFromTop: 0.45,
    crownTopRatio: 0.16,
    notes: "50 × 70 mm · Chin to crown 31–36 mm · Plain white background",
  },
  {
    id: "australia-passport",
    name: "Australia Passport",
    country: "Australia",
    category: "international",
    width: 35,
    height: 45,
    unit: "mm",
    dpi: 300,
    defaultBgColor: "#FFFFFF",
    recommendedBgColors: ["#FFFFFF", "#F1F5F9"],
    headHeightRatio: [0.71, 0.8],
    eyeLineFromTop: 0.42,
    crownTopRatio: 0.08,
    notes: "35 × 45 mm · Head 32–36 mm · Plain white or light grey",
  },
  {
    id: "china-visa",
    name: "China Passport / Visa",
    country: "China",
    category: "international",
    width: 33,
    height: 48,
    unit: "mm",
    dpi: 300,
    defaultBgColor: "#FFFFFF",
    recommendedBgColors: ["#FFFFFF", "#DBEAFE"],
    headHeightRatio: [0.58, 0.7],
    eyeLineFromTop: 0.42,
    crownTopRatio: 0.1,
    notes: "33 × 48 mm · Pure white background · Both ears visible",
  },
  {
    id: "japan-passport",
    name: "Japan Passport / Visa",
    country: "Japan",
    category: "international",
    width: 35,
    height: 45,
    unit: "mm",
    dpi: 300,
    defaultBgColor: "#FFFFFF",
    recommendedBgColors: ["#FFFFFF", "#DBEAFE"],
    headHeightRatio: [0.71, 0.8],
    eyeLineFromTop: 0.42,
    crownTopRatio: 0.09,
    notes: "35 × 45 mm · Plain light background · No shadows",
  },
  {
    id: "uae-visa",
    name: "UAE / GCC Visa",
    country: "UAE",
    category: "international",
    width: 43,
    height: 55,
    unit: "mm",
    dpi: 300,
    defaultBgColor: "#FFFFFF",
    recommendedBgColors: ["#FFFFFF", "#E0F2FE"],
    headHeightRatio: [0.65, 0.75],
    eyeLineFromTop: 0.43,
    crownTopRatio: 0.1,
    notes: "43 × 55 mm · White background · Frontal face view",
  },
  {
    id: "custom",
    name: "Custom Dimensions",
    country: "Custom",
    category: "custom",
    width: 35,
    height: 45,
    unit: "mm",
    dpi: 300,
    defaultBgColor: "#FFFFFF",
    recommendedBgColors: ["#FFFFFF", "#DBEAFE", "#E2E8F0"],
    headHeightRatio: [0.6, 0.75],
    eyeLineFromTop: 0.43,
    crownTopRatio: 0.1,
    notes: "Define custom width, height, unit (mm / in / px), and DPI",
  },
];

export const PRINT_PAPERS: PrintPaperPreset[] = [
  {
    id: "4x6",
    name: "4 × 6 in (Postcard)",
    widthMm: 101.6,
    heightMm: 152.4,
    description: "Standard lab photo print (101.6 × 152.4 mm)",
  },
  {
    id: "a4",
    name: "A4 Sheet",
    widthMm: 210,
    heightMm: 297,
    description: "Standard ISO office paper (210 × 297 mm)",
  },
  {
    id: "5x7",
    name: "5 × 7 in",
    widthMm: 127,
    heightMm: 177.8,
    description: "Medium photo print sheet (127 × 177.8 mm)",
  },
  {
    id: "letter",
    name: "US Letter",
    widthMm: 215.9,
    heightMm: 279.4,
    description: "North American standard (8.5 × 11 in)",
  },
];

export const BACKGROUND_SWATCHES = [
  { name: "Pure White", color: "#FFFFFF" },
  { name: "Studio Off-White", color: "#F8FAFC" },
  { name: "Light Grey", color: "#E2E8F0" },
  { name: "Passport Blue", color: "#DBEAFE" },
  { name: "Sky Blue", color: "#93C5FD" },
  { name: "Royal Blue", color: "#1D4ED8" },
  { name: "Crimson Red", color: "#DC2626" },
  { name: "Transparent", color: "transparent" },
] as const;

export function toMillimeters(value: number, unit: Unit, dpi: number): number {
  if (unit === "mm") return value;
  if (unit === "in") return value * 25.4;
  return (value / Math.max(dpi, 72)) * 25.4;
}

export function toPixels(value: number, unit: Unit, dpi: number): number {
  if (unit === "px") return Math.max(1, Math.round(value));
  const mm = toMillimeters(value, unit, dpi);
  return Math.max(1, Math.round((mm / 25.4) * dpi));
}

export function mmToPixels(mm: number, dpi: number): number {
  return Math.max(1, Math.round((mm / 25.4) * dpi));
}

export interface SheetPlacement {
  xPx: number;
  yPx: number;
  widthPx: number;
  heightPx: number;
}

export interface PrintSheetLayout {
  paperWidthPx: number;
  paperHeightPx: number;
  paperWidthMm: number;
  paperHeightMm: number;
  photoWidthPx: number;
  photoHeightPx: number;
  columns: number;
  rows: number;
  maxCopies: number;
  placements: SheetPlacement[];
}

export function computePrintSheetLayout(params: {
  paperWidthMm: number;
  paperHeightMm: number;
  landscape: boolean;
  photoWidthMm: number;
  photoHeightMm: number;
  dpi: number;
  marginMm: number;
  gapMm: number;
  requestedCopies: number;
}): PrintSheetLayout {
  const effectivePaperW = params.landscape ? params.paperHeightMm : params.paperWidthMm;
  const effectivePaperH = params.landscape ? params.paperWidthMm : params.paperHeightMm;

  const paperWidthPx = mmToPixels(effectivePaperW, params.dpi);
  const paperHeightPx = mmToPixels(effectivePaperH, params.dpi);
  const photoWidthPx = mmToPixels(params.photoWidthMm, params.dpi);
  const photoHeightPx = mmToPixels(params.photoHeightMm, params.dpi);
  const marginPx = mmToPixels(params.marginMm, params.dpi);
  const gapPx = mmToPixels(params.gapMm, params.dpi);

  const usableW = Math.max(0, paperWidthPx - marginPx * 2);
  const usableH = Math.max(0, paperHeightPx - marginPx * 2);

  const columns =
    usableW >= photoWidthPx
      ? Math.floor((usableW + gapPx) / (photoWidthPx + gapPx))
      : 0;
  const rows =
    usableH >= photoHeightPx
      ? Math.floor((usableH + gapPx) / (photoHeightPx + gapPx))
      : 0;

  const maxCopies = Math.max(0, columns * rows);
  const count = Math.min(Math.max(1, params.requestedCopies), maxCopies);

  const gridWidth = columns > 0 ? columns * photoWidthPx + (columns - 1) * gapPx : 0;
  const gridHeight = rows > 0 ? rows * photoHeightPx + (rows - 1) * gapPx : 0;

  const startX = Math.round((paperWidthPx - gridWidth) / 2);
  const startY = Math.round((paperHeightPx - gridHeight) / 2);

  const placements: SheetPlacement[] = [];
  for (let i = 0; i < count; i++) {
    const col = i % columns;
    const row = Math.floor(i / columns);
    placements.push({
      xPx: startX + col * (photoWidthPx + gapPx),
      yPx: startY + row * (photoHeightPx + gapPx),
      widthPx: photoWidthPx,
      heightPx: photoHeightPx,
    });
  }

  return {
    paperWidthPx,
    paperHeightPx,
    paperWidthMm: effectivePaperW,
    paperHeightMm: effectivePaperH,
    photoWidthPx,
    photoHeightPx,
    columns,
    rows,
    maxCopies,
    placements,
  };
}
