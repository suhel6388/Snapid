export interface PhotoBorderSettings {
  /** Whether the outside border is currently applied */
  enabled: boolean;
  /** Physical border thickness on each outer side, in millimeters */
  thicknessMm: number;
  /** Border stroke color (hex, defaults to pure black) */
  color: string;
}

export const BORDER_MIN_MM = 0.1;
export const BORDER_MAX_MM = 5.0;
export const BORDER_STEP_MM = 0.1;
export const DEFAULT_BORDER_COLOR = "#000000";
export const DEFAULT_BORDER_THICKNESS_MM = 0.5;

export const DEFAULT_BORDER_SETTINGS: PhotoBorderSettings = {
  enabled: false,
  thicknessMm: DEFAULT_BORDER_THICKNESS_MM,
  color: DEFAULT_BORDER_COLOR,
};

export interface BorderThicknessPreset {
  id: string;
  label: string;
  thicknessMm: number;
}

export const BORDER_THICKNESS_PRESETS: BorderThicknessPreset[] = [
  { id: "thin", label: "Thin", thicknessMm: 0.3 },
  { id: "standard", label: "Std", thicknessMm: 0.5 },
  { id: "medium", label: "Med", thicknessMm: 1.0 },
  { id: "bold", label: "Bold", thicknessMm: 1.5 },
];

export const BORDER_COLOR_SWATCHES = [
  { name: "Black", color: "#000000" },
  { name: "Charcoal", color: "#1F2937" },
  { name: "Slate", color: "#475569" },
  { name: "Light Grey", color: "#94A3B8" },
] as const;

/**
 * Clamps border thickness to [BORDER_MIN_MM, BORDER_MAX_MM] with 0.1 mm precision.
 */
export function normalizeBorderThicknessMm(value: number): number {
  if (!Number.isFinite(value)) return DEFAULT_BORDER_THICKNESS_MM;
  const clamped = Math.min(BORDER_MAX_MM, Math.max(BORDER_MIN_MM, value));
  return Number(clamped.toFixed(1));
}

/**
 * Returns the active physical border thickness in mm (0 when disabled).
 */
export function resolveEffectiveBorderMm(
  border: PhotoBorderSettings | null | undefined
): number {
  if (!border?.enabled) return 0;
  return normalizeBorderThicknessMm(border.thicknessMm);
}

/**
 * Converts physical border thickness (mm) to integer pixel width at the given DPI.
 * Returns 0 when disabled; guarantees at least 1 px when enabled.
 */
export function computeBorderWidthPx(
  border: PhotoBorderSettings | null | undefined,
  dpi: number
): number {
  const mm = resolveEffectiveBorderMm(border);
  if (mm <= 0) return 0;
  const safeDpi = Math.max(72, Number.isFinite(dpi) ? dpi : 300);
  return Math.max(1, Math.round((mm / 25.4) * safeDpi));
}

/**
 * Computes inner photo dimensions plus outer dimensions when an outside border is applied.
 * Using an outside border keeps 100% of the passport photo content uncropped.
 */
export function computeBorderedDimensions(params: {
  widthPx: number;
  heightPx: number;
  widthMm: number;
  heightMm: number;
  dpi: number;
  border?: PhotoBorderSettings | null;
}): {
  borderMm: number;
  borderPx: number;
  outerWidthPx: number;
  outerHeightPx: number;
  outerWidthMm: number;
  outerHeightMm: number;
} {
  const safeDpi = Math.max(72, Number.isFinite(params.dpi) ? params.dpi : 300);
  const borderPx = computeBorderWidthPx(params.border, safeDpi);
  const borderMm = borderPx > 0 ? resolveEffectiveBorderMm(params.border) : 0;
  // Use the exact pixel-equivalent mm for outer layout consistency so print sheets never clip/overlap
  const appliedMm = borderPx > 0 ? (borderPx / safeDpi) * 25.4 : 0;

  return {
    borderMm,
    borderPx,
    outerWidthPx: params.widthPx + borderPx * 2,
    outerHeightPx: params.heightPx + borderPx * 2,
    outerWidthMm: params.widthMm + appliedMm * 2,
    outerHeightMm: params.heightMm + appliedMm * 2,
  };
}

/**
 * Scales the physical outside border thickness (mm) into crisp canvas pixels
 * relative to the rendered passport frame width on screen.
 */
export function computePreviewBorderPx(
  border: PhotoBorderSettings | null | undefined,
  frameWidthPx: number,
  photoWidthMm: number
): number {
  const mm = resolveEffectiveBorderMm(border);
  if (mm <= 0 || frameWidthPx <= 0 || photoWidthMm <= 0) return 0;
  return Math.max(1, Math.round((mm / photoWidthMm) * frameWidthPx));
}

/**
 * Draws a razor-sharp solid outside border as four non-overlapping edge rectangles
 * around the inner photo rect, leaving the photo interior completely untouched
 * (safe for both opaque and transparent PNG passport photos).
 */
export function drawOutsideBorderRects(
  ctx: CanvasRenderingContext2D,
  innerX: number,
  innerY: number,
  innerW: number,
  innerH: number,
  borderPx: number,
  color: string
): void {
  if (borderPx <= 0) return;
  const outerX = innerX - borderPx;
  const outerY = innerY - borderPx;
  const outerW = innerW + borderPx * 2;

  ctx.save();
  ctx.fillStyle = color || DEFAULT_BORDER_COLOR;
  // Top strip (full outer width)
  ctx.fillRect(outerX, outerY, outerW, borderPx);
  // Bottom strip (full outer width)
  ctx.fillRect(outerX, innerY + innerH, outerW, borderPx);
  // Left strip (between top and bottom)
  ctx.fillRect(outerX, innerY, borderPx, innerH);
  // Right strip (between top and bottom)
  ctx.fillRect(innerX + innerW, innerY, borderPx, innerH);
  ctx.restore();
}
