import { describe, it, expect, vi } from 'vitest';
import {
  SUPPORTED_SPECIES_V2,
  applyBoidsSchooling,
  drawFishV2,
  drawGhostKoiV2,
  getFishDepthScale,
} from './fishRendererV2';
import {
  THEMES_V2,
  getThemeV2,
  getGroundY,
  initFloraV2,
  getFloraPearlOrigins,
  ParticleSystemV2,
  drawWaterBackgroundV2,
  drawDepthFogV2,
  drawGodRaysAndCausticsV2,
  drawCO2DiffuserV2,
} from './aquascapeObjectsV2';
import { createSingleFish } from './fishRenderer';
import { createGhostKoi } from './ghostKoi';
import { LOCAL_DUMMY_LEGENDARY_ID, syncLocalDummyLegendary } from './AquascapeCanvas';
import { updateFishLifeCycle } from './lifeCycleHelper';

function createRichMockCtx() {
  const calls: string[] = [];
  const gradientMock = () => ({ addColorStop: vi.fn() });
  const handler: ProxyHandler<Record<string, unknown>> = {
    get(target, prop: string) {
      if (prop === '__calls') return calls;
      if (prop in target) return target[prop];
      if (prop === 'createLinearGradient' || prop === 'createRadialGradient') {
        return (..._args: unknown[]) => {
          calls.push(prop);
          return gradientMock();
        };
      }
      return (..._args: unknown[]) => {
        calls.push(prop);
        return undefined;
      };
    },
    set(target, prop: string, value: unknown) {
      target[prop] = value;
      return true;
    },
  };
  return new Proxy(
    {
      fillStyle: '',
      strokeStyle: '',
      lineWidth: 1,
      lineCap: 'butt',
      globalAlpha: 1,
      globalCompositeOperation: 'source-over',
    },
    handler
  ) as unknown as CanvasRenderingContext2D & { __calls: string[] };
}

describe('Aquascape v2 Fish Renderer & Boids', () => {
  it('supports all 19 species in drawFishV2 without throwing', () => {
    expect(SUPPORTED_SPECIES_V2).toHaveLength(19);
    const theme = getThemeV2('daylight');

    for (const species of SUPPORTED_SPECIES_V2) {
      const ctx = createRichMockCtx();
      const fish = createSingleFish(species, 1, 800, 500, new Set());
      expect(fish.z).toBeGreaterThanOrEqual(0.48);
      expect(fish.z).toBeLessThanOrEqual(1.0);
      expect(() => drawFishV2(ctx, fish, theme, 1.5)).not.toThrow();
      expect(ctx.__calls.length).toBeGreaterThan(0);
    }
  });

  it('safely handles negative or zero fish sizes across all species', () => {
    const theme = getThemeV2('moonlight');
    for (const species of SUPPORTED_SPECIES_V2) {
      const ctx = createRichMockCtx();
      const fish = createSingleFish(species, 1, 800, 500, new Set());
      fish.size = -10;
      expect(() => drawFishV2(ctx, fish, theme, 2.0)).not.toThrow();
    }
  });

  it('renders legendary gold koi and ghost koi cleanly', () => {
    const ctx = createRichMockCtx();
    const fish = createSingleFish('neonTetra', 77, 800, 500, new Set(), 'LegendUser', true);
    fish.isLegendary = true;
    expect(() => drawFishV2(ctx, fish, getThemeV2('golden'), 3.2)).not.toThrow();

    const ghostCtx = createRichMockCtx();
    const gk = createGhostKoi(800, 500);
    expect(() => drawGhostKoiV2(ghostCtx, gk)).not.toThrow();
    expect(ghostCtx.__calls.length).toBeGreaterThan(0);
  });

  it('applies Boids schooling only within matching species and z-depth and skips food chasers', () => {
    const f1 = createSingleFish('neonTetra', 1, 800, 500, new Set());
    const f2 = createSingleFish('neonTetra', 2, 800, 500, new Set());
    const fFarZ = createSingleFish('neonTetra', 3, 800, 500, new Set());
    const fChaser = createSingleFish('neonTetra', 4, 800, 500, new Set());

    f1.x = 100;
    f1.y = 200;
    f1.vx = 0.5;
    f1.vy = 0;
    f1.z = 0.85;

    f2.x = 180;
    f2.y = 220;
    f2.vx = 1.2;
    f2.vy = 0.2;
    f2.z = 0.9;

    fFarZ.x = 120;
    fFarZ.y = 210;
    fFarZ.vx = -1.5;
    fFarZ.vy = -0.5;
    fFarZ.z = 0.48; // separated by > 0.28 depth

    fChaser.x = 140;
    fChaser.y = 205;
    fChaser.vx = 0.1;
    fChaser.vy = 0.1;
    fChaser.z = 0.88;

    const initialChaserVx = fChaser.vx;
    applyBoidsSchooling([f1, f2, fFarZ, fChaser], 0.016, {
      skipIds: new Set([fChaser.id]),
    });

    // f1 steers toward f2 in X/Y
    expect(f1.vx).toBeGreaterThan(0.5);
    expect(f1.vy).toBeGreaterThan(0);
    // fChaser is skipped while chasing food
    expect(fChaser.vx).toBe(initialChaserVx);
    // fFarZ had no neighbors within maxZDiff, so stays unchanged
    expect(fFarZ.vx).toBe(-1.5);
  });

  it('computes depth scale consistently', () => {
    expect(getFishDepthScale(undefined)).toBeCloseTo(0.62 + 0.78 * 0.44);
    expect(getFishDepthScale(0.5)).toBeCloseTo(0.84);
    expect(getFishDepthScale(1.0)).toBeCloseTo(1.06);
  });
});

describe('Aquascape v2 Environment Objects & ParticleSystemV2', () => {
  it('resolves all lighting modes including golden and sunset aliases', () => {
    expect(getThemeV2('daylight')).toBe(THEMES_V2.daylight);
    expect(getThemeV2('moonlight')).toBe(THEMES_V2.moonlight);
    expect(getThemeV2('golden')).toBe(THEMES_V2.golden);
    expect(getThemeV2('sunset')).toBe(THEMES_V2.sunset);
    expect(getThemeV2('golden').water).toEqual(THEMES_V2.sunset.water);
  });

  it('initializes flora layers and pearl origins from plants', () => {
    const flora = initFloraV2(1200, 700);
    expect(flora.back.length).toBeGreaterThan(0);
    expect(flora.mid.length).toBeGreaterThan(0);
    const origins = getFloraPearlOrigins(flora);
    expect(origins.length).toBe(flora.back.length + flora.mid.length);
  });

  it('caps CO2 bubbles and fires onSurfacePop when large bubbles reach surface', () => {
    const ps = new ParticleSystemV2();
    ps.initBokeh(800, 500);
    expect(ps.particles.length).toBeGreaterThan(0);

    for (let i = 0; i < 200; i++) {
      ps.addBubble({
        x: 700,
        y: 250,
        r: 1,
        vy: 1,
        vx: 0,
        phase: 0,
        wobble: 1,
        alpha: 0.5,
        isCo2: true,
      });
    }
    expect(ps.bubbles.length).toBe(120);

    ps.bubbles = [
      {
        x: 200,
        y: 17,
        r: 2.2,
        vy: 1.5,
        vx: 0,
        phase: 0,
        wobble: 1,
        alpha: 0.6,
        isCo2: false,
      },
    ];

    const onSurfacePop = vi.fn();
    const ctx = createRichMockCtx();
    ps.updateAndDraw(ctx, 0.05, 1.0, 800, 500, 1.0, { onSurfacePop });
    expect(onSurfacePop).toHaveBeenCalledTimes(1);
    expect(ps.ripples.length).toBeGreaterThanOrEqual(1);
  });

  it('draws background, fog, god rays, and CO2 diffuser without errors', () => {
    const ctx = createRichMockCtx();
    const theme = getThemeV2('daylight');
    const ps = new ParticleSystemV2();
    expect(getGroundY(500)).toBe(454);
    expect(() => {
      drawWaterBackgroundV2(ctx, 800, 500, theme);
      drawDepthFogV2(ctx, 800, 500, theme);
      drawCO2DiffuserV2(ctx, 800, 500, true, 1.0, ps);
      drawGodRaysAndCausticsV2(ctx, 800, 500, 2.0, 1.0, theme);
    }).not.toThrow();
    expect(ps.bubbles.length).toBeLessThanOrEqual(2);
  });

  it('adds one dummy Legendary Koi in local mode when enabled and strips it in Supabase mode', () => {
    const baseFish = [createSingleFish('neonTetra', 1, 800, 500, new Set())];
    const withDummy = syncLocalDummyLegendary(baseFish, 800, 500, true, false);
    expect(withDummy).toHaveLength(2);
    const dummy = withDummy.find((f) => f.id === LOCAL_DUMMY_LEGENDARY_ID);
    expect(dummy).toBeDefined();
    expect(dummy?.isLegendary).toBe(true);
    expect(dummy?.name).toBe('Shining Gold');

    // Calling again should not duplicate
    const withDummyAgain = syncLocalDummyLegendary(withDummy, 800, 500, true, false);
    expect(withDummyAgain).toHaveLength(2);

    // Legendary fish should stay immortal in lifecycle
    const life = updateFishLifeCycle(dummy!, 1000, { enableLifeCycle: true });
    expect(life.rebornNeeded).toBe(false);

    // Stripped when supabaseMode=true or disabled
    expect(syncLocalDummyLegendary(withDummy, 800, 500, true, true)).toHaveLength(1);
    expect(syncLocalDummyLegendary(withDummy, 800, 500, false, false)).toHaveLength(1);
  });
});
