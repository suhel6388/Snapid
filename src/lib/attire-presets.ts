export type AttirePresetId =
  | "navy-suit-tie"
  | "charcoal-suit-tie"
  | "black-suit-tie"
  | "white-dress-shirt"
  | "womens-navy-blazer"
  | "womens-charcoal-blazer"
  | "open-collar-blazer"
  | "black-turtleneck";

export interface AttirePreset {
  id: AttirePresetId;
  name: string;
  shortName: string;
  category: "mens" | "womens" | "unisex";
  hasJacket: boolean;
  hasTie: boolean;
  necklineStyle: "tie-collar" | "open-collar" | "v-blouse" | "turtleneck";
  defaultSuitColor: string;
  defaultShirtColor: string;
  defaultTieColor: string;
  description: string;
}

export const ATTIRE_PRESETS: AttirePreset[] = [
  {
    id: "navy-suit-tie",
    name: "Classic Navy Suit & Tie",
    shortName: "Navy Suit",
    category: "mens",
    hasJacket: true,
    hasTie: true,
    necklineStyle: "tie-collar",
    defaultSuitColor: "#1B2845",
    defaultShirtColor: "#F8FAFC",
    defaultTieColor: "#7F1D1D",
    description: "Tailored navy blazer, crisp white dress shirt, and silk tie.",
  },
  {
    id: "charcoal-suit-tie",
    name: "Charcoal Business Suit",
    shortName: "Charcoal Suit",
    category: "mens",
    hasJacket: true,
    hasTie: true,
    necklineStyle: "tie-collar",
    defaultSuitColor: "#272A33",
    defaultShirtColor: "#F8FAFC",
    defaultTieColor: "#1E3A5F",
    description: "Executive charcoal grey suit with deep navy silk tie.",
  },
  {
    id: "black-suit-tie",
    name: "Formal Black Suit & Tie",
    shortName: "Black Suit",
    category: "mens",
    hasJacket: true,
    hasTie: true,
    necklineStyle: "tie-collar",
    defaultSuitColor: "#15171C",
    defaultShirtColor: "#FFFFFF",
    defaultTieColor: "#1F2937",
    description: "Jet black formal suit ideal for official visas and IDs.",
  },
  {
    id: "white-dress-shirt",
    name: "Crisp White Dress Shirt",
    shortName: "White Shirt",
    category: "unisex",
    hasJacket: false,
    hasTie: false,
    necklineStyle: "open-collar",
    defaultSuitColor: "#1E293B",
    defaultShirtColor: "#F8FAFC",
    defaultTieColor: "#1E3A5F",
    description: "Clean collared button-down shirt without outer jacket.",
  },
  {
    id: "womens-navy-blazer",
    name: "Women's Navy Blazer",
    shortName: "Navy Blazer",
    category: "womens",
    hasJacket: true,
    hasTie: false,
    necklineStyle: "v-blouse",
    defaultSuitColor: "#1C2942",
    defaultShirtColor: "#F8FAFC",
    defaultTieColor: "#1E3A5F",
    description: "Structured tailored blazer paired with an open white blouse.",
  },
  {
    id: "womens-charcoal-blazer",
    name: "Women's Charcoal Jacket",
    shortName: "Charcoal Blazer",
    category: "womens",
    hasJacket: true,
    hasTie: false,
    necklineStyle: "v-blouse",
    defaultSuitColor: "#2C303A",
    defaultShirtColor: "#F5F3EE",
    defaultTieColor: "#1E3A5F",
    description: "Modern dark charcoal studio blazer with soft ivory blouse.",
  },
  {
    id: "open-collar-blazer",
    name: "Executive Open-Collar Blazer",
    shortName: "Open Blazer",
    category: "unisex",
    hasJacket: true,
    hasTie: false,
    necklineStyle: "open-collar",
    defaultSuitColor: "#1E2433",
    defaultShirtColor: "#F8FAFC",
    defaultTieColor: "#334155",
    description: "Smart-formal dark blazer with relaxed open dress collar.",
  },
  {
    id: "black-turtleneck",
    name: "Studio Black Turtleneck",
    shortName: "Turtleneck",
    category: "unisex",
    hasJacket: false,
    hasTie: false,
    necklineStyle: "turtleneck",
    defaultSuitColor: "#18191E",
    defaultShirtColor: "#18191E",
    defaultTieColor: "#18191E",
    description: "Minimalist matte-black high-neck studio sweater.",
  },
];

export function getAttirePreset(id: AttirePresetId): AttirePreset {
  return ATTIRE_PRESETS.find((p) => p.id === id) ?? ATTIRE_PRESETS[0];
}

function adjustHexColor(hex: string, delta: number): string {
  const clean = hex.replace("#", "");
  if (clean.length !== 6) return hex;
  const r = Math.min(255, Math.max(0, parseInt(clean.slice(0, 2), 16) + delta));
  const g = Math.min(255, Math.max(0, parseInt(clean.slice(2, 4), 16) + delta));
  const b = Math.min(255, Math.max(0, parseInt(clean.slice(4, 6), 16) + delta));
  return `rgb(${r}, ${g}, ${b})`;
}

/**
 * Renders a crisp, high-DPI procedural formal outfit onto a dedicated canvas.
 * The collar/neck base anchor sits at (width * 0.5, height * 0.14).
 */
export function renderAttireToCanvas(params: {
  presetId: AttirePresetId;
  width: number;
  height: number;
  suitColor?: string;
  shirtColor?: string;
  tieColor?: string;
}): HTMLCanvasElement {
  const { presetId, width, height } = params;
  const preset = getAttirePreset(presetId);
  const suitColor = params.suitColor || preset.defaultSuitColor;
  const shirtColor = params.shirtColor || preset.defaultShirtColor;
  const tieColor = params.tieColor || preset.defaultTieColor;

  const w = Math.max(64, Math.round(width));
  const h = Math.max(64, Math.round(height));
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");
  if (!ctx) return canvas;

  const cx = w * 0.5;
  const neckY = h * 0.14;
  const neckHalf = w * 0.115;
  const shoulderOutX = w * 0.455;
  const shoulderDropY = h * 0.34;
  const sleeveOutX = w * 0.49;

  // Helper to trace the outer garment silhouette (shoulders + torso)
  const traceTorsoPath = () => {
    ctx.beginPath();
    ctx.moveTo(cx - neckHalf * 1.15, neckY);
    ctx.bezierCurveTo(
      cx - w * 0.24,
      neckY + h * 0.04,
      cx - shoulderOutX * 0.92,
      neckY + h * 0.08,
      cx - shoulderOutX,
      shoulderDropY
    );
    ctx.quadraticCurveTo(
      cx - sleeveOutX,
      h * 0.52,
      cx - sleeveOutX * 0.96,
      h * 1.02
    );
    ctx.lineTo(cx + sleeveOutX * 0.96, h * 1.02);
    ctx.quadraticCurveTo(
      cx + sleeveOutX,
      h * 0.52,
      cx + shoulderOutX,
      shoulderDropY
    );
    ctx.bezierCurveTo(
      cx + shoulderOutX * 0.92,
      neckY + h * 0.08,
      cx + w * 0.24,
      neckY + h * 0.04,
      cx + neckHalf * 1.15,
      neckY
    );
    // Curved back collar scoop
    ctx.quadraticCurveTo(cx, neckY + h * 0.06, cx - neckHalf * 1.15, neckY);
    ctx.closePath();
  };

  // 1. Turtleneck special garment
  if (preset.necklineStyle === "turtleneck") {
    const grad = ctx.createLinearGradient(0, neckY - h * 0.08, 0, h);
    grad.addColorStop(0, adjustHexColor(suitColor, 18));
    grad.addColorStop(0.28, suitColor);
    grad.addColorStop(1, adjustHexColor(suitColor, -14));

    ctx.save();
    traceTorsoPath();
    ctx.fillStyle = grad;
    ctx.fill();

    // High collar band around neck
    ctx.beginPath();
    ctx.moveTo(cx - neckHalf * 1.05, neckY - h * 0.07);
    ctx.quadraticCurveTo(cx, neckY - h * 0.02, cx + neckHalf * 1.05, neckY - h * 0.07);
    ctx.lineTo(cx + neckHalf * 1.22, neckY + h * 0.08);
    ctx.quadraticCurveTo(cx, neckY + h * 0.14, cx - neckHalf * 1.22, neckY + h * 0.08);
    ctx.closePath();
    const collarGrad = ctx.createLinearGradient(cx - neckHalf, 0, cx + neckHalf, 0);
    collarGrad.addColorStop(0, adjustHexColor(suitColor, -10));
    collarGrad.addColorStop(0.5, adjustHexColor(suitColor, 22));
    collarGrad.addColorStop(1, adjustHexColor(suitColor, -10));
    ctx.fillStyle = collarGrad;
    ctx.fill();

    // Subtle fold crease at bottom of turtleneck collar
    ctx.strokeStyle = "rgba(0,0,0,0.35)";
    ctx.lineWidth = Math.max(1.5, w * 0.004);
    ctx.beginPath();
    ctx.moveTo(cx - neckHalf * 1.2, neckY + h * 0.078);
    ctx.quadraticCurveTo(cx, neckY + h * 0.135, cx + neckHalf * 1.2, neckY + h * 0.078);
    ctx.stroke();
    ctx.restore();
    return canvas;
  }

  // 2. Base Shirt / Blouse layer
  ctx.save();
  traceTorsoPath();
  const shirtGrad = ctx.createLinearGradient(0, neckY, 0, h);
  shirtGrad.addColorStop(0, adjustHexColor(shirtColor, 4));
  shirtGrad.addColorStop(0.5, shirtColor);
  shirtGrad.addColorStop(1, adjustHexColor(shirtColor, -16));
  ctx.fillStyle = shirtGrad;
  ctx.fill();

  // Subtle side shading on shirt torso if worn without jacket
  if (!preset.hasJacket) {
    const sideShade = ctx.createLinearGradient(cx - sleeveOutX, 0, cx + sleeveOutX, 0);
    sideShade.addColorStop(0, "rgba(0,0,0,0.16)");
    sideShade.addColorStop(0.22, "rgba(0,0,0,0)");
    sideShade.addColorStop(0.78, "rgba(0,0,0,0)");
    sideShade.addColorStop(1, "rgba(0,0,0,0.16)");
    ctx.fillStyle = sideShade;
    ctx.fill();

    // Shirt shoulder seam & placket
    ctx.strokeStyle = "rgba(15, 23, 42, 0.12)";
    ctx.lineWidth = Math.max(1, w * 0.0025);
    ctx.beginPath();
    ctx.moveTo(cx, neckY + h * 0.16);
    ctx.lineTo(cx, h);
    ctx.stroke();

    // Small dress-shirt buttons
    for (let i = 0; i < 4; i++) {
      const by = neckY + h * (0.24 + i * 0.14);
      ctx.beginPath();
      ctx.arc(cx, by, Math.max(2, w * 0.0065), 0, Math.PI * 2);
      ctx.fillStyle = adjustHexColor(shirtColor, -28);
      ctx.fill();
    }
  }
  ctx.restore();

  // 3. Tie (if enabled)
  if (preset.hasTie) {
    ctx.save();
    const knotTopY = neckY + h * 0.065;
    const knotBotY = neckY + h * 0.155;

    // Tie blade shadow
    ctx.fillStyle = "rgba(0,0,0,0.22)";
    ctx.beginPath();
    ctx.moveTo(cx - w * 0.025, knotBotY);
    ctx.lineTo(cx + w * 0.029, knotBotY);
    ctx.lineTo(cx + w * 0.056, h * 0.92);
    ctx.lineTo(cx + 2, h * 1.02);
    ctx.lineTo(cx - w * 0.052, h * 0.92);
    ctx.closePath();
    ctx.fill();

    // Tie blade
    const tieGrad = ctx.createLinearGradient(cx - w * 0.05, knotBotY, cx + w * 0.05, h * 0.9);
    tieGrad.addColorStop(0, adjustHexColor(tieColor, 18));
    tieGrad.addColorStop(0.5, tieColor);
    tieGrad.addColorStop(1, adjustHexColor(tieColor, -22));
    ctx.fillStyle = tieGrad;
    ctx.beginPath();
    ctx.moveTo(cx - w * 0.024, knotBotY);
    ctx.lineTo(cx + w * 0.024, knotBotY);
    ctx.lineTo(cx + w * 0.052, h * 0.92);
    ctx.lineTo(cx, h * 1.02);
    ctx.lineTo(cx - w * 0.052, h * 0.92);
    ctx.closePath();
    ctx.fill();

    // Subtle silk sheen stripes on tie
    ctx.save();
    ctx.clip();
    ctx.strokeStyle = "rgba(255,255,255,0.08)";
    ctx.lineWidth = Math.max(2, w * 0.008);
    for (let y = knotBotY; y < h * 1.1; y += w * 0.036) {
      ctx.beginPath();
      ctx.moveTo(cx - w * 0.08, y);
      ctx.lineTo(cx + w * 0.08, y - w * 0.05);
      ctx.stroke();
    }
    ctx.restore();

    // Tie Windsor knot
    const knotGrad = ctx.createLinearGradient(cx - w * 0.04, knotTopY, cx + w * 0.04, knotBotY);
    knotGrad.addColorStop(0, adjustHexColor(tieColor, 26));
    knotGrad.addColorStop(1, adjustHexColor(tieColor, -12));
    ctx.fillStyle = knotGrad;
    ctx.beginPath();
    ctx.moveTo(cx - w * 0.044, knotTopY);
    ctx.quadraticCurveTo(cx, knotTopY - h * 0.015, cx + w * 0.044, knotTopY);
    ctx.lineTo(cx + w * 0.026, knotBotY);
    ctx.quadraticCurveTo(cx, knotBotY + h * 0.015, cx - w * 0.026, knotBotY);
    ctx.closePath();
    ctx.fill();

    ctx.strokeStyle = "rgba(0,0,0,0.28)";
    ctx.lineWidth = Math.max(1, w * 0.0025);
    ctx.stroke();
    ctx.restore();
  }

  // 4. Shirt Collar Flaps
  ctx.save();
  const drawCollarFlap = (side: -1 | 1) => {
    const innerTopX = cx + side * neckHalf * 0.92;
    const innerTopY = neckY + h * 0.015;
    const outerMidX = cx + side * neckHalf * 1.24;
    const outerMidY = neckY + h * 0.145;
    const tipX =
      preset.necklineStyle === "tie-collar"
        ? cx + side * w * 0.042
        : cx + side * w * 0.075;
    const tipY =
      preset.necklineStyle === "tie-collar"
        ? neckY + h * 0.185
        : neckY + h * 0.21;
    const centerJoinX =
      preset.necklineStyle === "tie-collar"
        ? cx + side * w * 0.022
        : cx + side * w * 0.005;
    const centerJoinY =
      preset.necklineStyle === "tie-collar"
        ? neckY + h * 0.105
        : neckY + h * 0.165;

    if (preset.necklineStyle === "v-blouse") {
      // Smooth clean V-neck blouse edge rather than crisp pointed men's collar
      ctx.beginPath();
      ctx.moveTo(cx - neckHalf * 1.1, neckY);
      ctx.quadraticCurveTo(cx, neckY + h * 0.34, cx + neckHalf * 1.1, neckY);
      ctx.strokeStyle = "rgba(15, 23, 42, 0.15)";
      ctx.lineWidth = Math.max(1.5, w * 0.0035);
      ctx.stroke();
      return;
    }

    // Flap drop shadow
    ctx.fillStyle = "rgba(0,0,0,0.16)";
    ctx.beginPath();
    ctx.moveTo(innerTopX, innerTopY + h * 0.008);
    ctx.lineTo(outerMidX + side * w * 0.005, outerMidY + h * 0.01);
    ctx.lineTo(tipX, tipY + h * 0.012);
    ctx.lineTo(centerJoinX, centerJoinY + h * 0.01);
    ctx.closePath();
    ctx.fill();

    // Flap body
    const flapGrad = ctx.createLinearGradient(innerTopX, innerTopY, tipX, tipY);
    flapGrad.addColorStop(0, adjustHexColor(shirtColor, -6));
    flapGrad.addColorStop(0.5, adjustHexColor(shirtColor, 8));
    flapGrad.addColorStop(1, shirtColor);
    ctx.fillStyle = flapGrad;
    ctx.beginPath();
    ctx.moveTo(innerTopX, innerTopY);
    ctx.lineTo(outerMidX, outerMidY);
    ctx.lineTo(tipX, tipY);
    ctx.lineTo(centerJoinX, centerJoinY);
    ctx.closePath();
    ctx.fill();

    ctx.strokeStyle = "rgba(15, 23, 42, 0.14)";
    ctx.lineWidth = Math.max(1, w * 0.0022);
    ctx.stroke();
  };

  drawCollarFlap(-1);
  if (preset.necklineStyle !== "v-blouse") {
    drawCollarFlap(1);
  }
  ctx.restore();

  // 5. Outer Suit / Blazer Jacket
  if (preset.hasJacket) {
    ctx.save();
    const vApexY =
      preset.necklineStyle === "v-blouse" ? h * 0.66 : h * 0.62;

    const drawJacketHalf = (side: -1 | 1) => {
      const neckJoinX = cx + side * neckHalf * 1.18;
      const lapelInnerTopX = cx + side * w * 0.13;
      const lapelOuterPeakX = cx + side * w * 0.215;
      const lapelOuterPeakY = neckY + h * 0.27;
      const notchInX = cx + side * w * 0.165;
      const notchInY = neckY + h * 0.29;
      const lapelMidX = cx + side * w * 0.195;
      const lapelMidY = neckY + h * 0.34;
      const vJoinX = cx;
      const vJoinY = vApexY;

      // Main jacket body panel
      ctx.beginPath();
      ctx.moveTo(neckJoinX, neckY);
      ctx.bezierCurveTo(
        cx + side * w * 0.24,
        neckY + h * 0.04,
        cx + side * shoulderOutX * 0.92,
        neckY + h * 0.08,
        cx + side * shoulderOutX,
        shoulderDropY
      );
      ctx.quadraticCurveTo(
        cx + side * sleeveOutX,
        h * 0.52,
        cx + side * sleeveOutX * 0.96,
        h * 1.02
      );
      ctx.lineTo(vJoinX, h * 1.02);
      ctx.lineTo(vJoinX, vJoinY);
      ctx.quadraticCurveTo(
        cx + side * w * 0.095,
        h * 0.42,
        lapelInnerTopX,
        neckY + h * 0.015
      );
      ctx.closePath();

      const jacketGrad = ctx.createLinearGradient(0, neckY, 0, h);
      jacketGrad.addColorStop(0, adjustHexColor(suitColor, 14));
      jacketGrad.addColorStop(0.32, suitColor);
      jacketGrad.addColorStop(1, adjustHexColor(suitColor, -14));
      ctx.fillStyle = jacketGrad;
      ctx.fill();

      // Subtle studio top-shoulder rim light
      ctx.strokeStyle = "rgba(255,255,255,0.08)";
      ctx.lineWidth = Math.max(1.5, w * 0.004);
      ctx.beginPath();
      ctx.moveTo(neckJoinX, neckY + h * 0.004);
      ctx.bezierCurveTo(
        cx + side * w * 0.24,
        neckY + h * 0.044,
        cx + side * shoulderOutX * 0.92,
        neckY + h * 0.084,
        cx + side * shoulderOutX,
        shoulderDropY
      );
      ctx.stroke();

      // Lapel fold shadow onto jacket
      ctx.fillStyle = "rgba(0,0,0,0.22)";
      ctx.beginPath();
      ctx.moveTo(lapelInnerTopX, neckY + h * 0.02);
      ctx.lineTo(lapelOuterPeakX + side * w * 0.008, lapelOuterPeakY + h * 0.008);
      ctx.lineTo(notchInX + side * w * 0.006, notchInY + h * 0.008);
      ctx.lineTo(lapelMidX + side * w * 0.008, lapelMidY + h * 0.008);
      ctx.lineTo(vJoinX, vJoinY + h * 0.012);
      ctx.quadraticCurveTo(
        cx + side * w * 0.095,
        h * 0.42,
        lapelInnerTopX,
        neckY + h * 0.02
      );
      ctx.closePath();
      ctx.fill();

      // Notched Lapel face
      const lapelGrad = ctx.createLinearGradient(
        lapelInnerTopX,
        neckY,
        lapelMidX,
        vJoinY
      );
      lapelGrad.addColorStop(0, adjustHexColor(suitColor, 22));
      lapelGrad.addColorStop(1, adjustHexColor(suitColor, 4));
      ctx.fillStyle = lapelGrad;
      ctx.beginPath();
      ctx.moveTo(lapelInnerTopX, neckY + h * 0.015);
      ctx.lineTo(lapelOuterPeakX, lapelOuterPeakY);
      ctx.lineTo(notchInX, notchInY);
      ctx.lineTo(lapelMidX, lapelMidY);
      ctx.lineTo(vJoinX, vJoinY);
      ctx.quadraticCurveTo(
        cx + side * w * 0.095,
        h * 0.42,
        lapelInnerTopX,
        neckY + h * 0.015
      );
      ctx.closePath();
      ctx.fill();

      ctx.strokeStyle = "rgba(255,255,255,0.07)";
      ctx.lineWidth = Math.max(1, w * 0.0022);
      ctx.stroke();
    };

    drawJacketHalf(-1);
    drawJacketHalf(1);

    // Subtle breast pocket welt on wearer's left (viewer's right) for mens/unisex jackets
    if (preset.category !== "womens") {
      ctx.save();
      ctx.translate(cx + w * 0.21, h * 0.62);
      ctx.rotate(-0.08);
      ctx.fillStyle = adjustHexColor(suitColor, 16);
      ctx.fillRect(0, 0, w * 0.095, h * 0.018);
      ctx.strokeStyle = "rgba(0,0,0,0.35)";
      ctx.lineWidth = Math.max(1, w * 0.002);
      ctx.strokeRect(0, 0, w * 0.095, h * 0.018);
      ctx.restore();
    }

    ctx.restore();
  }

  // 6. Soft neck drop shadow under chin for natural integration
  ctx.save();
  const neckShadow = ctx.createRadialGradient(
    cx,
    neckY + h * 0.02,
    w * 0.02,
    cx,
    neckY + h * 0.05,
    w * 0.16
  );
  neckShadow.addColorStop(0, "rgba(0, 0, 0, 0.24)");
  neckShadow.addColorStop(1, "rgba(0, 0, 0, 0)");
  ctx.fillStyle = neckShadow;
  ctx.fillRect(cx - w * 0.18, neckY - h * 0.02, w * 0.36, h * 0.2);
  ctx.restore();

  return canvas;
}
