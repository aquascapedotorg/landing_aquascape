import { FishParticle, FishSpeciesType } from '../types';
import { GhostKoi } from './ghostKoi';
import {
  drawAngelfish,
  drawRasbora,
  drawGuppy,
  drawShark,
  drawWhale,
  drawDolphin,
  drawMantaRay,
  drawPufferfish,
  drawOrca,
  drawTurtle,
  drawMarlin,
  drawAnglerfish,
  drawLanternfish,
  drawViperfish,
  drawMoray,
  drawElectricEel,
  getFishOrientation,
} from './fishRenderer';

export const SUPPORTED_SPECIES_V2: FishSpeciesType[] = [
  'mascot', 'neonTetra', 'cherryShrimp', 'angelfish', 'rasbora', 'guppy',
  'shark', 'whale', 'dolphin', 'mantaRay', 'pufferfish', 'orca', 'turtle', 'marlin',
  'anglerfish', 'lanternfish', 'viperfish', 'moray', 'electricEel',
];

export interface FishThemeV2 {
  rimColor?: string;
}

export interface BoidsOptions {
  schoolingTypes?: Set<FishSpeciesType>;
  neighborRadius?: number;
  separationRadius?: number;
  cohesionWeight?: number;
  alignmentWeight?: number;
  separationWeight?: number;
  strength?: number;
  maxZDiff?: number;
  skipIds?: Set<number>;
}

export function getFishDepthScale(z?: number): number {
  const safeZ = typeof z === 'number' ? z : 0.78;
  return 0.62 + safeZ * 0.44;
}

/**
 * Lightweight Boids schooling (cohesion, alignment, separation)
 * for schooling species such as neonTetra, rasbora, and lanternfish.
 * Respects depth separation (z) and skips fish currently chasing food or marked legendary.
 */
export function applyBoidsSchooling(
  fishList: FishParticle[],
  dt: number,
  options: BoidsOptions = {}
): void {
  const {
    schoolingTypes = new Set<FishSpeciesType>(['neonTetra', 'rasbora', 'lanternfish']),
    neighborRadius = 130,
    separationRadius = 34,
    cohesionWeight = 0.008,
    alignmentWeight = 0.14,
    separationWeight = 0.28,
    strength = 8,
    maxZDiff = 0.28,
    skipIds,
  } = options;

  for (let i = 0; i < fishList.length; i++) {
    const f = fishList[i];
    if (f.isLegendary || !schoolingTypes.has(f.type)) continue;
    if (skipIds && skipIds.has(f.id)) continue;

    const fz = typeof f.z === 'number' ? f.z : 0.78;
    let cx = 0;
    let cy = 0;
    let avx = 0;
    let avy = 0;
    let sx = 0;
    let sy = 0;
    let count = 0;

    for (let j = 0; j < fishList.length; j++) {
      if (i === j) continue;
      const other = fishList[j];
      if (other.isLegendary || other.type !== f.type) continue;

      const oz = typeof other.z === 'number' ? other.z : 0.78;
      if (Math.abs(oz - fz) > maxZDiff) continue;

      const dx = other.x - f.x;
      const dy = other.y - f.y;
      const d = Math.hypot(dx, dy);

      if (d > 0.1 && d < neighborRadius) {
        cx += other.x;
        cy += other.y;
        avx += other.vx;
        avy += other.vy;
        count++;

        if (d < separationRadius) {
          sx -= dx / d;
          sy -= dy / d;
        }
      }
    }

    if (count > 0) {
      cx /= count;
      cy /= count;
      avx /= count;
      avy /= count;

      f.vx +=
        ((cx - f.x) * cohesionWeight + (avx - f.vx) * alignmentWeight + sx * separationWeight) *
        dt *
        strength;
      f.vy +=
        ((cy - f.y) * cohesionWeight + (avy - f.vy) * alignmentWeight + sy * separationWeight) *
        dt *
        strength;
    }
  }
}

/**
 * Renders any of the 19 species (and Legendary Gold Koi override) using each
 * species' exact original shape and proportions, enhanced with v2 3D gradients,
 * translucent fin shading, theme rim lighting, S-curve tail flex, and 2.5D depth.
 */
export function drawFishV2(
  ctx: CanvasRenderingContext2D,
  fish: FishParticle,
  theme: FishThemeV2 = {},
  timeSec: number = 0
): void {
  const rimColor = theme.rimColor || 'rgba(155, 245, 240, 0.5)';
  const z = typeof fish.z === 'number' ? fish.z : 0.78;
  const depthScale = getFishDepthScale(z);
  const scaledSize = Math.max(4, Math.abs(fish.size || 24) * depthScale);
  const scaledFish: FishParticle = { ...fish, size: scaledSize };

  const { isFacingLeft, pitch } = getFishOrientation(fish.vx, fish.vy);
  const phase = fish.tailPhase || 0;
  const tailWag = Math.sin(phase) * 0.28;
  const baseOpacity = typeof fish.fadeOpacity === 'number' ? fish.fadeOpacity : 1;

  ctx.save();
  ctx.globalAlpha = Math.max(0, Math.min(1, baseOpacity * (0.66 + z * 0.34)));
  ctx.translate(fish.x, fish.y);
  if (isFacingLeft) ctx.scale(-1, 1);
  ctx.rotate(pitch);

  if (fish.isLegendary) {
    drawLegendaryKoiOriginal(ctx, scaledSize, tailWag, phase, rimColor);
    ctx.restore();
    return;
  }

  switch (fish.type) {
    case 'mascot':
      drawMascotOriginal(ctx, scaledFish, tailWag, phase, rimColor, timeSec);
      break;
    case 'cherryShrimp':
      drawCherryShrimpOriginal(ctx, scaledSize, phase, rimColor);
      break;
    case 'angelfish':
      drawAngelfish(ctx, scaledFish, tailWag, rimColor);
      break;
    case 'rasbora':
      drawRasbora(ctx, scaledFish, tailWag, rimColor);
      break;
    case 'guppy':
      drawGuppy(ctx, scaledFish, tailWag, timeSec, rimColor);
      break;
    case 'shark':
      drawShark(ctx, scaledFish, tailWag, rimColor);
      break;
    case 'whale':
      drawWhale(ctx, scaledFish, tailWag, timeSec, rimColor);
      break;
    case 'dolphin':
      drawDolphin(ctx, scaledFish, tailWag, timeSec, rimColor);
      break;
    case 'mantaRay':
      drawMantaRay(ctx, scaledFish, tailWag, timeSec, rimColor);
      break;
    case 'pufferfish':
      drawPufferfish(ctx, scaledFish, tailWag, timeSec, rimColor);
      break;
    case 'orca':
      drawOrca(ctx, scaledFish, tailWag, timeSec, rimColor);
      break;
    case 'turtle':
      drawTurtle(ctx, scaledFish, tailWag, timeSec, rimColor);
      break;
    case 'marlin':
      drawMarlin(ctx, scaledFish, tailWag, rimColor);
      break;
    case 'anglerfish':
      drawAnglerfish(ctx, scaledFish, tailWag, rimColor);
      break;
    case 'lanternfish':
      drawLanternfish(ctx, scaledFish, tailWag, rimColor);
      break;
    case 'viperfish':
      drawViperfish(ctx, scaledFish, tailWag, rimColor);
      break;
    case 'moray':
      drawMoray(ctx, scaledFish, tailWag);
      break;
    case 'electricEel':
      drawElectricEel(ctx, scaledFish, tailWag);
      break;
    case 'neonTetra':
    default:
      drawNeonTetraOriginal(ctx, scaledSize, tailWag, phase, rimColor);
      break;
  }

  ctx.restore();
}

function drawLegendaryKoiOriginal(
  ctx: CanvasRenderingContext2D,
  size: number,
  tailWag: number,
  phase: number,
  rimColor: string
): void {
  const L = size * 1.15;
  const Hh = L * 0.42;
  const tailFlex = Math.sin(phase - 1.35) * (Hh * 0.34);
  const finFlutter = Math.sin(phase - 0.85) * (Hh * 0.14);

  // Flowing translucent gold caudal tail with S-curve flex & delicate rays
  ctx.save();
  ctx.translate(-L * 0.42, 0);
  ctx.rotate(tailWag * 1.15);
  const tGrad = ctx.createLinearGradient(0, 0, -L * 0.56, 0);
  tGrad.addColorStop(0, 'rgba(255, 215, 0, 0.92)');
  tGrad.addColorStop(0.55, 'rgba(253, 224, 71, 0.65)');
  tGrad.addColorStop(1, 'rgba(254, 249, 195, 0.25)');
  ctx.fillStyle = tGrad;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.quadraticCurveTo(-L * 0.35, -Hh * 0.9 + tailFlex * 0.4, -L * 0.55, -Hh * 0.5 + tailFlex);
  ctx.quadraticCurveTo(-L * 0.4, tailFlex * 0.3, -L * 0.55, Hh * 0.5 + tailFlex);
  ctx.quadraticCurveTo(-L * 0.35, Hh * 0.9 + tailFlex * 0.4, 0, 0);
  ctx.fill();

  ctx.strokeStyle = 'rgba(255, 250, 210, 0.32)';
  ctx.lineWidth = 0.7;
  for (let r = -1; r <= 1; r++) {
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(-L * 0.28, r * Hh * 0.35 + tailFlex * 0.45, -L * 0.52, r * Hh * 0.36 + tailFlex);
    ctx.stroke();
  }
  ctx.restore();

  // Symmetrical translucent lateral koi fins with gradient & gentle wave
  const topFinGrad = ctx.createLinearGradient(L * 0.05, -Hh, -L * 0.22, -Hh * 1.8);
  topFinGrad.addColorStop(0, 'rgba(255, 215, 0, 0.82)');
  topFinGrad.addColorStop(1, 'rgba(254, 249, 195, 0.28)');
  ctx.fillStyle = topFinGrad;
  ctx.beginPath();
  ctx.moveTo(L * 0.05, -Hh);
  ctx.quadraticCurveTo(-L * 0.1, -Hh * 1.8 + finFlutter * 0.5, -L * 0.25, -Hh * 0.9 + finFlutter);
  ctx.lineTo(-L * 0.1, -Hh * 0.7);
  ctx.closePath();
  ctx.fill();

  const botFinGrad = ctx.createLinearGradient(L * 0.05, Hh, -L * 0.22, Hh * 1.8);
  botFinGrad.addColorStop(0, 'rgba(255, 215, 0, 0.82)');
  botFinGrad.addColorStop(1, 'rgba(254, 249, 195, 0.28)');
  ctx.fillStyle = botFinGrad;
  ctx.beginPath();
  ctx.moveTo(L * 0.05, Hh);
  ctx.quadraticCurveTo(-L * 0.1, Hh * 1.8 - finFlutter * 0.5, -L * 0.25, Hh * 0.9 - finFlutter);
  ctx.lineTo(-L * 0.1, Hh * 0.7);
  ctx.closePath();
  ctx.fill();

  // Original oval koi body with rich 4-stop 3D gold shading
  const bg = ctx.createLinearGradient(0, -Hh, 0, Hh);
  bg.addColorStop(0, '#fffbeb');
  bg.addColorStop(0.28, '#fde047');
  bg.addColorStop(0.68, '#f5c542');
  bg.addColorStop(1, '#b45309');
  ctx.fillStyle = bg;
  ctx.beginPath();
  ctx.ellipse(0, 0, L * 0.5, Hh, 0, 0, Math.PI * 2);
  ctx.fill();

  // Signature white pearl & vermilion koi patches
  ctx.fillStyle = 'rgba(255, 255, 255, 0.48)';
  ctx.beginPath();
  ctx.ellipse(L * 0.1, -Hh * 0.2, L * 0.12, Hh * 0.35, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = 'rgba(255, 140, 0, 0.38)';
  ctx.beginPath();
  ctx.ellipse(-L * 0.12, Hh * 0.15, L * 0.1, Hh * 0.3, 0, 0, Math.PI * 2);
  ctx.fill();

  // Luminous golden/theme rim highlight along upper curve
  ctx.strokeStyle = rimColor;
  ctx.lineWidth = 1.1;
  ctx.beginPath();
  ctx.ellipse(0, 0, L * 0.48, Hh * 0.94, 0, -Math.PI * 0.85, -Math.PI * 0.15);
  ctx.stroke();

  // Glossy dark koi eye with catchlight
  const ex = L * 0.32;
  const ey = -Hh * 0.15;
  const er = Math.max(1.5, L * 0.045);
  ctx.fillStyle = '#3a2a00';
  ctx.beginPath();
  ctx.arc(ex, ey, er, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
  ctx.beginPath();
  ctx.arc(ex - er * 0.24, ey - er * 0.28, er * 0.3, 0, Math.PI * 2);
  ctx.fill();
}

export function drawGhostKoiV2(ctx: CanvasRenderingContext2D, gk: GhostKoi): void {
  const facingLeft = gk.vx < 0;
  const phase = gk.tailPhase;
  const tailWag = Math.sin(phase) * 0.28;
  const depthScale = getFishDepthScale(0.76);
  const L = Math.max(8, gk.size * depthScale) * 1.15;
  const Hh = L * 0.42;
  const tailFlex = Math.sin(phase - 1.35) * (Hh * 0.32);

  ctx.save();
  ctx.globalAlpha = 0.5;
  ctx.translate(gk.x, gk.y);
  if (facingLeft) ctx.scale(-1, 1);

  const glowR = Math.max(30, gk.size * depthScale * 1.6);
  const gg = ctx.createRadialGradient(0, 0, 0, 0, 0, glowR);
  gg.addColorStop(0, 'rgba(255, 215, 0, 0.28)');
  gg.addColorStop(1, 'rgba(245, 197, 66, 0)');
  ctx.fillStyle = gg;
  ctx.beginPath();
  ctx.arc(0, 0, glowR, 0, Math.PI * 2);
  ctx.fill();

  ctx.save();
  ctx.translate(-L * 0.42, 0);
  ctx.rotate(tailWag * 1.15);
  const tGrad = ctx.createLinearGradient(0, 0, -L * 0.55, 0);
  tGrad.addColorStop(0, 'rgba(255, 215, 0, 0.45)');
  tGrad.addColorStop(1, 'rgba(254, 249, 195, 0.14)');
  ctx.fillStyle = tGrad;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.quadraticCurveTo(-L * 0.35, -Hh * 0.9 + tailFlex * 0.4, -L * 0.55, -Hh * 0.5 + tailFlex);
  ctx.quadraticCurveTo(-L * 0.4, tailFlex * 0.3, -L * 0.55, Hh * 0.5 + tailFlex);
  ctx.quadraticCurveTo(-L * 0.35, Hh * 0.9 + tailFlex * 0.4, 0, 0);
  ctx.fill();
  ctx.restore();

  const bg = ctx.createLinearGradient(0, -Hh, 0, Hh);
  bg.addColorStop(0, 'rgba(255, 243, 176, 0.45)');
  bg.addColorStop(0.5, 'rgba(245, 197, 66, 0.4)');
  bg.addColorStop(1, 'rgba(184, 134, 11, 0.4)');
  ctx.fillStyle = bg;
  ctx.beginPath();
  ctx.ellipse(0, 0, L * 0.5, Hh, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255, 224, 128, 0.5)';
  ctx.lineWidth = 1;
  ctx.stroke();

  ctx.fillStyle = 'rgba(255, 215, 0, 0.35)';
  ctx.beginPath();
  ctx.moveTo(L * 0.05, -Hh);
  ctx.quadraticCurveTo(-L * 0.1, -Hh * 1.8, -L * 0.25, -Hh * 0.9);
  ctx.lineTo(-L * 0.1, -Hh * 0.7);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(L * 0.05, Hh);
  ctx.quadraticCurveTo(-L * 0.1, Hh * 1.8, -L * 0.25, Hh * 0.9);
  ctx.lineTo(-L * 0.1, Hh * 0.7);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = 'rgba(58, 42, 0, 0.7)';
  ctx.beginPath();
  ctx.arc(L * 0.32, -Hh * 0.15, Math.max(1.5, L * 0.045), 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

function drawMascotOriginal(
  ctx: CanvasRenderingContext2D,
  fish: FishParticle,
  tailWag: number,
  phase: number,
  rimColor: string,
  timeSec: number
): void {
  const scale = fish.size / 40;
  const tailFlex = Math.sin(phase - 1.2) * 3.5;

  ctx.save();
  ctx.scale(scale, scale);

  const auraR = 34 * (0.92 + Math.sin(timeSec * 2 + fish.id) * 0.08);
  const ag = ctx.createRadialGradient(0, 0, 0, 0, 0, auraR);
  ag.addColorStop(0, 'rgba(56, 189, 176, 0.28)');
  ag.addColorStop(0.6, 'rgba(56, 189, 176, 0.1)');
  ag.addColorStop(1, 'rgba(56, 189, 176, 0)');
  ctx.fillStyle = ag;
  ctx.beginPath();
  ctx.arc(0, 0, auraR, 0, Math.PI * 2);
  ctx.fill();

  // Layered origami tail with gradient & subtle S-curve offset
  ctx.save();
  ctx.translate(-14, 0);
  ctx.rotate(tailWag);
  const tGrad = ctx.createLinearGradient(0, 0, -20, 0);
  tGrad.addColorStop(0, '#0e5a63');
  tGrad.addColorStop(1, 'rgba(20, 140, 145, 0.65)');
  ctx.fillStyle = tGrad;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(-20, -16 + tailFlex);
  ctx.lineTo(-12, tailFlex * 0.4);
  ctx.lineTo(-20, 16 + tailFlex);
  ctx.closePath();
  ctx.fill();

  const innerGrad = ctx.createLinearGradient(0, 0, -14, 0);
  innerGrad.addColorStop(0, '#5eead4');
  innerGrad.addColorStop(1, 'rgba(153, 246, 228, 0.5)');
  ctx.fillStyle = innerGrad;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(-14, -9 + tailFlex * 0.7);
  ctx.lineTo(-9, tailFlex * 0.3);
  ctx.lineTo(-14, 9 + tailFlex * 0.7);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  // Translucent gradient dorsal fold fin
  const dGrad = ctx.createLinearGradient(-4, -12, -8, -24);
  dGrad.addColorStop(0, 'rgba(56, 189, 176, 0.9)');
  dGrad.addColorStop(1, 'rgba(153, 246, 228, 0.45)');
  ctx.fillStyle = dGrad;
  ctx.beginPath();
  ctx.moveTo(2, -13);
  ctx.lineTo(-6, -24);
  ctx.lineTo(-8, -11);
  ctx.closePath();
  ctx.fill();

  // Faceted diamond body
  const bg = ctx.createLinearGradient(-16, -15, 20, 15);
  bg.addColorStop(0, '#5eead4');
  bg.addColorStop(0.55, '#1d8a8f');
  bg.addColorStop(1, '#0e5a63');
  ctx.fillStyle = bg;
  ctx.beginPath();
  ctx.moveTo(24, 0);
  ctx.lineTo(2, -15);
  ctx.lineTo(-16, 0);
  ctx.lineTo(2, 15);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = 'rgba(255, 255, 255, 0.2)';
  ctx.beginPath();
  ctx.moveTo(24, 0);
  ctx.lineTo(2, -15);
  ctx.lineTo(2, 0);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = '#f5c542';
  ctx.beginPath();
  ctx.moveTo(24, 0);
  ctx.lineTo(2, 15);
  ctx.lineTo(2, 4);
  ctx.closePath();
  ctx.fill();

  ctx.strokeStyle = 'rgba(255, 255, 255, 0.32)';
  ctx.lineWidth = 0.8;
  ctx.beginPath();
  ctx.moveTo(24, 0);
  ctx.lineTo(-16, 0);
  ctx.moveTo(2, -15);
  ctx.lineTo(2, 15);
  ctx.stroke();

  // Theme rim highlight along upper diamond facet
  ctx.strokeStyle = rimColor;
  ctx.lineWidth = 1.0;
  ctx.beginPath();
  ctx.moveTo(24, 0);
  ctx.lineTo(2, -15);
  ctx.lineTo(-16, 0);
  ctx.stroke();

  // Glossy cyan pupil eye
  ctx.fillStyle = '#0a1a2c';
  ctx.beginPath();
  ctx.arc(13, -2, 2.8, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#7fe4ef';
  ctx.beginPath();
  ctx.arc(13.5, -2.3, 1.3, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(12.6, -2.9, 0.6, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

function drawCherryShrimpOriginal(
  ctx: CanvasRenderingContext2D,
  size: number,
  phase: number,
  rimColor: string
): void {
  const scale = size / 14;
  const legWave = Math.sin(phase * 1.8);
  ctx.save();
  ctx.scale(scale, scale);

  // Twin animated antennae
  ctx.strokeStyle = 'rgba(255, 210, 210, 0.72)';
  ctx.lineWidth = 0.9;
  ctx.beginPath();
  ctx.moveTo(8, -1);
  ctx.quadraticCurveTo(15, -6 + legWave * 1.2, 22, -8 + legWave * 2);
  ctx.moveTo(8, 0);
  ctx.quadraticCurveTo(14, -2.5 - legWave * 0.8, 19, -1.5 - legWave * 1.4);
  ctx.stroke();

  // Little animated swimmeret legs
  ctx.strokeStyle = 'rgba(220, 38, 38, 0.82)';
  ctx.lineWidth = 0.95;
  for (let i = 0; i < 3; i++) {
    const lx = 3 - i * 3;
    const off = Math.sin(phase * 2.2 + i * 1.1) * 1.3;
    ctx.beginPath();
    ctx.moveTo(lx, 2.5);
    ctx.lineTo(lx - 1.5 + off, 6);
    ctx.stroke();
  }

  // Curved 3D cherry-red shrimp body
  const sGrad = ctx.createLinearGradient(0, -4, 0, 4);
  sGrad.addColorStop(0, '#f87171');
  sGrad.addColorStop(0.55, '#ef4444');
  sGrad.addColorStop(1, 'rgba(185, 28, 28, 0.78)');
  ctx.fillStyle = sGrad;
  ctx.beginPath();
  ctx.ellipse(0, 0, 9, 3.5, -Math.PI / 8, 0, Math.PI * 2);
  ctx.fill();

  // Carapace rim sheen
  ctx.strokeStyle = rimColor;
  ctx.lineWidth = 0.7;
  ctx.beginPath();
  ctx.ellipse(0, 0, 8.5, 3.1, -Math.PI / 8, -Math.PI * 0.85, -Math.PI * 0.15);
  ctx.stroke();

  // Tiny dark eye
  ctx.fillStyle = '#090d16';
  ctx.beginPath();
  ctx.arc(6.5, -2.2, 0.9, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

function drawNeonTetraOriginal(
  ctx: CanvasRenderingContext2D,
  size: number,
  tailWag: number,
  phase: number,
  rimColor: string
): void {
  const len = Math.max(1, Math.abs(size));
  const hgt = Math.max(1, Math.abs(size) * 0.34);
  const sFlex = Math.sin(phase - 1.3) * (hgt * 0.45);

  // Subtle translucent dorsal fin
  ctx.fillStyle = 'rgba(190, 235, 255, 0.34)';
  ctx.beginPath();
  ctx.moveTo(len * 0.04, -hgt * 0.85);
  ctx.quadraticCurveTo(-len * 0.12, -hgt * 1.65, -len * 0.22, -hgt * 0.75);
  ctx.closePath();
  ctx.fill();

  // Upper dark olive-blue spine with 3D dorsal-ventral gradient
  const bodyGrad = ctx.createLinearGradient(0, -hgt, 0, hgt);
  bodyGrad.addColorStop(0, '#0c2336');
  bodyGrad.addColorStop(0.45, '#2b5876');
  bodyGrad.addColorStop(0.85, '#9ec9dc');
  bodyGrad.addColorStop(1, '#dcebf2');
  ctx.fillStyle = bodyGrad;
  ctx.beginPath();
  ctx.ellipse(0, 0, Math.max(0.1, len * 0.5), Math.max(0.1, hgt), 0, 0, Math.PI * 2);
  ctx.fill();

  // Radiant Red Tail Section with gradient
  const redGrad = ctx.createLinearGradient(-len * 0.45, 0, -len * 0.1, 0);
  redGrad.addColorStop(0, '#ef4444');
  redGrad.addColorStop(1, 'rgba(255, 43, 79, 0.35)');
  ctx.fillStyle = redGrad;
  ctx.beginPath();
  ctx.moveTo(-len * 0.1, 0);
  ctx.lineTo(-len * 0.45, 0);
  ctx.lineTo(-len * 0.25, hgt * 0.8);
  ctx.closePath();
  ctx.fill();

  // Iconic Glowing Neon Cyan Stripe (additive glow + crisp core)
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  ctx.strokeStyle = 'rgba(0, 247, 255, 0.45)';
  ctx.lineWidth = Math.max(3.2, len * 0.18);
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(len * 0.35, -hgt * 0.1);
  ctx.lineTo(-len * 0.18, -hgt * 0.1);
  ctx.stroke();

  ctx.strokeStyle = '#38f2ff';
  ctx.lineWidth = Math.max(1.8, len * 0.1);
  ctx.beginPath();
  ctx.moveTo(len * 0.35, -hgt * 0.1);
  ctx.lineTo(-len * 0.18, -hgt * 0.1);
  ctx.stroke();
  ctx.restore();

  // Theme dorsal rim highlight
  ctx.strokeStyle = rimColor;
  ctx.lineWidth = 0.8;
  ctx.beginPath();
  ctx.ellipse(0, 0, Math.max(0.1, len * 0.48), Math.max(0.1, hgt * 0.94), 0, -Math.PI * 0.82, -Math.PI * 0.18);
  ctx.stroke();

  // Glossy fish eye
  ctx.fillStyle = '#7dd3fc';
  ctx.beginPath();
  ctx.arc(len * 0.3, -1, 1.7, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#090d16';
  ctx.beginPath();
  ctx.arc(len * 0.31, -1, 0.95, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(len * 0.28, -1.4, 0.45, 0, Math.PI * 2);
  ctx.fill();

  // Translucent caudal tail with S-curve wag
  ctx.save();
  ctx.translate(-len * 0.45, 0);
  ctx.rotate(tailWag * 1.35);
  const tGrad = ctx.createLinearGradient(0, 0, -len * 0.4, 0);
  tGrad.addColorStop(0, 'rgba(255, 120, 140, 0.7)');
  tGrad.addColorStop(1, 'rgba(220, 240, 255, 0.25)');
  ctx.fillStyle = tGrad;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.quadraticCurveTo(-len * 0.2, -hgt * 0.4 + sFlex * 0.4, -len * 0.4, -hgt * 0.8 + sFlex);
  ctx.lineTo(-len * 0.3, sFlex * 0.3);
  ctx.quadraticCurveTo(-len * 0.2, hgt * 0.4 + sFlex * 0.4, -len * 0.4, hgt * 0.8 + sFlex);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}
