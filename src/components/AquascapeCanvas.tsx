import React, { useEffect, useRef, useState, useCallback } from 'react';
import { AquascapeSettings, FishParticle, FoodParticle, FishSpeciesType } from '../types';
import { aquascapeAudio } from './AquascapeAudio';
import { aquascapeEvents, CommunalFishInput } from './aquascapeEvents';
import {
  createFishSchool,
  syncFishSchool,
  adjustFishPositionsForResize,
  createSingleFish,
  drawFishNametag,
  getFishOrientation,
} from './fishRenderer';
import {
  applyBoidsSchooling,
  drawFishV2,
  drawGhostKoiV2,
  getFishDepthScale,
  SUPPORTED_SPECIES_V2,
} from './fishRendererV2';
import {
  HardscapeCache,
  FloraStateV2,
  ParticleSystemV2,
  getThemeV2,
  getGroundY,
  initFloraV2,
  drawFloraV2,
  getFloraPearlOrigins,
  drawWaterBackgroundV2,
  drawDepthFogV2,
  drawCO2DiffuserV2,
  drawGodRaysAndCausticsV2,
} from './aquascapeObjectsV2';
import { getFishName, getActiveCommunalFishes } from '../data/fishCatalog';
import { isSupabaseModeActive } from '../services/supabaseFishService';
import { normalizeName } from '../services/streakCalculations';
import { getLegendaryNames, getTodayLegendaryList } from '../services/legendaryService';
import { shouldTeaseLegend } from '../services/legendaryPresence';
import { GhostKoi, createGhostKoi, updateGhostKoi } from './ghostKoi';
import { resolveLighting } from '../data/lightingUtils';
import { recordKuaciEaten, getStreakFor } from '../services/streakService';
import {
  updateFishLifeCycle,
  feedFishKuaci,
  spawnBabyFish,
  getFishStageScale,
} from './lifeCycleHelper';
import { generateKuaciBatch, updateKuaciParticle, drawKuaciParticle } from './kuaciHelper';

interface CanvasProps {
  settings: AquascapeSettings;
  onFeed?: () => void;
  className?: string;
  isHeroOnly?: boolean;
  cleanMode?: boolean;
  onRegenerate?: (count?: number) => void;
}

/** Fixed base size for legendary gold koi — ensures consistent size regardless of original species. */
const LEGENDARY_KOI_BASE_SIZE = 40;
export const LOCAL_DUMMY_LEGENDARY_ID = -999;

export function syncLocalDummyLegendary(
  list: FishParticle[],
  width: number,
  height: number,
  enabled: boolean,
  supabaseMode: boolean
): FishParticle[] {
  if (supabaseMode || !enabled) {
    return list.filter((f) => f.id !== LOCAL_DUMMY_LEGENDARY_ID);
  }
  const existing = list.find((f) => f.id === LOCAL_DUMMY_LEGENDARY_ID);
  if (existing) {
    existing.isLegendary = true;
    return list;
  }
  const dummy: FishParticle = {
    id: LOCAL_DUMMY_LEGENDARY_ID,
    name: 'Shining Gold',
    x: width * 0.42 + Math.random() * (width * 0.2),
    y: height * 0.28 + Math.random() * (height * 0.28),
    vx: 0.9,
    vy: 0.08,
    size: LEGENDARY_KOI_BASE_SIZE * getFishStageScale('adult'),
    baseSize: LEGENDARY_KOI_BASE_SIZE,
    type: 'angelfish',
    color: '#f5c542',
    secondaryColor: '#fff3b0',
    angle: 0,
    tailPhase: Math.random() * Math.PI * 2,
    tailSpeed: 0.14,
    z: 0.84,
    hunger: 15,
    eatenCount: 0,
    stage: 'adult',
    growthPoints: 6,
    ageSec: 30,
    fadeOpacity: 1.0,
    isLegendary: true,
  };
  return [...list, dummy];
}

function assignDefaultDepth(fish: FishParticle): FishParticle {
  if (typeof fish.z === 'number') return fish;
  return {
    ...fish,
    z: fish.type === 'cherryShrimp' ? 0.88 : 0.48 + Math.random() * 0.52,
  };
}

export function applyCommunalFishesToSchool(
  currentFish: FishParticle[],
  communalList: CommunalFishInput[],
  width: number,
  height: number
): FishParticle[] {
  if (!communalList || communalList.length === 0) return currentFish;

  const usedNames = new Set<string>(currentFish.map((f) => f.name));
  const communalFish: FishParticle[] = [];

  communalList.forEach((communal, idx) => {
    const existing = currentFish.find(
      (f) =>
        f.isCommunal &&
        !communalFish.includes(f) &&
        ((f.communalId !== undefined && f.communalId === communal.id) ||
          (f.name === communal.name && f.type === communal.species))
    );

    if (existing) {
      existing.name = communal.name;
      existing.type = communal.species;
      existing.isCommunal = true;
      existing.communalId = communal.id;
      if (typeof existing.z !== 'number') {
        existing.z = communal.species === 'cherryShrimp' ? 0.88 : 0.48 + Math.random() * 0.52;
      }
      communalFish.push(existing);
    } else {
      const newFish = createSingleFish(
        communal.species,
        Date.now() + idx + 5000,
        width,
        height,
        usedNames,
        communal.name,
        true
      );
      newFish.communalId = communal.id;
      usedNames.add(newFish.name);
      communalFish.push(newFish);
    }
  });

  const regularFish = currentFish.filter((f) => !f.isCommunal);
  return [...regularFish, ...communalFish];
}

export const AquascapeCanvas: React.FC<CanvasProps> = ({
  settings,
  className = '',
  isHeroOnly = false,
  cleanMode = false,
  onRegenerate,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const settingsRef = useRef<AquascapeSettings>(settings);
  const cleanModeRef = useRef(cleanMode);

  useEffect(() => {
    settingsRef.current = settings;
  }, [settings]);

  useEffect(() => {
    cleanModeRef.current = cleanMode;
  }, [cleanMode]);

  // Entities and v2 scene systems stored in refs for 60fps rendering without React re-render lag
  const fishRef = useRef<FishParticle[]>([]);
  const foodRef = useRef<FoodParticle[]>([]);
  const legendaryTrailRef = useRef<Map<number, { x: number; y: number }[]>>(new Map());
  const ghostRef = useRef<GhostKoi | null>(null);
  const ghostActiveRef = useRef(false);

  const hardscapeRef = useRef<HardscapeCache | null>(null);
  const floraRef = useRef<FloraStateV2>({ back: [], mid: [] });
  const floraOriginsRef = useRef<Array<{ x: number; y: number }>>([]);
  const particlesRef = useRef<ParticleSystemV2>(new ParticleSystemV2());

  const mouseRef = useRef<{ x: number; y: number; isDown: boolean; active: boolean }>({
    x: -1000,
    y: -1000,
    isDown: false,
    active: false,
  });

  const [fishCount, setFishCount] = useState(8);
  const [foodCount, setFoodCount] = useState(0);

  const tagLegendary = useCallback((list: FishParticle[]) => {
    const names = getLegendaryNames();
    const allowDummy = !isSupabaseModeActive() && settingsRef.current.dummyLegendary === true;
    list.forEach((f) => {
      if (f.id === LOCAL_DUMMY_LEGENDARY_ID) {
        f.isLegendary = allowDummy;
      } else {
        f.isLegendary = f.isCommunal === true && names.has(normalizeName(f.name));
      }
    });
  }, []);

  // Initialize plants, particles & fish based on canvas dimensions
  const initAquascape = useCallback(
    (width: number, height: number) => {
      const flora = initFloraV2(width, height);
      floraRef.current = flora;
      floraOriginsRef.current = getFloraPearlOrigins(flora);

      particlesRef.current.initBokeh(width, height);
      if (particlesRef.current.bubbles.length === 0) {
        particlesRef.current.seedAmbientBubbles(width, height, 24);
      }

      const defaultDensity = 11;
      const targetDensity = settingsRef.current.fishDensity ?? defaultDensity;
      const activeSpecies: FishSpeciesType[] =
        settingsRef.current.activeSpecies && settingsRef.current.activeSpecies.length > 0
          ? settingsRef.current.activeSpecies
          : SUPPORTED_SPECIES_V2;

      const supabaseMode = isSupabaseModeActive();

      if (fishRef.current.length === 0) {
        const existing = aquascapeEvents.getExistingFishWithSize();
        const existingLive = existing.fish;
        let fish: FishParticle[];

        if (existingLive && existingLive.length > 0) {
          const srcW = existing.width && existing.width > 0 ? existing.width : width;
          const srcH = existing.height && existing.height > 0 ? existing.height : height;
          fish = existingLive.map((f) =>
            assignDefaultDepth({
              ...f,
              id: f.id,
              x: Math.min(Math.max(20, (f.x / srcW) * width), width - 20),
              y: Math.min(Math.max(20, (f.y / srcH) * height), height - 20),
            })
          );
        } else {
          fish = createFishSchool(width, height, targetDensity, activeSpecies, supabaseMode);
        }

        const communalList = getActiveCommunalFishes();
        if (communalList.length > 0) {
          fish = applyCommunalFishesToSchool(fish, communalList, width, height);
        }

        fishRef.current = syncLocalDummyLegendary(
          fish,
          width,
          height,
          settingsRef.current.dummyLegendary === true,
          supabaseMode
        );
        tagLegendary(fishRef.current);
        setFishCount(fishRef.current.length);
      } else {
        const communalList = getActiveCommunalFishes();
        if (communalList.length > 0) {
          fishRef.current = applyCommunalFishesToSchool(
            fishRef.current,
            communalList,
            width,
            height
          );
        }
        fishRef.current = syncLocalDummyLegendary(
          fishRef.current,
          width,
          height,
          settingsRef.current.dummyLegendary === true,
          supabaseMode
        );
        adjustFishPositionsForResize(fishRef.current, width, height);
        tagLegendary(fishRef.current);
        setFishCount(fishRef.current.length);
      }
    },
    [tagLegendary]
  );

  // Drop food function (callable via button or click)
  const dropFood = useCallback((targetX?: number, targetY?: number) => {
    const rect = containerRef.current?.getBoundingClientRect();
    const cssWidth = rect && rect.width > 0 ? rect.width : 800;
    const dropX = targetX !== undefined ? targetX : cssWidth * 0.5 + (Math.random() * 200 - 100);
    const dropY = targetY !== undefined ? Math.min(targetY, 80) : 10;

    const newFood = generateKuaciBatch(dropX, dropY);
    foodRef.current = [...foodRef.current, ...newFood];
    setFoodCount(foodRef.current.length);

    particlesRef.current.addRipple(dropX, 16, 26, 0.8);

    fishRef.current.forEach((f) => {
      f.hunger = 100;
    });

    aquascapeAudio.playBubblePop();
  }, []);

  // Instant fish spawn triggered manually by user ("Lahirkan Bayi Ikan")
  const spawnBaby = useCallback(() => {
    if (!canvasRef.current || !containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const speciesList =
      settingsRef.current.activeSpecies && settingsRef.current.activeSpecies.length > 0
        ? settingsRef.current.activeSpecies
        : (['neonTetra', 'rasbora', 'guppy'] as FishSpeciesType[]);

    const candidates = speciesList.filter((s) => s !== 'mascot');
    const pickedSpecies =
      candidates.length > 0
        ? candidates[Math.floor(Math.random() * candidates.length)]
        : speciesList[0];

    const usedNames = new Set(fishRef.current.map((f) => f.name));
    const baby = spawnBabyFish(rect.width, rect.height, pickedSpecies, usedNames);

    particlesRef.current.addRipple(baby.x, baby.y, 20, 0.8);
    aquascapeAudio.playBubblePop();

    fishRef.current.push(baby);
    setFishCount(fishRef.current.length);

    if (onRegenerate) {
      onRegenerate(1);
    }
  }, [onRegenerate]);

  const syncCommunalFish = useCallback(
    (communalList: Array<{ id?: string | number; name: string; species: FishSpeciesType }>) => {
      if (!containerRef.current) return;
      const rect = containerRef.current.getBoundingClientRect();
      const w = rect.width > 0 ? rect.width : 800;
      const h = rect.height > 0 ? rect.height : 500;

      const synced = applyCommunalFishesToSchool(fishRef.current, communalList, w, h);
      fishRef.current = syncLocalDummyLegendary(
        synced,
        w,
        h,
        settingsRef.current.dummyLegendary === true,
        isSupabaseModeActive()
      );
      tagLegendary(fishRef.current);
      setFishCount(fishRef.current.length);
      aquascapeEvents.notifyFishRosterChanged();
    },
    [tagLegendary]
  );

  const spawnFish = useCallback(
    (species: FishSpeciesType, name?: string) => {
      if (!containerRef.current) return undefined;
      const rect = containerRef.current.getBoundingClientRect();
      const w = rect.width > 0 ? rect.width : 800;
      const h = rect.height > 0 ? rect.height : 500;

      const usedNames = new Set(fishRef.current.map((f) => f.name));
      const finalName = name || getFishName(species, usedNames);

      const newFish = createSingleFish(
        species,
        Date.now() + Math.floor(Math.random() * 1000),
        w,
        h,
        usedNames,
        finalName,
        true
      );

      particlesRef.current.addRipple(newFish.x, 16, 24, 0.9);
      aquascapeAudio.playBubblePop();

      fishRef.current.push(newFish);
      tagLegendary(fishRef.current);
      setFishCount(fishRef.current.length);
      aquascapeEvents.notifyFishRosterChanged();
      return newFish;
    },
    [tagLegendary]
  );

  const highlightFish = useCallback(
    (name: string, opts: { hover?: boolean; focus?: boolean }) => {
      const target = normalizeName(name);
      fishRef.current.forEach((f) => {
        if (normalizeName(f.name) === target) {
          if (opts.hover) f.hovered = true;
          if (opts.focus) f.highlightUntil = Date.now() + 4000;
        }
      });
    },
    []
  );

  const clearFishHighlight = useCallback((name?: string) => {
    const target = name ? normalizeName(name) : null;
    fishRef.current.forEach((f) => {
      if (target === null || normalizeName(f.name) === target) {
        f.hovered = false;
      }
    });
  }, []);

  // Ghost koi is active only in the full Zen canvas, in Supabase mode, while no legend exists today.
  useEffect(() => {
    const recompute = () => {
      ghostActiveRef.current =
        !isHeroOnly && isSupabaseModeActive() && shouldTeaseLegend(getTodayLegendaryList());
      if (!ghostActiveRef.current) ghostRef.current = null;
    };
    recompute();
    const unsub = aquascapeEvents.onLegendaryUpdated(recompute);
    return unsub;
  }, [isHeroOnly]);

  const canvasIdRef = useRef<string>(isHeroOnly ? 'hero' : `zen-${Math.random()}`);

  // Register with aquascapeEvents provider
  useEffect(() => {
    const unregister = aquascapeEvents.registerProvider(canvasIdRef.current, {
      dropFood: (x, y) => dropFood(x, y),
      spawnBaby: () => spawnBaby(),
      getFishList: () => fishRef.current,
      renameFish: (id, newName) => {
        const target = fishRef.current.find((f) => f.id === id);
        if (target) {
          target.name = newName;
        }
      },
      syncCommunalFish: (fishes) => syncCommunalFish(fishes),
      spawnFish: (species, name) => spawnFish(species, name),
      highlightFish: (name, opts) => highlightFish(name, opts),
      clearFishHighlight: (name) => clearFishHighlight(name),
      getCanvasSize: () => {
        const rect = containerRef.current?.getBoundingClientRect();
        return {
          width: rect && rect.width > 0 ? rect.width : 800,
          height: rect && rect.height > 0 ? rect.height : 500,
        };
      },
    });

    return () => {
      unregister();
    };
  }, [dropFood, spawnBaby, syncCommunalFish, spawnFish, highlightFish, clearFishHighlight]);

  // Re-apply catalog names when asynchronously loaded
  useEffect(() => {
    const unsubscribe = aquascapeEvents.onCatalogLoaded(() => {
      const usedNames = new Set(
        fishRef.current.filter((f) => f.isCommunal).map((f) => f.name)
      );
      fishRef.current.forEach((f) => {
        if (!f.isCommunal && f.id !== LOCAL_DUMMY_LEGENDARY_ID) {
          f.name = getFishName(f.type, usedNames);
        }
      });
      aquascapeEvents.notifyFishRosterChanged();
    });
    return () => unsubscribe();
  }, []);

  // Re-tag legendary fish whenever the winner set changes.
  useEffect(() => {
    const unsub = aquascapeEvents.onLegendaryUpdated(() => {
      tagLegendary(fishRef.current);
      aquascapeEvents.notifyFishRosterChanged();
    });
    return () => unsub();
  }, [tagLegendary]);

  // Dynamically synchronize fish population when density or active species change
  useEffect(() => {
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const w = rect.width > 0 ? rect.width : 800;
    const h = rect.height > 0 ? rect.height : 500;

    if (fishRef.current.length === 0) {
      const existing = aquascapeEvents.getExistingFishWithSize();
      if (existing.fish && existing.fish.length > 0) {
        const srcW = existing.width && existing.width > 0 ? existing.width : w;
        const srcH = existing.height && existing.height > 0 ? existing.height : h;
        fishRef.current = existing.fish.map((f) =>
          assignDefaultDepth({
            ...f,
            x: Math.min(Math.max(20, (f.x / srcW) * w), w - 20),
            y: Math.min(Math.max(20, (f.y / srcH) * h), h - 20),
          })
        );
      }
    }

    const defaultDensity = 11;
    const targetDensity = settings.fishDensity || defaultDensity;
    const activeSpecies: FishSpeciesType[] =
      settings.activeSpecies && settings.activeSpecies.length > 0
        ? settings.activeSpecies
        : SUPPORTED_SPECIES_V2;

    const supabaseMode = isSupabaseModeActive();
    const existingDummy = fishRef.current.find((f) => f.id === LOCAL_DUMMY_LEGENDARY_ID);
    const synced = syncFishSchool(
      fishRef.current.filter((f) => f.id !== LOCAL_DUMMY_LEGENDARY_ID),
      targetDensity,
      activeSpecies,
      w,
      h,
      supabaseMode
    );
    const withDummy = existingDummy ? [...synced, existingDummy] : synced;
    fishRef.current = syncLocalDummyLegendary(
      withDummy,
      w,
      h,
      settings.dummyLegendary === true,
      supabaseMode
    );
    tagLegendary(fishRef.current);
    setFishCount(fishRef.current.length);
    aquascapeEvents.notifyFishRosterChanged();
  }, [settings.fishDensity, settings.activeSpecies, settings.dummyLegendary, tagLegendary]);

  // Main Canvas animation loop (v2 2.5D render pipeline)
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    if (!hardscapeRef.current) {
      hardscapeRef.current = new HardscapeCache();
    }

    let animationFrameId: number;
    let lastTime = performance.now();
    let sizedForW = 0;
    let sizedForH = 0;

    const applyCanvasSize = (cssW: number, cssH: number, reinit: boolean) => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(cssW * dpr);
      canvas.height = Math.round(cssH * dpr);
      canvas.style.width = `${cssW}px`;
      canvas.style.height = `${cssH}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      sizedForW = cssW;
      sizedForH = cssH;

      const lighting = resolveLighting(settingsRef.current.lighting);
      hardscapeRef.current?.build(cssW, cssH, dpr, lighting);

      if (reinit) {
        initAquascape(cssW, cssH);
      }
    };

    const handleResize = () => {
      if (!containerRef.current || !canvas) return;
      const rect = containerRef.current.getBoundingClientRect();
      if (rect.width < 1 || rect.height < 1) {
        requestAnimationFrame(handleResize);
        return;
      }
      applyCanvasSize(rect.width, rect.height, true);
    };

    handleResize();
    const resizeObserver = new ResizeObserver(handleResize);
    if (containerRef.current) {
      resizeObserver.observe(containerRef.current);
    }
    requestAnimationFrame(handleResize);
    const onWinResize = () => handleResize();
    window.addEventListener('resize', onWinResize);

    const render = (currentTime: number) => {
      const rawDt = (currentTime - lastTime) / 1000;
      const dt = Math.max(0, Math.min(rawDt, 0.1));
      lastTime = currentTime;
      const timeSec = currentTime * 0.001;

      if (!containerRef.current) return;
      const currentSettings = settingsRef.current;
      if (isHeroOnly && currentSettings.zenMode) {
        animationFrameId = requestAnimationFrame(render);
        return;
      }

      const rect = containerRef.current.getBoundingClientRect();
      if (
        rect.width >= 1 &&
        rect.height >= 1 &&
        (Math.abs(rect.width - sizedForW) > 1 || Math.abs(rect.height - sizedForH) > 1)
      ) {
        applyCanvasSize(rect.width, rect.height, sizedForW === 0 || sizedForH === 0);
      }

      const w = rect.width;
      const h = rect.height;
      if (w < 1 || h < 1) {
        animationFrameId = requestAnimationFrame(render);
        return;
      }

      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const lighting = resolveLighting(currentSettings.lighting);
      const theme = getThemeV2(lighting);
      const hardscape = hardscapeRef.current;
      hardscape?.build(w, h, dpr, lighting);

      const flowMultiplier =
        currentSettings.waterFlow === 'calm' ? 0.6 : currentSettings.waterFlow === 'lively' ? 1.6 : 1.0;
      const groundY = getGroundY(h);

      // -------------------------------------------------------------
      // 1. Water Backdrop, Back Hardscape & Back Flora
      // -------------------------------------------------------------
      drawWaterBackgroundV2(ctx, w, h, theme);
      hardscape?.drawBack(ctx, w, h);
      if (currentSettings.showFlora) {
        drawFloraV2(ctx, floraRef.current.back, timeSec, flowMultiplier, true);
      }

      // -------------------------------------------------------------
      // 2. Fish Simulation Pass (Lifecycle, Kuaci Search, Boids & Physics)
      // -------------------------------------------------------------
      const enableLifeCycle = isSupabaseModeActive()
        ? false
        : currentSettings.enableLifeCycle ?? true;
      const usedNames = new Set(fishRef.current.map((f) => f.name));
      const targetFoodByFish = new Map<number, FoodParticle>();
      const chasingFoodIds = new Set<number>();

      // 2a. Lifecycle & Kuaci targeting
      for (let i = fishRef.current.length - 1; i >= 0; i--) {
        const fish = fishRef.current[i];

        const { rebornNeeded } = updateFishLifeCycle(fish, dt, { enableLifeCycle });
        if (rebornNeeded) {
          legendaryTrailRef.current.delete(fish.id);
          const baby = spawnBabyFish(w, h, fish.type, usedNames);
          fishRef.current[i] = baby;
          particlesRef.current.addRipple(baby.x, baby.y, 20, 0.8);
          if (onRegenerate) {
            onRegenerate(1);
          }
          continue;
        }

        const effectiveBase = fish.isLegendary ? LEGENDARY_KOI_BASE_SIZE : fish.baseSize;
        fish.size = effectiveBase * getFishStageScale(fish.stage);

        if (foodRef.current.length > 0) {
          let targetFood: FoodParticle | null = null;
          let minDist = 300;
          for (const flake of foodRef.current) {
            const d = Math.hypot(flake.x - fish.x, flake.y - fish.y);
            if (d < minDist) {
              minDist = d;
              targetFood = flake;
            }
          }
          if (targetFood) {
            targetFoodByFish.set(fish.id, targetFood);
            chasingFoodIds.add(fish.id);
          }
        }
      }

      // 2b. Boids schooling for schooling species not actively chasing food
      applyBoidsSchooling(fishRef.current, dt, { skipIds: chasingFoodIds });

      // 2c. Steering, food eating, clamping & orientation
      const nowMs = Date.now();
      const highlightMap = new Map<number, { isHovered: boolean; isFocus: boolean }>();

      for (const fish of fishRef.current) {
        const targetFood = targetFoodByFish.get(fish.id) || null;
        if (targetFood) {
          const dx = targetFood.x - fish.x;
          const dy = targetFood.y - fish.y;
          const dist = Math.hypot(dx, dy) || 1;
          const chase = fish.type === 'cherryShrimp' ? 0.28 : 0.15;
          fish.vx += (dx / dist) * chase;
          fish.vy += (dy / dist) * chase;

          const visualSize = fish.size * getFishDepthScale(fish.z);
          if (dist < Math.max(fish.size, visualSize) * 0.6) {
            targetFood.eaten = true;
            const growth = feedFishKuaci(fish);
            if (fish.isCommunal && fish.name) {
              recordKuaciEaten(fish.name, 1);
            }
            if (growth.grew) {
              particlesRef.current.addRipple(fish.x, fish.y, 22, 0.85);
            }
            particlesRef.current.addRipple(fish.x, fish.y, 12, 0.5);
            aquascapeAudio.playBubblePop();
          }
        } else {
          if (fish.type === 'mascot') {
            fish.vx += (Math.random() - 0.5) * 0.05;
            fish.vy += (Math.random() - 0.5) * 0.04;
            if (mouseRef.current.active) {
              const mdx = fish.x - mouseRef.current.x;
              const mdy = fish.y - mouseRef.current.y;
              const mDist = Math.hypot(mdx, mdy);
              if (mDist < 140 && mDist > 0) {
                fish.vx += (mdx / mDist) * 0.3;
                fish.vy += (mdy / mDist) * 0.2;
              }
            }
          } else if (fish.type === 'cherryShrimp') {
            fish.vx += Math.sin(timeSec * 0.8 + fish.id) * 0.06 + (Math.random() - 0.5) * 0.04;
            const floorZone = groundY - 26;
            if (fish.y < floorZone) {
              fish.vy += 0.05;
            } else {
              fish.vy += (Math.random() - 0.5) * 0.04;
              if (fish.y > groundY - 6) fish.vy -= 0.06;
            }
          } else if (fish.type === 'angelfish') {
            fish.vx += (Math.random() - 0.5) * 0.04;
            fish.vy += (Math.random() - 0.5) * 0.03;
            if (fish.y > h * 0.65) fish.vy -= 0.06;
            if (fish.y < h * 0.15) fish.vy += 0.06;
          } else if (fish.type === 'guppy') {
            fish.vx += (Math.random() - 0.5) * 0.08;
            fish.vy += (Math.random() - 0.5) * 0.07;
            if (fish.y > h * 0.55) fish.vy -= 0.07;
            if (fish.y < h * 0.12) fish.vy += 0.07;
          } else if (fish.type === 'whale') {
            fish.vx += (Math.random() - 0.5) * 0.02;
            fish.vy += (Math.random() - 0.5) * 0.02;
            if (fish.y > h * 0.72) fish.vy -= 0.04;
            if (fish.y < h * 0.3) fish.vy += 0.04;
          } else if (fish.type === 'dolphin') {
            fish.vx += (Math.random() - 0.5) * 0.07;
            fish.vy = Math.sin(timeSec * 2.2 + fish.id) * 0.28;
            if (fish.y > h * 0.65) fish.vy -= 0.08;
            if (fish.y < h * 0.12) fish.vy += 0.08;
          } else if (fish.type === 'shark') {
            fish.vx += (Math.random() - 0.5) * 0.06;
            fish.vy += (Math.random() - 0.5) * 0.04;
            if (fish.y > h * 0.68) fish.vy -= 0.05;
            if (fish.y < h * 0.2) fish.vy += 0.05;
          } else if (fish.type === 'mantaRay') {
            fish.vx += (Math.random() - 0.5) * 0.03;
            fish.vy = Math.sin(timeSec * 1.2 + fish.id) * 0.2;
            if (fish.y > h * 0.68) fish.vy -= 0.05;
            if (fish.y < h * 0.25) fish.vy += 0.05;
          } else if (fish.type === 'pufferfish') {
            fish.vx += (Math.random() - 0.5) * 0.05;
            fish.vy += (Math.random() - 0.5) * 0.05;
            if (fish.y > h * 0.68) fish.vy -= 0.05;
            if (fish.y < h * 0.2) fish.vy += 0.05;
          } else {
            if (fish.y < h * 0.18) fish.vy += 0.06;
            if (fish.y > Math.min(h * 0.78, groundY - 24)) fish.vy -= 0.06;
            fish.vx += (Math.random() - 0.5) * 0.1;
            fish.vy += (Math.random() - 0.5) * 0.08;
          }
        }

        const speed = Math.hypot(fish.vx, fish.vy);
        let maxSpeed = 3.0;
        if (fish.type === 'whale') maxSpeed = 1.2;
        else if (fish.type === 'cherryShrimp') maxSpeed = 2.0;
        else if (fish.type === 'mantaRay') maxSpeed = 1.5;
        else if (fish.type === 'angelfish') maxSpeed = 1.6;
        else if (fish.type === 'pufferfish') maxSpeed = 1.8;
        else if (fish.type === 'mascot') maxSpeed = 2.2;
        else if (fish.type === 'shark') maxSpeed = 2.5;
        else if (fish.type === 'dolphin') maxSpeed = 2.8;
        else if (fish.type === 'marlin') maxSpeed = 3.4;
        else if (fish.type === 'anglerfish') maxSpeed = 1.3;
        else if (fish.type === 'lanternfish') maxSpeed = 2.2;
        else if (fish.type === 'viperfish') maxSpeed = 2.0;
        else if (fish.type === 'moray') maxSpeed = 1.4;
        else if (fish.type === 'electricEel') maxSpeed = 1.5;

        if (speed > maxSpeed) {
          fish.vx = (fish.vx / speed) * maxSpeed;
          fish.vy = (fish.vy / speed) * maxSpeed;
        }

        fish.x += fish.vx * flowMultiplier;
        fish.y += fish.vy * flowMultiplier;

        const marginX = Math.max(35, fish.size * 0.75);
        const marginY = Math.max(45, fish.size * 0.45);
        const minY = Math.min(marginY, Math.max(24, groundY - 14));
        const maxY = Math.max(
          minY,
          groundY - (fish.type === 'cherryShrimp' ? 6 : Math.max(10, fish.size * 0.3))
        );

        if (fish.x < marginX) {
          fish.vx = Math.abs(fish.vx) * 0.8 + 0.3;
        } else if (fish.x > w - marginX) {
          fish.vx = -Math.abs(fish.vx) * 0.8 - 0.3;
        }

        if (fish.y < minY) {
          fish.vy = Math.abs(fish.vy) * 0.7 + 0.2;
        } else if (fish.y > maxY) {
          fish.vy = -Math.abs(fish.vy) * 0.7 - 0.2;
        }

        fish.x = Math.min(Math.max(fish.x, marginX), Math.max(marginX, w - marginX));
        fish.y = Math.min(Math.max(fish.y, minY), maxY);

        const { isFacingLeft, pitch } = getFishOrientation(fish.vx, fish.vy);
        fish.angle = isFacingLeft ? Math.PI - pitch : pitch;
        fish.tailPhase += fish.tailSpeed * (0.8 + speed * 0.8);

        if (fish.isLegendary) {
          let trail = legendaryTrailRef.current.get(fish.id);
          if (!trail) {
            trail = [];
            legendaryTrailRef.current.set(fish.id, trail);
          }
          trail.push({ x: fish.x, y: fish.y });
          if (trail.length > 14) trail.shift();
        } else if (legendaryTrailRef.current.has(fish.id)) {
          legendaryTrailRef.current.delete(fish.id);
        }

        const visualSize = fish.size * getFishDepthScale(fish.z);
        const distToMouse = Math.hypot(fish.x - mouseRef.current.x, fish.y - mouseRef.current.y);
        const isMouseHovered = mouseRef.current.active && distToMouse < Math.max(38, visualSize * 1.5);
        const isFocus = fish.highlightUntil !== undefined && fish.highlightUntil > nowMs;
        highlightMap.set(fish.id, {
          isHovered: isMouseHovered || fish.hovered === true,
          isFocus,
        });
      }

      if (ghostActiveRef.current && !cleanModeRef.current) {
        if (!ghostRef.current) ghostRef.current = createGhostKoi(w, h);
        updateGhostKoi(ghostRef.current, dt, w, h);
      } else if (ghostRef.current) {
        ghostRef.current = null;
      }

      const renderFishWithEffects = (fish: FishParticle) => {
        const z = typeof fish.z === 'number' ? fish.z : 0.78;
        const depthScale = getFishDepthScale(z);
        const visualSize = fish.size * depthScale;

        if (fish.isLegendary) {
          ctx.save();
          ctx.globalAlpha = Math.max(0, Math.min(1, (fish.fadeOpacity ?? 1) * (0.66 + z * 0.34)));
          const trail = legendaryTrailRef.current.get(fish.id);
          if (trail) {
            for (let ti = 0; ti < trail.length; ti++) {
              const p = trail[ti];
              ctx.fillStyle = `rgba(255, 215, 0, ${(ti / trail.length) * 0.4})`;
              ctx.beginPath();
              ctx.arc(p.x, p.y, (2 + (ti / trail.length) * 3) * depthScale, 0, Math.PI * 2);
              ctx.fill();
            }
          }
          const glowR = Math.max(30, visualSize * 1.9) * (0.9 + Math.sin(timeSec * 3) * 0.1);
          const gg = ctx.createRadialGradient(fish.x, fish.y, 0, fish.x, fish.y, glowR);
          gg.addColorStop(0, 'rgba(255, 215, 0, 0.5)');
          gg.addColorStop(0.5, 'rgba(245, 197, 66, 0.22)');
          gg.addColorStop(1, 'rgba(245, 197, 66, 0)');
          ctx.fillStyle = gg;
          ctx.beginPath();
          ctx.arc(fish.x, fish.y, glowR, 0, Math.PI * 2);
          ctx.fill();

          for (let k = 0; k < 5; k++) {
            const ang = (k / 5) * Math.PI * 2 + timeSec * 0.8;
            const rad = visualSize * (1.1 + 0.25 * Math.sin(timeSec * 2 + k));
            const tw = 0.5 + 0.5 * Math.sin(timeSec * 5 + k * 1.7);
            ctx.fillStyle = `rgba(255, 243, 176, ${tw})`;
            ctx.beginPath();
            ctx.arc(
              fish.x + Math.cos(ang) * rad,
              fish.y + Math.sin(ang) * rad,
              (1.6 * tw + 0.6) * depthScale,
              0,
              Math.PI * 2
            );
            ctx.fill();
          }
          ctx.restore();
        }

        const hl = highlightMap.get(fish.id);
        const isHighlight = (fish.hovered === true) || (hl?.isFocus ?? false);
        if (isHighlight) {
          const glowR = Math.max(26, visualSize * 1.4);
          const g = ctx.createRadialGradient(fish.x, fish.y, 0, fish.x, fish.y, glowR);
          const strength = hl?.isFocus ? 0.55 : 0.32;
          g.addColorStop(0, `rgba(45, 212, 191, ${strength})`);
          g.addColorStop(1, 'rgba(45, 212, 191, 0)');
          ctx.save();
          ctx.fillStyle = g;
          ctx.beginPath();
          ctx.arc(fish.x, fish.y, glowR, 0, Math.PI * 2);
          ctx.fill();
          if (hl?.isFocus) {
            const pulse = glowR * (0.7 + Math.sin(timeSec * 6) * 0.12);
            ctx.strokeStyle = 'rgba(94, 234, 212, 0.9)';
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.arc(fish.x, fish.y, pulse, 0, Math.PI * 2);
            ctx.stroke();
          }
          ctx.restore();
        }

        drawFishV2(ctx, fish, theme, timeSec);
      };

      // -------------------------------------------------------------
      // 3. Background Fish Layer (z < 0.72), Depth Fog, Mid Hardscape & Flora
      // -------------------------------------------------------------
      for (const fish of fishRef.current) {
        if ((fish.z ?? 0.78) < 0.72) {
          renderFishWithEffects(fish);
        }
      }

      drawDepthFogV2(ctx, w, h, theme);
      hardscape?.drawMid(ctx, w, h);

      if (currentSettings.showFlora) {
        drawFloraV2(ctx, floraRef.current.mid, timeSec, flowMultiplier, false);
      }

      drawCO2DiffuserV2(ctx, w, h, currentSettings.co2Active, flowMultiplier, particlesRef.current);

      // -------------------------------------------------------------
      // 4. Kuaci (Sunflower Seeds) Sinking & Physics
      // -------------------------------------------------------------
      const hadFood = foodRef.current.length > 0;
      for (let i = foodRef.current.length - 1; i >= 0; i--) {
        const flake = foodRef.current[i];
        updateKuaciParticle(flake, dt, timeSec);
        drawKuaciParticle(ctx, flake);

        if (flake.eaten || flake.y > groundY - 4) {
          foodRef.current.splice(i, 1);
        }
      }
      if (hadFood && foodRef.current.length === 0) {
        setFoodCount(0);
      }

      // -------------------------------------------------------------
      // 5. Foreground Fish Layer (z >= 0.72) & Ghost Koi
      // -------------------------------------------------------------
      for (const fish of fishRef.current) {
        if ((fish.z ?? 0.78) >= 0.72) {
          renderFishWithEffects(fish);
        }
      }

      if (ghostActiveRef.current && !cleanModeRef.current && ghostRef.current) {
        drawGhostKoiV2(ctx, ghostRef.current);
      }

      // -------------------------------------------------------------
      // 6. Foreground Hardscape, Particles, God Rays / Caustics & Nametags
      // -------------------------------------------------------------
      hardscape?.drawFore(ctx, w, h);

      particlesRef.current.updateAndDraw(ctx, dt, timeSec, w, h, flowMultiplier, {
        floraOrigins: currentSettings.showFlora ? floraOriginsRef.current : undefined,
        onSurfacePop: () => aquascapeAudio.playBubblePop(),
      });

      drawGodRaysAndCausticsV2(ctx, w, h, timeSec, flowMultiplier, theme);

      for (const fish of fishRef.current) {
        const hl = highlightMap.get(fish.id);
        const isHovered = hl?.isHovered ?? false;
        const isHighlight = fish.hovered === true || (hl?.isFocus ?? false);
        if (
          currentSettings.showNametags ||
          isHovered ||
          isHighlight ||
          (fish.isLegendary && !cleanModeRef.current)
        ) {
          const streakInfo = fish.isCommunal ? getStreakFor(fish.name) : undefined;
          drawFishNametag(ctx, fish, isHovered || isHighlight, streakInfo);
        }
      }

      animationFrameId = requestAnimationFrame(render);
    };

    animationFrameId = requestAnimationFrame(render);

    const handleCanvasClick = (e: MouseEvent) => {
      const rect = canvas.getBoundingClientRect();
      const clickX = e.clientX - rect.left;
      const clickY = e.clientY - rect.top;
      dropFood(clickX, clickY);
    };

    const handleMouseMove = (e: MouseEvent) => {
      const rect = canvas.getBoundingClientRect();
      mouseRef.current = {
        x: e.clientX - rect.left,
        y: e.clientY - rect.top,
        isDown: mouseRef.current.isDown,
        active: true,
      };
    };

    const handleMouseLeave = () => {
      mouseRef.current.active = false;
    };

    canvas.addEventListener('click', handleCanvasClick);
    canvas.addEventListener('mousemove', handleMouseMove);
    canvas.addEventListener('mouseleave', handleMouseLeave);

    return () => {
      cancelAnimationFrame(animationFrameId);
      resizeObserver.disconnect();
      window.removeEventListener('resize', onWinResize);
      canvas.removeEventListener('click', handleCanvasClick);
      canvas.removeEventListener('mousemove', handleMouseMove);
      canvas.removeEventListener('mouseleave', handleMouseLeave);
    };
  }, [initAquascape, dropFood, isHeroOnly, onRegenerate]);

  return (
    <div
      ref={containerRef}
      className={`relative w-full h-full overflow-hidden select-none ${className}`}
    >
      <canvas
        ref={canvasRef}
        className="absolute inset-0 w-full h-full cursor-crosshair"
        title="Klik di mana saja di dalam aquascape untuk menabur kuaci & memicu riak air!"
      />

      {/* Floating subtle overlay status */}
      {isHeroOnly && (
        <div className="absolute bottom-3 left-4 z-20 pointer-events-none hidden sm:flex items-center gap-3 text-xs text-cyan-200/60 font-mono backdrop-blur-sm px-2.5 py-1 rounded-md bg-black/20 border border-cyan-500/15">
          <span className="inline-block w-2 h-2 rounded-full bg-teal-400 animate-ping" />
          <span>Biotope: Nature Aquascape</span>
          <span>•</span>
          <span>Ikan: {fishCount}</span>
          {foodCount > 0 && <span>• Kuaci: {foodCount}</span>}
        </div>
      )}
    </div>
  );
};
