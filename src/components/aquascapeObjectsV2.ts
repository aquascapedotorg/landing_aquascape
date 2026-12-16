import { ResolvedLighting } from '../data/lightingUtils';

export interface AquascapeThemeV2 {
  water: [string, string, string, string];
  rayColor: [number, number, number];
  causticColor: [number, number, number];
  surfaceColor: [number, number, number];
  fogTint: string;
  rimColor: string;
  hardscapeTint?: string;
  backRidgeTop: string;
  backRidgeBot: string;
  backCliff: string;
}

const SUNSET_THEME: AquascapeThemeV2 = {
  water: ['#1d2838', '#223842', '#152e30', '#081517'],
  rayColor: [255, 196, 108],
  causticColor: [255, 210, 130],
  surfaceColor: [255, 228, 175],
  fogTint: 'rgba(20, 32, 34, ',
  rimColor: 'rgba(254, 215, 140, 0.52)',
  hardscapeTint: 'rgba(28, 22, 10, 0.16)',
  backRidgeTop: 'rgba(18, 28, 32, 0.65)',
  backRidgeBot: 'rgba(8, 16, 18, 0.92)',
  backCliff: 'rgba(22, 34, 38, 0.55)',
};

export const THEMES_V2: Record<ResolvedLighting | 'sunset', AquascapeThemeV2> = {
  daylight: {
    water: ['#0a2b42', '#0d3b52', '#092736', '#05131c'],
    rayColor: [90, 224, 215],
    causticColor: [110, 238, 228],
    surfaceColor: [165, 248, 244],
    fogTint: 'rgba(8, 36, 50, ',
    rimColor: 'rgba(155, 245, 240, 0.55)',
    backRidgeTop: 'rgba(9, 26, 36, 0.65)',
    backRidgeBot: 'rgba(5, 14, 20, 0.92)',
    backCliff: 'rgba(13, 35, 48, 0.55)',
  },
  moonlight: {
    water: ['#040d1e', '#071a36', '#06162b', '#020812'],
    rayColor: [110, 175, 255],
    causticColor: [130, 190, 255],
    surfaceColor: [165, 210, 255],
    fogTint: 'rgba(5, 16, 36, ',
    rimColor: 'rgba(147, 197, 253, 0.52)',
    hardscapeTint: 'rgba(4, 14, 38, 0.36)',
    backRidgeTop: 'rgba(5, 14, 30, 0.72)',
    backRidgeBot: 'rgba(2, 7, 16, 0.94)',
    backCliff: 'rgba(8, 22, 46, 0.58)',
  },
  golden: SUNSET_THEME,
  sunset: SUNSET_THEME,
};

export function getThemeV2(lighting: ResolvedLighting | 'sunset'): AquascapeThemeV2 {
  return THEMES_V2[lighting] || THEMES_V2.daylight;
}

export function getGroundY(H: number): number {
  return H - Math.max(46, H * 0.085);
}

function mulberry32(seed: number): () => number {
  let s = seed;
  return () => {
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), s | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * Offscreen 3-layer hardscape cache (back ridge, midground Seiryu stones + driftwood + aquasoil,
 * foreground Monte Carlo carpet). Rebuilds only on canvas init, resize, DPR, or lighting change.
 */
export class HardscapeCache {
  private seed: number;
  private offBack: HTMLCanvasElement;
  private offMid: HTMLCanvasElement;
  private offFore: HTMLCanvasElement;
  private lastW = 0;
  private lastH = 0;
  private lastDpr = 0;
  private lastLighting: ResolvedLighting | 'sunset' | null = null;

  constructor(seed = 4219) {
    this.seed = seed;
    this.offBack = document.createElement('canvas');
    this.offMid = document.createElement('canvas');
    this.offFore = document.createElement('canvas');
  }

  build(W: number, H: number, DPR = 1, lighting: ResolvedLighting | 'sunset' = 'daylight'): void {
    if (W < 1 || H < 1) return;
    if (
      Math.abs(W - this.lastW) <= 0.5 &&
      Math.abs(H - this.lastH) <= 0.5 &&
      DPR === this.lastDpr &&
      lighting === this.lastLighting
    ) {
      return;
    }

    this.lastW = W;
    this.lastH = H;
    this.lastDpr = DPR;
    this.lastLighting = lighting;

    const theme = getThemeV2(lighting);

    [this.offBack, this.offMid, this.offFore].forEach((c) => {
      c.width = Math.max(1, Math.round(W * DPR));
      c.height = Math.max(1, Math.round(H * DPR));
    });

    const bCtx = this.offBack.getContext('2d');
    const mCtx = this.offMid.getContext('2d');
    const fCtx = this.offFore.getContext('2d');
    if (!bCtx || !mCtx || !fCtx) return;

    const rand = mulberry32(this.seed);

    [bCtx, mCtx, fCtx].forEach((c) => {
      c.setTransform(DPR, 0, 0, DPR, 0, 0);
      c.clearRect(0, 0, W, H);
    });

    const groundY = getGroundY(H);

    // 1. Back layer: distant atmospheric ridge & Seiryu silhouette
    bCtx.save();
    const backGrad = bCtx.createLinearGradient(0, groundY - 70, 0, H);
    backGrad.addColorStop(0, theme.backRidgeTop);
    backGrad.addColorStop(1, theme.backRidgeBot);
    bCtx.fillStyle = backGrad;
    bCtx.beginPath();
    bCtx.moveTo(0, groundY - 12);
    bCtx.bezierCurveTo(W * 0.25, groundY - 46, W * 0.55, groundY - 6, W * 0.82, groundY - 34);
    bCtx.lineTo(W, groundY - 18);
    bCtx.lineTo(W, H);
    bCtx.lineTo(0, H);
    bCtx.closePath();
    bCtx.fill();

    bCtx.fillStyle = theme.backCliff;
    bCtx.beginPath();
    bCtx.moveTo(W * 0.04, groundY);
    bCtx.lineTo(W * 0.1, groundY - H * 0.34);
    bCtx.lineTo(W * 0.16, groundY - H * 0.28);
    bCtx.lineTo(W * 0.24, groundY - H * 0.18);
    bCtx.lineTo(W * 0.29, groundY);
    bCtx.closePath();
    bCtx.fill();
    bCtx.restore();

    // 2. Midground: Seiryu stones, seamless tapered driftwood arch, aquasoil, carpet
    mCtx.save();
    drawSeiryuStone(mCtx, W * 0.17, groundY + 4, Math.min(W * 0.17, 240), Math.min(H * 0.38, 290), rand);
    drawSeiryuStone(mCtx, W * 0.08, groundY + 8, Math.min(W * 0.11, 160), Math.min(H * 0.21, 165), rand);
    drawSeiryuStone(mCtx, W * 0.66, groundY + 10, Math.min(W * 0.09, 130), Math.min(H * 0.12, 95), rand);
    drawDriftwoodArch(mCtx, W, H, groundY, rand);

    const soilGrad = mCtx.createLinearGradient(0, groundY - 14, 0, H);
    soilGrad.addColorStop(0, '#1e1915');
    soilGrad.addColorStop(0.35, '#14110f');
    soilGrad.addColorStop(1, '#090706');
    mCtx.fillStyle = soilGrad;
    mCtx.beginPath();
    mCtx.moveTo(0, groundY);
    mCtx.bezierCurveTo(W * 0.22, groundY - 18, W * 0.44, groundY + 12, W * 0.66, groundY - 10);
    mCtx.bezierCurveTo(W * 0.82, groundY - 22, W * 0.92, groundY - 4, W, groundY - 8);
    mCtx.lineTo(W, H);
    mCtx.lineTo(0, H);
    mCtx.closePath();
    mCtx.fill();

    const granuleCount = Math.floor(W * 0.85);
    for (let i = 0; i < granuleCount; i++) {
      const gx = rand() * W;
      const gy = groundY - 6 + rand() * (H - groundY + 6);
      const gr = 1.1 + rand() * 2.1;
      const shade = Math.floor(24 + rand() * 34);
      mCtx.fillStyle = `rgba(${shade + 14}, ${shade + 6}, ${shade}, ${0.55 + rand() * 0.35})`;
      mCtx.beginPath();
      mCtx.arc(gx, gy, gr, 0, Math.PI * 2);
      mCtx.fill();
    }

    drawCarpetMoss(mCtx, W, groundY, rand, 0.85);
    if (theme.hardscapeTint) {
      mCtx.globalCompositeOperation = 'source-atop';
      mCtx.fillStyle = theme.hardscapeTint;
      mCtx.fillRect(0, 0, W, H);
    }
    mCtx.restore();

    // 3. Foreground carpet & grounding bottom vignette
    fCtx.save();
    drawCarpetMoss(fCtx, W, groundY + 16, rand, 1.0);
    if (theme.hardscapeTint) {
      fCtx.globalCompositeOperation = 'source-atop';
      fCtx.fillStyle = theme.hardscapeTint;
      fCtx.fillRect(0, 0, W, H);
      fCtx.globalCompositeOperation = 'source-over';
    }
    const botVig = fCtx.createLinearGradient(0, H - 30, 0, H);
    botVig.addColorStop(0, 'rgba(3, 8, 12, 0)');
    botVig.addColorStop(1, 'rgba(3, 8, 12, 0.72)');
    fCtx.fillStyle = botVig;
    fCtx.fillRect(0, H - 30, W, 30);
    fCtx.restore();
  }

  drawBack(ctx: CanvasRenderingContext2D, W: number, H: number): void {
    if (this.offBack.width > 0 && this.offBack.height > 0) {
      ctx.drawImage(this.offBack, 0, 0, W, H);
    }
  }

  drawMid(ctx: CanvasRenderingContext2D, W: number, H: number): void {
    if (this.offMid.width > 0 && this.offMid.height > 0) {
      ctx.drawImage(this.offMid, 0, 0, W, H);
    }
  }

  drawFore(ctx: CanvasRenderingContext2D, W: number, H: number): void {
    if (this.offFore.width > 0 && this.offFore.height > 0) {
      ctx.drawImage(this.offFore, 0, 0, W, H);
    }
  }
}

function drawSeiryuStone(
  c: CanvasRenderingContext2D,
  cx: number,
  baseY: number,
  width: number,
  height: number,
  rand: () => number
): void {
  c.save();
  const pts: Array<[number, number]> = [
    [cx - width * 0.56, baseY],
    [cx - width * 0.44, baseY - height * 0.48],
    [cx - width * 0.16, baseY - height * 0.96],
    [cx + width * 0.04, baseY - height],
    [cx + width * 0.28, baseY - height * 0.68],
    [cx + width * 0.46, baseY - height * 0.35],
    [cx + width * 0.58, baseY],
  ];

  const baseGrad = c.createLinearGradient(cx - width * 0.3, baseY - height, cx + width * 0.4, baseY);
  baseGrad.addColorStop(0, '#5a6e7c');
  baseGrad.addColorStop(0.42, '#354856');
  baseGrad.addColorStop(1, '#16232d');
  c.fillStyle = baseGrad;
  c.beginPath();
  c.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) c.lineTo(pts[i][0], pts[i][1]);
  c.closePath();
  c.fill();
  c.clip();

  c.fillStyle = 'rgba(138, 174, 192, 0.24)';
  c.beginPath();
  c.moveTo(cx - width * 0.16, baseY - height * 0.96);
  c.lineTo(cx + width * 0.04, baseY - height);
  c.lineTo(cx - width * 0.04, baseY - height * 0.35);
  c.lineTo(cx - width * 0.35, baseY - height * 0.42);
  c.closePath();
  c.fill();

  c.fillStyle = 'rgba(8, 16, 24, 0.42)';
  c.beginPath();
  c.moveTo(cx + width * 0.04, baseY - height);
  c.lineTo(cx + width * 0.58, baseY);
  c.lineTo(cx + width * 0.02, baseY);
  c.lineTo(cx - width * 0.06, baseY - height * 0.45);
  c.closePath();
  c.fill();

  c.strokeStyle = 'rgba(186, 214, 224, 0.18)';
  c.lineWidth = 1.2;
  for (let i = 0; i < 9; i++) {
    const sx = cx - width * 0.4 + rand() * width * 0.8;
    const sy = baseY - height * (0.2 + rand() * 0.72);
    c.beginPath();
    c.moveTo(sx, sy);
    c.lineTo(sx + (rand() - 0.3) * 32, sy + 18 + rand() * 32);
    c.stroke();
  }

  for (let i = 0; i < 16; i++) {
    const t = rand();
    const mx = cx - width * 0.35 + t * width * 0.65;
    const my = baseY - height * (0.38 + (1 - Math.abs(t - 0.45)) * 0.52) + rand() * 16;
    c.fillStyle = rand() > 0.45 ? 'rgba(56, 128, 72, 0.75)' : 'rgba(92, 164, 78, 0.65)';
    c.beginPath();
    c.arc(mx, my, 2.5 + rand() * 5.5, 0, Math.PI * 2);
    c.fill();
  }
  c.restore();
}

function drawDriftwoodArch(
  c: CanvasRenderingContext2D,
  w: number,
  h: number,
  groundY: number,
  rand: () => number
): void {
  c.save();
  const startX = w * 0.25;
  const startY = groundY + 12;
  const peakX = w * 0.52;
  const peakY = groundY - Math.min(h * 0.34, 250);
  const endX = w * 0.82;
  const endY = groundY + 14;

  type Pt = [number, number];
  const qPt = (p0: Pt, p1: Pt, p2: Pt, t: number): Pt => [
    (1 - t) * (1 - t) * p0[0] + 2 * (1 - t) * t * p1[0] + t * t * p2[0],
    (1 - t) * (1 - t) * p0[1] + 2 * (1 - t) * t * p1[1] + t * t * p2[1],
  ];
  const qTan = (p0: Pt, p1: Pt, p2: Pt, t: number): Pt => [
    2 * (1 - t) * (p1[0] - p0[0]) + 2 * t * (p2[0] - p1[0]),
    2 * (1 - t) * (p1[1] - p0[1]) + 2 * t * (p2[1] - p1[1]),
  ];

  const drawBranch = (p0: Pt, p1: Pt, p2: Pt, startW: number, endW: number) => {
    const steps = 40;
    const topPts: Pt[] = [];
    const botPts: Pt[] = [];
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const [bx, by] = qPt(p0, p1, p2, t);
      const [tx, ty] = qTan(p0, p1, p2, t);
      const len = Math.hypot(tx, ty) || 1;
      const nx = -ty / len;
      const ny = tx / len;
      const hw = (startW + (endW - startW) * t) * 0.5;
      topPts.push([bx + nx * hw, by + ny * hw]);
      botPts.push([bx - nx * hw, by - ny * hw]);
    }

    c.save();
    c.beginPath();
    c.moveTo(topPts[0][0], topPts[0][1]);
    for (let i = 1; i < topPts.length; i++) c.lineTo(topPts[i][0], topPts[i][1]);
    for (let i = botPts.length - 1; i >= 0; i--) c.lineTo(botPts[i][0], botPts[i][1]);
    c.closePath();

    const wg = c.createLinearGradient(
      p1[0],
      Math.min(p0[1], p1[1], p2[1]) - 15,
      p1[0],
      Math.max(p0[1], p2[1]) + 15
    );
    wg.addColorStop(0, '#5a3d29');
    wg.addColorStop(0.45, '#3b2619');
    wg.addColorStop(1, '#1b110c');
    c.fillStyle = wg;
    c.fill();
    c.clip();

    c.strokeStyle = 'rgba(138, 104, 72, 0.34)';
    c.lineWidth = 1.6;
    c.beginPath();
    for (let i = 0; i <= steps; i++) {
      const [bx, by] = qPt(p0, p1, p2, i / steps);
      const off = (startW + (endW - startW) * (i / steps)) * 0.22;
      if (i === 0) c.moveTo(bx, by - off);
      else c.lineTo(bx, by - off);
    }
    c.stroke();
    c.restore();
  };

  const archP0: Pt = [startX, startY];
  const archP1: Pt = [peakX, peakY];
  const archP2: Pt = [endX, endY];
  const forkBase = qPt(archP0, archP1, archP2, 0.56);
  const forkCtrl: Pt = [forkBase[0] + w * 0.08, forkBase[1] - h * 0.11];
  const forkTip: Pt = [forkBase[0] + w * 0.14, forkBase[1] - h * 0.17];
  const twigBase = qPt(forkBase, forkCtrl, forkTip, 0.52);
  const rootBase = qPt(archP0, archP1, archP2, 0.26);

  drawBranch(forkBase, forkCtrl, forkTip, 18, 3.5);
  drawBranch(
    twigBase,
    [twigBase[0] + w * 0.05, twigBase[1] - 4],
    [twigBase[0] + w * 0.1, twigBase[1] - 8],
    8.5,
    2.0
  );
  drawBranch(
    rootBase,
    [rootBase[0] + w * 0.04, groundY - 26],
    [rootBase[0] + w * 0.07, groundY + 14],
    15,
    6
  );
  drawBranch(archP0, archP1, archP2, 34, 15);

  const palette = ['#245232', '#2f6d3c', '#458a42', '#64a846'];
  for (let i = 0; i < 65; i++) {
    const t = 0.14 + rand() * 0.68;
    const [mx, myBase] = qPt(archP0, archP1, archP2, t);
    const my = myBase - 10 + (rand() - 0.5) * 14;
    c.fillStyle = palette[Math.floor(rand() * palette.length)];
    c.globalAlpha = 0.78;
    c.beginPath();
    c.arc(mx, my, 3 + rand() * 7, 0, Math.PI * 2);
    c.fill();
  }
  c.globalAlpha = 1;

  drawAnubiasCluster(c, w * 0.47, peakY + (groundY - peakY) * 0.46, 1.05, rand);
  drawAnubiasCluster(c, w * 0.67, peakY + (groundY - peakY) * 0.56, 0.9, rand);
  c.restore();
}

function drawAnubiasCluster(
  c: CanvasRenderingContext2D,
  x: number,
  y: number,
  scale: number,
  rand: () => number
): void {
  c.save();
  c.translate(x, y);
  const leafCount = 9;
  for (let i = 0; i < leafCount; i++) {
    const ang = -Math.PI * 0.92 + (i / (leafCount - 1)) * Math.PI * 0.84 + (rand() - 0.5) * 0.18;
    const len = (18 + rand() * 14) * scale;
    const wid = (7 + rand() * 4.5) * scale;
    c.save();
    c.rotate(ang);
    const lg = c.createLinearGradient(0, 0, len, 0);
    lg.addColorStop(0, '#1d4c2d');
    lg.addColorStop(0.6, '#327842');
    lg.addColorStop(1, '#58a852');
    c.fillStyle = lg;
    c.beginPath();
    c.moveTo(0, 0);
    c.quadraticCurveTo(len * 0.45, -wid, len, 0);
    c.quadraticCurveTo(len * 0.45, wid, 0, 0);
    c.fill();
    c.strokeStyle = 'rgba(154, 224, 130, 0.35)';
    c.lineWidth = 0.8;
    c.beginPath();
    c.moveTo(2, 0);
    c.lineTo(len * 0.85, 0);
    c.stroke();
    c.restore();
  }
  c.restore();
}

function drawCarpetMoss(
  c: CanvasRenderingContext2D,
  w: number,
  baseY: number,
  rand: () => number,
  alphaScale: number
): void {
  const colors = ['#2b6633', '#3e8a40', '#60b048', '#83cc54'];
  const count = Math.floor(w * 0.45);
  for (let i = 0; i < count; i++) {
    const x = rand() * w;
    if (Math.abs(x - w * 0.52) < w * 0.05 && rand() < 0.72) continue;
    const y = baseY - 8 + rand() * 24;
    const r = 2.2 + rand() * 4.2;
    c.fillStyle = colors[Math.floor(rand() * colors.length)];
    c.globalAlpha = (0.55 + rand() * 0.35) * alphaScale;
    c.beginPath();
    c.ellipse(x, y, r * 1.15, r * 0.78, (rand() - 0.5) * 0.8, 0, Math.PI * 2);
    c.fill();
  }
  c.globalAlpha = 1;
}

export interface VallisneriaPlant {
  type: 'vallisneria';
  baseX: number;
  baseY: number;
  height: number;
  segments: number;
  width: number;
  phase: number;
  speed: number;
}

export interface FernPlant {
  type: 'fern';
  baseX: number;
  baseY: number;
  height: number;
  angleOffset: number;
  phase: number;
  speed: number;
}

export interface RotalaPlant {
  type: 'rotala';
  baseX: number;
  baseY: number;
  height: number;
  segments: number;
  phase: number;
  speed: number;
}

export type FloraItemV2 = VallisneriaPlant | FernPlant | RotalaPlant;

export interface FloraStateV2 {
  back: FloraItemV2[];
  mid: FloraItemV2[];
}

/**
 * Dynamic Flora (Vallisneria, Java Fern, Rotala H'ra)
 */
export function initFloraV2(W: number, H: number): FloraStateV2 {
  const back: FloraItemV2[] = [];
  const mid: FloraItemV2[] = [];
  const groundY = getGroundY(H);

  [0.03, 0.06, 0.09, 0.27, 0.31, 0.35, 0.76, 0.8, 0.84, 0.93].forEach((px, idx) => {
    for (let j = 0; j < 2; j++) {
      back.push({
        type: 'vallisneria',
        baseX: W * px + (j - 0.5) * 14,
        baseY: groundY + 6,
        height: H * (0.28 + (idx % 3) * 0.09 + j * 0.05),
        segments: 10,
        width: 7 + (idx % 3) * 2,
        phase: idx * 1.1 + j * 0.7,
        speed: 1.05 + (idx % 4) * 0.14,
      });
    }
  });

  [0.18, 0.22, 0.72, 0.75].forEach((px, idx) => {
    for (let j = 0; j < 3; j++) {
      mid.push({
        type: 'fern',
        baseX: W * px + (j - 1) * 14,
        baseY: groundY - 4,
        height: H * (0.14 + (j % 2) * 0.05),
        angleOffset: (j - 1) * 0.28,
        phase: idx * 1.3 + j * 0.8,
        speed: 0.95 + j * 0.12,
      });
    }
  });

  [0.05, 0.08, 0.11, 0.61, 0.64, 0.67, 0.83, 0.86].forEach((px, idx) => {
    mid.push({
      type: 'rotala',
      baseX: W * px,
      baseY: groundY + 4,
      height: H * (0.16 + (idx % 3) * 0.045),
      segments: 9,
      phase: idx * 0.9,
      speed: 1.3 + (idx % 3) * 0.18,
    });
  });

  return { back, mid };
}

export function drawFloraV2(
  ctx: CanvasRenderingContext2D,
  list: FloraItemV2[],
  timeSec: number,
  flowMult: number,
  isBack: boolean
): void {
  ctx.save();
  for (const p of list) {
    if (p.type === 'vallisneria') {
      const segH = p.height / p.segments;
      const leftPts: Array<[number, number]> = [];
      const rightPts: Array<[number, number]> = [];
      ctx.beginPath();
      ctx.moveTo(p.baseX - p.width * 0.5, p.baseY);
      for (let i = 1; i <= p.segments; i++) {
        const frac = i / p.segments;
        const sway =
          Math.sin(timeSec * p.speed * flowMult + p.phase + i * 0.36) *
          (frac * frac * 28 * flowMult);
        const nx = p.baseX + sway;
        const ny = p.baseY - i * segH;
        const hw = p.width * 0.5 * (1 - frac * 0.78);
        leftPts.push([nx - hw, ny]);
        rightPts.push([nx + hw, ny]);
      }
      for (const pt of leftPts) ctx.lineTo(pt[0], pt[1]);
      for (let i = rightPts.length - 1; i >= 0; i--) ctx.lineTo(rightPts[i][0], rightPts[i][1]);
      ctx.closePath();

      const vg = ctx.createLinearGradient(p.baseX, p.baseY, p.baseX, p.baseY - p.height);
      if (isBack) {
        vg.addColorStop(0, 'rgba(18, 56, 46, 0.72)');
        vg.addColorStop(0.6, 'rgba(34, 92, 64, 0.62)');
        vg.addColorStop(1, 'rgba(72, 146, 86, 0.48)');
      } else {
        vg.addColorStop(0, '#1e5e3b');
        vg.addColorStop(1, '#58b464');
      }
      ctx.fillStyle = vg;
      ctx.fill();
    } else if (p.type === 'fern') {
      const sway = Math.sin(timeSec * p.speed * flowMult + p.phase) * 0.12 * flowMult;
      ctx.save();
      ctx.translate(p.baseX, p.baseY);
      ctx.rotate(p.angleOffset + sway);
      const fg = ctx.createLinearGradient(0, 0, 0, -p.height);
      fg.addColorStop(0, '#184227');
      fg.addColorStop(0.55, '#2b6f3e');
      fg.addColorStop(1, '#58a856');
      ctx.fillStyle = fg;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.quadraticCurveTo(-15, -p.height * 0.45, 0, -p.height);
      ctx.quadraticCurveTo(15, -p.height * 0.45, 0, 0);
      ctx.fill();
      ctx.strokeStyle = 'rgba(155, 226, 132, 0.35)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(0, -2);
      ctx.lineTo(0, -p.height * 0.88);
      ctx.stroke();
      ctx.restore();
    } else if (p.type === 'rotala') {
      const segH = p.height / p.segments;
      const nodes: Array<{ x: number; y: number; frac: number }> = [];
      ctx.beginPath();
      ctx.moveTo(p.baseX, p.baseY);
      for (let i = 1; i <= p.segments; i++) {
        const frac = i / p.segments;
        const sway =
          Math.sin(timeSec * p.speed * flowMult + p.phase + i * 0.38) *
          (frac * frac * 22 * flowMult);
        const nx = p.baseX + sway;
        const ny = p.baseY - i * segH;
        nodes.push({ x: nx, y: ny, frac });
        ctx.lineTo(nx, ny);
      }
      ctx.strokeStyle = '#6c4238';
      ctx.lineWidth = 1.6;
      ctx.stroke();

      for (const n of nodes) {
        const r = Math.round(70 + n.frac * 165);
        const g = Math.round(135 - n.frac * 25);
        const b = Math.round(75 + n.frac * 28);
        ctx.fillStyle = `rgba(${r}, ${g}, ${b}, 0.88)`;
        const lw = 6.5 * (0.7 + (1 - n.frac) * 0.35);
        ctx.beginPath();
        ctx.ellipse(n.x - 5.5, n.y, lw, 2.6, -0.45, 0, Math.PI * 2);
        ctx.ellipse(n.x + 5.5, n.y, lw, 2.6, 0.45, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }
  ctx.restore();
}

export function getFloraPearlOrigins(flora: FloraStateV2): Array<{ x: number; y: number }> {
  const origins: Array<{ x: number; y: number }> = [];
  for (const p of flora.mid) {
    origins.push({ x: p.baseX, y: p.baseY - p.height * 0.6 });
  }
  for (const p of flora.back) {
    origins.push({ x: p.baseX, y: p.baseY - p.height * 0.55 });
  }
  return origins;
}

/**
 * Water Background, Depth Fog & Volumetric God Rays / Caustics
 */
export function drawWaterBackgroundV2(
  ctx: CanvasRenderingContext2D,
  W: number,
  H: number,
  theme: AquascapeThemeV2
): void {
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, theme.water[0]);
  g.addColorStop(0.32, theme.water[1]);
  g.addColorStop(0.74, theme.water[2]);
  g.addColorStop(1, theme.water[3]);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);
}

export function drawDepthFogV2(
  ctx: CanvasRenderingContext2D,
  W: number,
  H: number,
  theme: AquascapeThemeV2
): void {
  const fogGrad = ctx.createLinearGradient(0, 0, 0, H);
  fogGrad.addColorStop(0, `${theme.fogTint}0.04)`);
  fogGrad.addColorStop(0.6, `${theme.fogTint}0.16)`);
  fogGrad.addColorStop(1, `${theme.fogTint}0.24)`);
  ctx.fillStyle = fogGrad;
  ctx.fillRect(0, 0, W, H);
}

export function drawGodRaysAndCausticsV2(
  ctx: CanvasRenderingContext2D,
  W: number,
  H: number,
  timeSec: number,
  flowMult: number,
  theme: AquascapeThemeV2
): void {
  const [r, g, b] = theme.rayColor;
  const [cr, cg, cb] = theme.causticColor;
  const [sr, sg, sb] = theme.surfaceColor;

  ctx.save();
  ctx.globalCompositeOperation = 'lighter';

  const rayCount = 7;
  const passes = [
    { mult: 1.9, alpha: 0.32 },
    { mult: 1.25, alpha: 0.55 },
    { mult: 0.65, alpha: 0.85 },
  ];

  for (let i = 0; i < rayCount; i++) {
    const baseX = (i / (rayCount - 1)) * W * 0.88 + W * 0.06;
    const sway = Math.sin(timeSec * 0.45 * flowMult + i * 1.35) * 44;
    const topX = baseX + sway;
    const baseTopW = 38 + Math.sin(timeSec * 0.7 + i * 2.1) * 16;
    const botX = topX + (topX - W * 0.5) * 0.44;
    const pulse = 0.028 + Math.sin(timeSec * 0.8 + i * 1.7) * 0.014;

    for (const ps of passes) {
      const tw = baseTopW * ps.mult;
      const bw = tw * 2.85;
      const rayGrad = ctx.createLinearGradient(topX, 0, botX, H * 0.86);
      rayGrad.addColorStop(0, `rgba(${r}, ${g}, ${b}, ${pulse * 2.1 * ps.alpha})`);
      rayGrad.addColorStop(0.48, `rgba(${r}, ${g}, ${b}, ${pulse * 0.85 * ps.alpha})`);
      rayGrad.addColorStop(1, `rgba(${r}, ${g}, ${b}, 0)`);

      ctx.fillStyle = rayGrad;
      ctx.beginPath();
      ctx.moveTo(topX - tw * 0.5, 0);
      ctx.lineTo(topX + tw * 0.5, 0);
      ctx.lineTo(botX + bw * 0.5, H * 0.9);
      ctx.lineTo(botX - bw * 0.5, H * 0.9);
      ctx.closePath();
      ctx.fill();
    }
  }

  // Water surface meniscus shimmer
  const surfGrad = ctx.createLinearGradient(0, 0, 0, 34);
  surfGrad.addColorStop(0, `rgba(${sr}, ${sg}, ${sb}, 0.42)`);
  surfGrad.addColorStop(0.5, `rgba(${r}, ${g}, ${b}, 0.14)`);
  surfGrad.addColorStop(1, `rgba(${r}, ${g}, ${b}, 0)`);
  ctx.fillStyle = surfGrad;
  ctx.fillRect(0, 0, W, 34);

  for (let k = 0; k < 2; k++) {
    ctx.strokeStyle =
      k === 0 ? `rgba(${sr}, ${sg}, ${sb}, 0.48)` : `rgba(${r}, ${g}, ${b}, 0.28)`;
    ctx.lineWidth = k === 0 ? 2.2 : 1.4;
    ctx.beginPath();
    for (let x = 0; x <= W; x += 24) {
      const y =
        8 +
        k * 7 +
        Math.sin(x * 0.014 + timeSec * (1.8 + k * 0.6) * flowMult) * 4.5 +
        Math.cos(x * 0.028 - timeSec * 1.2 * flowMult) * 2.2;
      if (x === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();
  }

  // Substrate caustic glints
  const groundY = getGroundY(H);
  for (let i = 0; i < 8; i++) {
    const cx = ((i + 0.5) / 8) * W + Math.sin(timeSec * 0.9 * flowMult + i * 1.9) * 36;
    const cy = groundY - 6 + Math.cos(timeSec * 1.1 + i) * 8;
    const rx = Math.max(4, 28 + Math.sin(timeSec * 1.4 + i * 2.2) * 14);
    const cGrad = ctx.createRadialGradient(cx, cy, 2, cx, cy, rx);
    cGrad.addColorStop(0, `rgba(${cr}, ${cg}, ${cb}, 0.14)`);
    cGrad.addColorStop(1, `rgba(${cr}, ${cg}, ${cb}, 0)`);
    ctx.fillStyle = cGrad;
    ctx.beginPath();
    ctx.ellipse(cx, cy, rx, 9, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();
}

/**
 * Glass J-pipe CO2 Diffuser + Particle System (bokeh, micro-bubbles, ripples)
 */
export function drawCO2DiffuserV2(
  ctx: CanvasRenderingContext2D,
  W: number,
  H: number,
  co2Active: boolean,
  flowMult: number,
  particleSystem?: ParticleSystemV2
): void {
  const groundY = getGroundY(H);
  const dx = W * 0.9;
  const dy = Math.max(40, Math.min(H * 0.56, groundY - 56));

  ctx.save();
  ctx.strokeStyle = 'rgba(205, 240, 248, 0.32)';
  ctx.lineWidth = 5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(dx + 22, 0);
  ctx.lineTo(dx + 22, dy + 22);
  ctx.quadraticCurveTo(dx + 22, dy + 42, dx + 11, dy + 42);
  ctx.quadraticCurveTo(dx, dy + 42, dx, dy + 24);
  ctx.stroke();

  const cupGrad = ctx.createLinearGradient(dx - 14, dy, dx + 14, dy + 24);
  cupGrad.addColorStop(0, 'rgba(180, 240, 250, 0.22)');
  cupGrad.addColorStop(0.5, 'rgba(56, 189, 176, 0.16)');
  cupGrad.addColorStop(1, 'rgba(220, 250, 255, 0.32)');
  ctx.fillStyle = cupGrad;
  ctx.strokeStyle = 'rgba(215, 248, 255, 0.55)';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.roundRect(dx - 13, dy - 4, 26, 26, [3, 3, 11, 11]);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = co2Active ? 'rgba(235, 252, 255, 0.92)' : 'rgba(180, 210, 220, 0.45)';
  ctx.beginPath();
  ctx.ellipse(dx, dy - 2, 11.5, 3.6, 0, 0, Math.PI * 2);
  ctx.fill();

  if (co2Active) {
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    const glow = ctx.createRadialGradient(dx, dy - 2, 2, dx, dy - 2, 24);
    glow.addColorStop(0, 'rgba(94, 234, 212, 0.35)');
    glow.addColorStop(1, 'rgba(94, 234, 212, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(dx, dy - 2, 24, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    if (particleSystem) {
      for (let k = 0; k < 2; k++) {
        if (Math.random() < 0.85) {
          particleSystem.addBubble({
            x: dx + (Math.random() - 0.5) * 18,
            y: dy - 4,
            r: 0.65 + Math.random() * 1.35,
            vy: (1.1 + Math.random() * 1.4) * flowMult,
            vx: (Math.random() - 0.55) * 0.35 * flowMult,
            phase: Math.random() * Math.PI * 2,
            wobble: 1.5 + Math.random() * 2.5,
            alpha: 0.38 + Math.random() * 0.42,
            isCo2: true,
          });
        }
      }
    }
  }
  ctx.restore();
}

export interface BokehParticleV2 {
  x: number;
  y: number;
  r: number;
  speedX: number;
  speedY: number;
  phase: number;
  alpha: number;
}

export interface BubbleV2 {
  x: number;
  y: number;
  r: number;
  vy: number;
  vx: number;
  phase: number;
  wobble: number;
  alpha: number;
  isCo2: boolean;
}

export interface RippleV2 {
  x: number;
  y: number;
  r: number;
  maxR: number;
  alpha: number;
}

const MAX_BUBBLES_V2 = 120;

export class ParticleSystemV2 {
  particles: BokehParticleV2[] = [];
  bubbles: BubbleV2[] = [];
  ripples: RippleV2[] = [];

  initBokeh(W: number, H: number): void {
    this.particles = [];
    const count = Math.min(75, Math.floor((W * H) / 16000));
    for (let i = 0; i < count; i++) {
      this.particles.push({
        x: Math.random() * W,
        y: 26 + Math.random() * Math.max(40, H - 80),
        r: 0.7 + Math.random() * 2.2,
        speedX: (Math.random() - 0.35) * 0.18,
        speedY: -0.08 - Math.random() * 0.14,
        phase: Math.random() * Math.PI * 2,
        alpha: 0.12 + Math.random() * 0.32,
      });
    }
  }

  seedAmbientBubbles(W: number, H: number, count = 24): void {
    this.bubbles = [];
    const groundY = getGroundY(H);
    for (let i = 0; i < count; i++) {
      this.bubbles.push({
        x: Math.random() * W,
        y: 24 + Math.random() * Math.max(30, groundY - 30),
        r: 1.0 + Math.random() * 2.2,
        vy: 0.6 + Math.random() * 1.1,
        vx: (Math.random() - 0.5) * 0.15,
        phase: Math.random() * Math.PI * 2,
        wobble: 1 + Math.random() * 2,
        alpha: 0.25 + Math.random() * 0.45,
        isCo2: false,
      });
    }
  }

  addBubble(bubble: BubbleV2): void {
    if (this.bubbles.length >= MAX_BUBBLES_V2) return;
    this.bubbles.push(bubble);
  }

  addRipple(x: number, y: number, maxR = 24, alpha = 0.65): void {
    this.ripples.push({ x, y, r: 3, maxR, alpha });
  }

  updateAndDraw(
    ctx: CanvasRenderingContext2D,
    dt: number,
    timeSec: number,
    W: number,
    H: number,
    flowMult: number,
    options?: {
      floraOrigins?: Array<{ x: number; y: number }>;
      onSurfacePop?: () => void;
    }
  ): void {
    const groundY = getGroundY(H);

    ctx.save();
    for (const p of this.particles) {
      p.x += (p.speedX + Math.sin(timeSec * 0.7 + p.phase) * 0.14) * flowMult * 60 * dt;
      p.y += p.speedY * 60 * dt;
      if (p.y < 16) {
        p.y = groundY - 10;
        p.x = Math.random() * W;
      }
      if (p.x < 0) p.x = W;
      if (p.x > W) p.x = 0;
      ctx.fillStyle = `rgba(180, 240, 245, ${p.alpha})`;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fill();
    }

    // Natural oxygen pearling from actual aquatic plants
    if (Math.random() < 0.08 && this.bubbles.length < MAX_BUBBLES_V2) {
      const origins = options?.floraOrigins;
      let px: number;
      let py: number;
      if (origins && origins.length > 0) {
        const picked = origins[Math.floor(Math.random() * origins.length)];
        px = picked.x + (Math.random() * 20 - 10);
        py = picked.y + (Math.random() * 14 - 7);
      } else {
        const onLeft = Math.random() < 0.5;
        px = onLeft ? W * (0.05 + Math.random() * 0.25) : W * (0.64 + Math.random() * 0.26);
        py = groundY - 25 - Math.random() * 65;
      }

      this.bubbles.push({
        x: px,
        y: py,
        r: 1.0 + Math.random() * 1.6,
        vy: 0.8 + Math.random() * 0.8,
        vx: (Math.random() - 0.5) * 0.15,
        phase: Math.random() * Math.PI * 2,
        wobble: 1.8,
        alpha: 0.55,
        isCo2: false,
      });
    }

    for (let i = this.bubbles.length - 1; i >= 0; i--) {
      const b = this.bubbles[i];
      b.y -= b.vy * 60 * dt;
      b.phase += b.wobble * dt;
      b.x += (b.vx + Math.sin(b.phase) * 0.35) * 60 * dt;

      ctx.fillStyle = `rgba(195, 245, 255, ${b.alpha})`;
      ctx.beginPath();
      ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
      ctx.fill();

      if (b.r > 1.35) {
        ctx.fillStyle = 'rgba(255, 255, 255, 0.78)';
        ctx.beginPath();
        ctx.arc(b.x - b.r * 0.3, b.y - b.r * 0.3, b.r * 0.3, 0, Math.PI * 2);
        ctx.fill();
      }

      if (b.y <= 16) {
        if (!b.isCo2 || Math.random() < 0.14) {
          this.addRipple(b.x, 16, 16, 0.45);
        }
        if (!b.isCo2 && b.r > 1.7) {
          options?.onSurfacePop?.();
        }
        this.bubbles.splice(i, 1);
      }
    }

    for (let i = this.ripples.length - 1; i >= 0; i--) {
      const rp = this.ripples[i];
      rp.r += 42 * dt;
      rp.alpha -= 1.1 * dt;
      if (rp.alpha <= 0 || rp.r >= rp.maxR) {
        this.ripples.splice(i, 1);
        continue;
      }
      ctx.strokeStyle = `rgba(170, 245, 248, ${Math.max(0, rp.alpha)})`;
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      const rx = Math.max(0.1, rp.r);
      const ry = Math.max(0.1, rp.r * 0.38);
      ctx.ellipse(rp.x, rp.y, rx, ry, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.restore();
  }
}
