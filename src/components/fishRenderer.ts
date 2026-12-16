import { FishParticle, FishSpeciesType } from '../types';
import { getFishName, FISH_CATALOG } from '../data/fishCatalog';
import { getHungerStatus } from './lifeCycleHelper';
import { isSupabaseModeActive } from '../services/supabaseFishService';

/**
 * Creates an ecosystem school of fish with unique names from the catalog.
 */
/**
 * Helper to construct an individual fish particle with authentic biotope parameters.
 */
export function createSingleFish(
  species: FishSpeciesType,
  id: number,
  width: number,
  height: number,
  usedNames: Set<string>,
  customName?: string,
  isCommunal?: boolean
): FishParticle {
  const fish = buildRawFish(species, id, width, height, usedNames);
  if (fish.z === undefined) {
    fish.z = species === 'cherryShrimp' ? 0.88 : 0.48 + Math.random() * 0.52;
  }
  if (customName) {
    fish.name = customName;
  }
  if (isCommunal) {
    fish.isCommunal = true;
  }
  return fish;
}

function buildRawFish(
  species: FishSpeciesType,
  id: number,
  width: number,
  height: number,
  usedNames: Set<string>
): FishParticle {
  if (species === 'mascot') {
    const size = 48;
    return {
      id,
      name: getFishName('mascot', usedNames),
      x: width * 0.35 + Math.random() * (width * 0.3),
      y: height * 0.35 + Math.random() * (height * 0.3),
      vx: 1.05,
      vy: 0.08,
      size,
      baseSize: size,
      type: 'mascot',
      color: '#0e385e',
      secondaryColor: '#48b3bf',
      angle: 0,
      tailPhase: Math.random() * Math.PI * 2,
      tailSpeed: 0.16,
      hunger: 20,
      eatenCount: 0,
      stage: 'adult',
      growthPoints: 6,
      ageSec: 20,
      fadeOpacity: 1.0,
    };
  } else if (species === 'angelfish') {
    const size = 38 + Math.random() * 4;
    return {
      id,
      name: getFishName('angelfish', usedNames),
      x: width * 0.2 + Math.random() * (width * 0.6),
      y: height * 0.2 + Math.random() * (height * 0.4),
      vx: (Math.random() > 0.5 ? 1 : -1) * (0.42 + Math.random() * 0.18),
      vy: (Math.random() - 0.5) * 0.18,
      size,
      baseSize: size,
      type: 'angelfish',
      color: '#e2e8f0',
      secondaryColor: '#334155',
      accentColor: '#facc15',
      angle: 0,
      tailPhase: Math.random() * Math.PI * 2,
      tailSpeed: 0.11,
      hunger: 15 + Math.floor(Math.random() * 15),
      eatenCount: 0,
      stage: 'adult',
      growthPoints: 5,
      ageSec: 30,
      fadeOpacity: 1.0,
    };
  } else if (species === 'cherryShrimp') {
    const size = 13 + Math.random() * 2;
    return {
      id,
      name: getFishName('cherryShrimp', usedNames),
      x: width * 0.15 + Math.random() * (width * 0.7),
      y: height - 32 - Math.random() * 10,
      vx: (Math.random() > 0.5 ? 1 : -1) * 0.35,
      vy: 0,
      size,
      baseSize: size,
      type: 'cherryShrimp',
      color: '#ef4444',
      secondaryColor: '#fca5a5',
      angle: 0,
      tailPhase: 0,
      tailSpeed: 0.1,
      hunger: 10 + Math.floor(Math.random() * 15),
      eatenCount: 0,
      stage: 'adult',
      growthPoints: 5,
      ageSec: 25,
      fadeOpacity: 1.0,
    };
  } else if (species === 'rasbora') {
    const size = 21 + Math.random() * 3;
    return {
      id,
      name: getFishName('rasbora', usedNames),
      x: width * 0.2 + Math.random() * (width * 0.6),
      y: height * 0.2 + Math.random() * (height * 0.5),
      vx: (Math.random() > 0.5 ? 1 : -1) * (0.75 + Math.random() * 0.4),
      vy: (Math.random() - 0.5) * 0.3,
      size,
      baseSize: size,
      type: 'rasbora',
      color: '#f97316',
      secondaryColor: '#0f172a',
      accentColor: '#dc2626',
      angle: 0,
      tailPhase: Math.random() * Math.PI * 2,
      tailSpeed: 0.2 + Math.random() * 0.08,
      hunger: 15 + Math.floor(Math.random() * 15),
      eatenCount: 0,
      stage: 'adult',
      growthPoints: 5,
      ageSec: 25,
      fadeOpacity: 1.0,
    };
  } else if (species === 'guppy') {
    const guppyTails = ['#06b6d4', '#ec4899', '#8b5cf6', '#f59e0b'];
    const pickedTail = guppyTails[Math.floor(Math.random() * guppyTails.length)];
    const size = 25 + Math.random() * 3;
    return {
      id,
      name: getFishName('guppy', usedNames),
      x: width * 0.15 + Math.random() * (width * 0.7),
      y: height * 0.15 + Math.random() * (height * 0.45),
      vx: (Math.random() > 0.5 ? 1 : -1) * (0.65 + Math.random() * 0.3),
      vy: (Math.random() - 0.5) * 0.25,
      size,
      baseSize: size,
      type: 'guppy',
      color: '#cbd5e1',
      secondaryColor: pickedTail,
      angle: 0,
      tailPhase: Math.random() * Math.PI * 2,
      tailSpeed: 0.24,
      hunger: 15 + Math.floor(Math.random() * 15),
      eatenCount: 0,
      stage: 'adult',
      growthPoints: 5,
      ageSec: 25,
      fadeOpacity: 1.0,
    };
  } else if (species === 'neonTetra') {
    const size = 18 + Math.random() * 2;
    return {
      id,
      name: getFishName('neonTetra', usedNames),
      x: width * 0.2 + Math.random() * (width * 0.6),
      y: height * 0.25 + Math.random() * (height * 0.5),
      vx: (Math.random() > 0.5 ? 1 : -1) * (0.8 + Math.random() * 0.4),
      vy: (Math.random() - 0.5) * 0.3,
      size,
      baseSize: size,
      type: 'neonTetra',
      color: '#00f7ff',
      secondaryColor: '#ff2b4f',
      angle: 0,
      tailPhase: Math.random() * Math.PI * 2,
      tailSpeed: 0.22 + Math.random() * 0.1,
      hunger: 15 + Math.floor(Math.random() * 15),
      eatenCount: 0,
      stage: 'adult',
      growthPoints: 5,
      ageSec: 25,
      fadeOpacity: 1.0,
    };
  } else if (species === 'shark') {
    const size = 56 + Math.random() * 5;
    return {
      id,
      name: getFishName('shark', usedNames),
      x: width * 0.2 + Math.random() * (width * 0.6),
      y: height * 0.25 + Math.random() * (height * 0.35),
      vx: (Math.random() > 0.5 ? 1 : -1) * (0.8 + Math.random() * 0.25),
      vy: (Math.random() - 0.5) * 0.18,
      size,
      baseSize: size,
      type: 'shark',
      color: '#475569',
      secondaryColor: '#94a3b8',
      angle: 0,
      tailPhase: Math.random() * Math.PI * 2,
      tailSpeed: 0.14,
      hunger: 15 + Math.floor(Math.random() * 15),
      eatenCount: 0,
      stage: 'adult',
      growthPoints: 5,
      ageSec: 30,
      fadeOpacity: 1.0,
    };
  } else if (species === 'whale') {
    const size = 88 + Math.random() * 8;
    return {
      id,
      name: getFishName('whale', usedNames),
      x: width * 0.15 + Math.random() * (width * 0.7),
      y: height * 0.4 + Math.random() * (height * 0.3),
      vx: (Math.random() > 0.5 ? 1 : -1) * (0.35 + Math.random() * 0.15),
      vy: (Math.random() - 0.5) * 0.1,
      size,
      baseSize: size,
      type: 'whale',
      color: '#1e293b',
      secondaryColor: '#38bdf8',
      angle: 0,
      tailPhase: Math.random() * Math.PI * 2,
      tailSpeed: 0.06,
      hunger: 15 + Math.floor(Math.random() * 15),
      eatenCount: 0,
      stage: 'adult',
      growthPoints: 5,
      ageSec: 35,
      fadeOpacity: 1.0,
    };
  } else if (species === 'dolphin') {
    const size = 46 + Math.random() * 4;
    return {
      id,
      name: getFishName('dolphin', usedNames),
      x: width * 0.2 + Math.random() * (width * 0.6),
      y: height * 0.2 + Math.random() * (height * 0.35),
      vx: (Math.random() > 0.5 ? 1 : -1) * (1.0 + Math.random() * 0.3),
      vy: (Math.random() - 0.5) * 0.25,
      size,
      baseSize: size,
      type: 'dolphin',
      color: '#0284c7',
      secondaryColor: '#e0f2fe',
      angle: 0,
      tailPhase: Math.random() * Math.PI * 2,
      tailSpeed: 0.2,
      hunger: 15 + Math.floor(Math.random() * 15),
      eatenCount: 0,
      stage: 'adult',
      growthPoints: 5,
      ageSec: 28,
      fadeOpacity: 1.0,
    };
  } else if (species === 'mantaRay') {
    const size = 50 + Math.random() * 4;
    return {
      id,
      name: getFishName('mantaRay', usedNames),
      x: width * 0.2 + Math.random() * (width * 0.6),
      y: height * 0.35 + Math.random() * (height * 0.3),
      vx: (Math.random() > 0.5 ? 1 : -1) * (0.55 + Math.random() * 0.2),
      vy: (Math.random() - 0.5) * 0.15,
      size,
      baseSize: size,
      type: 'mantaRay',
      color: '#0f172a',
      secondaryColor: '#38bdf8',
      angle: 0,
      tailPhase: Math.random() * Math.PI * 2,
      tailSpeed: 0.10,
      hunger: 15 + Math.floor(Math.random() * 15),
      eatenCount: 0,
      stage: 'adult',
      growthPoints: 5,
      ageSec: 30,
      fadeOpacity: 1.0,
    };
  } else if (species === 'pufferfish') {
    const size = 27 + Math.random() * 3;
    return {
      id,
      name: getFishName('pufferfish', usedNames),
      x: width * 0.2 + Math.random() * (width * 0.6),
      y: height * 0.3 + Math.random() * (height * 0.35),
      vx: (Math.random() > 0.5 ? 1 : -1) * (0.48 + Math.random() * 0.18),
      vy: (Math.random() - 0.5) * 0.18,
      size,
      baseSize: size,
      type: 'pufferfish',
      color: '#eab308',
      secondaryColor: '#fef08a',
      angle: 0,
      tailPhase: Math.random() * Math.PI * 2,
      tailSpeed: 0.28,
      hunger: 15 + Math.floor(Math.random() * 15),
      eatenCount: 0,
      stage: 'adult',
      growthPoints: 5,
      ageSec: 25,
      fadeOpacity: 1.0,
    };
  } else if (species === 'orca') {
    const size = 78 + Math.random() * 6;
    return {
      id,
      name: getFishName('orca', usedNames),
      x: width * 0.15 + Math.random() * (width * 0.7),
      y: height * 0.35 + Math.random() * (height * 0.35),
      vx: (Math.random() > 0.5 ? 1 : -1) * (0.8 + Math.random() * 0.25),
      vy: (Math.random() - 0.5) * 0.18,
      size,
      baseSize: size,
      type: 'orca',
      color: '#0f172a',
      secondaryColor: '#ffffff',
      accentColor: '#94a3b8',
      angle: 0,
      tailPhase: Math.random() * Math.PI * 2,
      tailSpeed: 0.12,
      hunger: 15 + Math.floor(Math.random() * 15),
      eatenCount: 0,
      stage: 'adult',
      growthPoints: 5,
      ageSec: 32,
      fadeOpacity: 1.0,
    };
  } else if (species === 'turtle') {
    const size = 44 + Math.random() * 4;
    return {
      id,
      name: getFishName('turtle', usedNames),
      x: width * 0.15 + Math.random() * (width * 0.7),
      y: height * 0.4 + Math.random() * (height * 0.35),
      vx: (Math.random() > 0.5 ? 1 : -1) * (0.42 + Math.random() * 0.16),
      vy: (Math.random() - 0.5) * 0.12,
      size,
      baseSize: size,
      type: 'turtle',
      color: '#15803d',
      secondaryColor: '#ca8a04',
      accentColor: '#fef08a',
      angle: 0,
      tailPhase: Math.random() * Math.PI * 2,
      tailSpeed: 0.08,
      hunger: 15 + Math.floor(Math.random() * 15),
      eatenCount: 0,
      stage: 'adult',
      growthPoints: 5,
      ageSec: 30,
      fadeOpacity: 1.0,
    };
  } else if (species === 'marlin') {
    const size = 40 + Math.random() * 6;
    return {
      id,
      name: getFishName('marlin', usedNames),
      x: width * 0.2 + Math.random() * (width * 0.6),
      y: height * 0.25 + Math.random() * (height * 0.4),
      vx: (Math.random() > 0.5 ? 1 : -1) * (1.6 + Math.random() * 0.6),
      vy: (Math.random() - 0.5) * 0.2,
      size,
      baseSize: size,
      type: 'marlin',
      color: '#2f6591',
      secondaryColor: '#bfe0f2',
      accentColor: '#20496e',
      angle: 0,
      tailPhase: Math.random() * Math.PI * 2,
      tailSpeed: 0.2,
      hunger: 20,
      eatenCount: 0,
      stage: 'adult',
      growthPoints: 5,
      ageSec: 30,
      fadeOpacity: 1.0,
    };
  } else if (species === 'anglerfish') {
    const size = 34 + Math.random() * 6;
    return {
      id,
      name: getFishName('anglerfish', usedNames),
      x: width * 0.2 + Math.random() * (width * 0.6),
      y: height * 0.35 + Math.random() * (height * 0.45),
      vx: (Math.random() > 0.5 ? 1 : -1) * (0.5 + Math.random() * 0.25),
      vy: (Math.random() - 0.5) * 0.15,
      size,
      baseSize: size,
      type: 'anglerfish',
      color: '#241f2e',
      secondaryColor: '#332b40',
      accentColor: '#96e6ff',
      angle: 0,
      tailPhase: Math.random() * Math.PI * 2,
      tailSpeed: 0.12,
      hunger: 20,
      eatenCount: 0,
      stage: 'adult',
      growthPoints: 5,
      ageSec: 30,
      fadeOpacity: 1.0,
    };
  } else if (species === 'lanternfish') {
    const size = 18 + Math.random() * 4;
    return {
      id,
      name: getFishName('lanternfish', usedNames),
      x: width * 0.2 + Math.random() * (width * 0.6),
      y: height * 0.3 + Math.random() * (height * 0.5),
      vx: (Math.random() > 0.5 ? 1 : -1) * (0.7 + Math.random() * 0.4),
      vy: (Math.random() - 0.5) * 0.25,
      size,
      baseSize: size,
      type: 'lanternfish',
      color: '#2b3a44',
      secondaryColor: '#3d5560',
      accentColor: '#aef4d0',
      angle: 0,
      tailPhase: Math.random() * Math.PI * 2,
      tailSpeed: 0.2,
      hunger: 15,
      eatenCount: 0,
      stage: 'adult',
      growthPoints: 5,
      ageSec: 25,
      fadeOpacity: 1.0,
    };
  } else if (species === 'viperfish') {
    const size = 30 + Math.random() * 6;
    return {
      id,
      name: getFishName('viperfish', usedNames),
      x: width * 0.2 + Math.random() * (width * 0.6),
      y: height * 0.35 + Math.random() * (height * 0.45),
      vx: (Math.random() > 0.5 ? 1 : -1) * (0.8 + Math.random() * 0.4),
      vy: (Math.random() - 0.5) * 0.2,
      size,
      baseSize: size,
      type: 'viperfish',
      color: '#1d2933',
      secondaryColor: '#31424f',
      accentColor: '#9fe8ff',
      angle: 0,
      tailPhase: Math.random() * Math.PI * 2,
      tailSpeed: 0.16,
      hunger: 20,
      eatenCount: 0,
      stage: 'adult',
      growthPoints: 5,
      ageSec: 30,
      fadeOpacity: 1.0,
    };
  } else if (species === 'moray') {
    const size = 34 + Math.random() * 6;
    return {
      id,
      name: getFishName('moray', usedNames),
      x: width * 0.2 + Math.random() * (width * 0.6),
      y: height * 0.4 + Math.random() * (height * 0.4),
      vx: (Math.random() > 0.5 ? 1 : -1) * (0.6 + Math.random() * 0.25),
      vy: (Math.random() - 0.5) * 0.15,
      size,
      baseSize: size,
      type: 'moray',
      color: '#3a6b52',
      secondaryColor: '#bfe6c8',
      accentColor: '#2f5a4a',
      angle: 0,
      tailPhase: Math.random() * Math.PI * 2,
      tailSpeed: 0.14,
      hunger: 20,
      eatenCount: 0,
      stage: 'adult',
      growthPoints: 5,
      ageSec: 30,
      fadeOpacity: 1.0,
    };
  } else if (species === 'electricEel') {
    const size = 36 + Math.random() * 6;
    return {
      id,
      name: getFishName('electricEel', usedNames),
      x: width * 0.2 + Math.random() * (width * 0.6),
      y: height * 0.4 + Math.random() * (height * 0.4),
      vx: (Math.random() > 0.5 ? 1 : -1) * (0.6 + Math.random() * 0.25),
      vy: (Math.random() - 0.5) * 0.15,
      size,
      baseSize: size,
      type: 'electricEel',
      color: '#3a4a52',
      secondaryColor: '#e8c65a',
      accentColor: '#96e6ff',
      angle: 0,
      tailPhase: Math.random() * Math.PI * 2,
      tailSpeed: 0.14,
      hunger: 20,
      eatenCount: 0,
      stage: 'adult',
      growthPoints: 5,
      ageSec: 30,
      fadeOpacity: 1.0,
    };
  } else {
    const size = 22;
    return {
      id,
      name: getFishName(species, usedNames),
      x: width * 0.3 + Math.random() * (width * 0.4),
      y: height * 0.3 + Math.random() * (height * 0.4),
      vx: (Math.random() > 0.5 ? 1 : -1) * 0.7,
      vy: 0,
      size,
      baseSize: size,
      type: species,
      color: '#38bdf8',
      angle: 0,
      tailPhase: 0,
      tailSpeed: 0.2,
      hunger: 20,
      eatenCount: 0,
      stage: 'adult',
      growthPoints: 5,
      ageSec: 25,
      fadeOpacity: 1.0,
    };
  }
}

/**
 * Creates an ecosystem school of fish with unique names from the catalog.
 */
export function createFishSchool(
  width: number,
  height: number,
  totalCount: number = 13,
  activeSpecies: FishSpeciesType[] = [
    'mascot',
    'angelfish',
    'cherryShrimp',
    'rasbora',
    'guppy',
    'neonTetra',
    'shark',
    'whale',
    'dolphin',
    'mantaRay',
    'pufferfish',
    'orca',
    'turtle',
    'marlin',
    'anglerfish',
    'lanternfish',
    'viperfish',
    'moray',
    'electricEel',
  ],
  supabaseMode: boolean = false
): FishParticle[] {
  const fish: FishParticle[] = [];
  const usedNames = new Set<string>();

  // In Supabase mode the tank population comes entirely from communal fish.
  // The only ecosystem fish we keep is a single Aquascape mascot for identity,
  // so we do not dilute the canvas with local fish-names.json defaults.
  if (supabaseMode) {
    fish.push(createSingleFish('mascot', 1, width, height, usedNames));
    return fish;
  }

  const speciesList =
    activeSpecies.length > 0
      ? activeSpecies
      : ([
          'mascot',
          'angelfish',
          'cherryShrimp',
          'rasbora',
          'guppy',
          'neonTetra',
          'shark',
          'whale',
          'dolphin',
          'mantaRay',
          'pufferfish',
          'orca',
          'turtle',
          'marlin',
          'anglerfish',
          'lanternfish',
          'viperfish',
          'moray',
          'electricEel',
        ] as FishSpeciesType[]);

  let idCounter = 1;
  const targetCount = Math.max(1, totalCount);

  // Phase 1: If mascot is active, always spawn 1 mascot first
  if (speciesList.includes('mascot') && fish.length < targetCount) {
    fish.push(createSingleFish('mascot', idCounter++, width, height, usedNames));
  }

  // Phase 2: Add other active species up to targetCount
  const otherSpecies = speciesList.filter((s) => s !== 'mascot');
  for (const sp of otherSpecies) {
    if (fish.length >= targetCount) break;
    fish.push(createSingleFish(sp, idCounter++, width, height, usedNames));
  }

  // Phase 3: If targetCount > speciesList.length, round-robin fill remaining slots
  let loopIndex = 0;
  while (fish.length < targetCount) {
    const nextSpecies = speciesList[loopIndex % speciesList.length];
    fish.push(createSingleFish(nextSpecies, idCounter++, width, height, usedNames));
    loopIndex++;
  }

  return fish;
}

/**
 * Synchronizes existing fish school with target density and active species.
 * CRITICAL: Preserves existing fish, custom names, baby stages, and hunger/growth states (Fixes Bug 2).
 */
export function syncFishSchool(
  existingFish: FishParticle[],
  totalCount: number = 13,
  activeSpecies: FishSpeciesType[] = [
    'mascot',
    'angelfish',
    'cherryShrimp',
    'rasbora',
    'guppy',
    'neonTetra',
    'shark',
    'whale',
    'dolphin',
    'mantaRay',
    'pufferfish',
    'orca',
    'turtle',
  ],
  width: number = 800,
  height: number = 500,
  supabaseMode: boolean = false
): FishParticle[] {
  if (!existingFish || existingFish.length === 0) {
    return createFishSchool(width, height, totalCount, activeSpecies, supabaseMode);
  }

  // Supabase mode: the tank is driven entirely by communal fish. Keep every
  // communal fish untouched, and reduce the ecosystem school to a single mascot
  // regardless of density / activeSpecies filters (which now only conceptually
  // apply to the local school that we intentionally suppress here).
  if (supabaseMode) {
    const communalOnly = existingFish.filter((f) => f.isCommunal);
    const existingMascot = existingFish.find((f) => !f.isCommunal && f.type === 'mascot');
    const usedNames = new Set<string>(existingFish.map((f) => f.name));
    const maxId = existingFish.reduce((max, f) => Math.max(max, f.id), 0);
    const mascot =
      existingMascot || createSingleFish('mascot', maxId + 1, width, height, usedNames);
    return [mascot, ...communalOnly];
  }

  const speciesList =
    activeSpecies.length > 0
      ? activeSpecies
      : ([
          'mascot',
          'angelfish',
          'cherryShrimp',
          'rasbora',
          'guppy',
          'neonTetra',
          'shark',
          'whale',
          'dolphin',
          'mantaRay',
          'pufferfish',
          'orca',
          'turtle',
        ] as FishSpeciesType[]);

  const targetCount = Math.max(1, totalCount);

  // 1. Separate communal fish from regular school fish
  const communalFish = existingFish.filter((f) => f.isCommunal);
  let regularFish = existingFish.filter(
    (f) => !f.isCommunal && (f.type === 'mascot' || speciesList.includes(f.type))
  );

  const usedNames = new Set<string>([
    ...communalFish.map((f) => f.name),
    ...regularFish.map((f) => f.name),
  ]);
  let maxId = existingFish.reduce((max, f) => Math.max(max, f.id), 0);

  // 2. targetCount applies to regular school fish (communal fish are ALWAYS preserved on top!)
  const mascotFish = regularFish.filter((f) => f.type === 'mascot');
  const otherRegular = regularFish.filter((f) => f.type !== 'mascot');
  const allowedOtherRegular = Math.max(0, targetCount - mascotFish.length);

  if (otherRegular.length > allowedOtherRegular) {
    // Keep younger/baby fish first
    otherRegular.sort((a, b) => {
      const stageWeight = (s: string) => (s === 'baby' ? 0 : s === 'juvenile' ? 1 : 2);
      return stageWeight(a.stage) - stageWeight(b.stage);
    });

    regularFish = [...mascotFish, ...otherRegular.slice(0, allowedOtherRegular)];
  }

  // 3. Ensure all active species from regular school are represented if capacity allows
  const presentSpecies = new Set<FishSpeciesType>(regularFish.map((f) => f.type));
  for (const sp of speciesList) {
    if (regularFish.length >= targetCount) break;
    if (!presentSpecies.has(sp)) {
      maxId++;
      regularFish.push(createSingleFish(sp, maxId, width, height, usedNames));
      presentSpecies.add(sp);
    }
  }

  // 4. Fill remaining slots for regular school up to targetCount
  let loopIndex = 0;
  while (regularFish.length < targetCount) {
    const nextSpecies = speciesList[loopIndex % speciesList.length];
    maxId++;
    regularFish.push(createSingleFish(nextSpecies, maxId, width, height, usedNames));
    loopIndex++;
  }

  // Combine ALL regular fish from .json + ALL communal fish from Supabase!
  return [...regularFish, ...communalFish];
}

/**
 * Adjusts and clamps fish positions to keep them inside the visible viewport during window resize
 * without re-creating or destroying existing fish (Fixes Bug 5).
 */
export function adjustFishPositionsForResize(
  fishList: FishParticle[],
  newWidth: number,
  newHeight: number
): void {
  for (const fish of fishList) {
    const marginX = Math.max(30, fish.size * 0.75);
    const marginY = Math.max(35, fish.size * 0.45);
    fish.x = Math.max(marginX, Math.min(newWidth - marginX, fish.x));
    fish.y = Math.max(marginY, Math.min(newHeight - marginY, fish.y));
  }
}

function linearGrad(
  ctx: CanvasRenderingContext2D,
  x0: number,
  y0: number,
  x1: number,
  y1: number,
  stops: Array<[number, string]>,
  fallback: string
): CanvasGradient | string {
  if (typeof ctx.createLinearGradient !== 'function') return fallback;
  const g = ctx.createLinearGradient(x0, y0, x1, y1);
  for (const [offset, color] of stops) g.addColorStop(offset, color);
  return g;
}

function radialGrad(
  ctx: CanvasRenderingContext2D,
  x0: number,
  y0: number,
  r0: number,
  x1: number,
  y1: number,
  r1: number,
  stops: Array<[number, string]>,
  fallback: string
): CanvasGradient | string {
  if (typeof ctx.createRadialGradient !== 'function') return fallback;
  const g = ctx.createRadialGradient(x0, y0, r0, x1, y1, r1);
  for (const [offset, color] of stops) g.addColorStop(offset, color);
  return g;
}

function hexToRgbaSafe(hex: string, alpha: number): string {
  const clean = hex.replace('#', '');
  if (clean.length !== 6) return `rgba(236, 72, 153, ${alpha})`;
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  if ([r, g, b].some(Number.isNaN)) return `rgba(236, 72, 153, ${alpha})`;
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

/**
 * Renders Angelfish (Manfish) - majestic centerpiece with tall vertical fins
 */
export function drawAngelfish(
  ctx: CanvasRenderingContext2D,
  fish: FishParticle,
  tailWag: number,
  rimColor: string = 'rgba(155, 245, 240, 0.5)'
): void {
  ctx.save();
  const scale = fish.size / 68;
  ctx.scale(scale, scale);
  const finSway = tailWag * 8;

  // 1. Long Ventral thread fins
  ctx.strokeStyle = 'rgba(248, 250, 252, 0.78)';
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(4, 8);
  ctx.quadraticCurveTo(2, 28, -8 + finSway * 0.6, 42);
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(8, 8);
  ctx.quadraticCurveTo(6, 26, -4 + finSway * 0.5, 40);
  ctx.stroke();

  // 2. Majestic Dorsal Fin (tall, swept back, translucent gradient)
  ctx.fillStyle = linearGrad(
    ctx,
    0,
    -12,
    -16,
    -46,
    [
      [0, 'rgba(226, 232, 240, 0.85)'],
      [0.65, 'rgba(186, 212, 226, 0.45)'],
      [1, 'rgba(186, 212, 226, 0.14)'],
    ],
    'rgba(226, 232, 240, 0.85)'
  );
  ctx.beginPath();
  ctx.moveTo(5, -12);
  ctx.quadraticCurveTo(2, -38, -16 + finSway * 0.5, -46);
  ctx.lineTo(-14, -14);
  ctx.closePath();
  ctx.fill();

  // Dorsal fin dark spine accent
  ctx.strokeStyle = 'rgba(51, 65, 85, 0.85)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(5, -12);
  ctx.quadraticCurveTo(2, -38, -16 + finSway * 0.5, -46);
  ctx.stroke();

  // 3. Long Anal Fin (swept back downwards, translucent gradient)
  ctx.fillStyle = linearGrad(
    ctx,
    0,
    10,
    -18,
    42,
    [
      [0, 'rgba(226, 232, 240, 0.85)'],
      [0.65, 'rgba(186, 212, 226, 0.45)'],
      [1, 'rgba(186, 212, 226, 0.14)'],
    ],
    'rgba(226, 232, 240, 0.85)'
  );
  ctx.beginPath();
  ctx.moveTo(2, 10);
  ctx.quadraticCurveTo(-2, 34, -18 + finSway * 0.5, 42);
  ctx.lineTo(-15, 10);
  ctx.closePath();
  ctx.fill();

  // Subtle translucent fin rays
  ctx.strokeStyle = 'rgba(241, 245, 249, 0.25)';
  ctx.lineWidth = 0.7;
  for (let i = 0; i < 3; i++) {
    ctx.beginPath();
    ctx.moveTo(1 - i * 4, -11);
    ctx.quadraticCurveTo(-2 - i * 3, -28, -14 + finSway * 0.35 + i * 2, -38 + i * 7);
    ctx.moveTo(-1 - i * 4, 10);
    ctx.quadraticCurveTo(-4 - i * 3, 25, -15 + finSway * 0.35 + i * 2, 35 - i * 6);
    ctx.stroke();
  }

  // 4. Diamond Body (flat disc with 3D pearlescent gradient)
  ctx.fillStyle = linearGrad(
    ctx,
    0,
    -14,
    0,
    14,
    [
      [0, '#cbd5e1'],
      [0.32, '#f8fafc'],
      [0.75, '#dbe4ee'],
      [1, '#94a3b8'],
    ],
    '#f1f5f9'
  );
  ctx.beginPath();
  ctx.moveTo(22, 0); // nose
  ctx.lineTo(6, -14);
  ctx.lineTo(-14, -6);
  ctx.lineTo(-20, 0);
  ctx.lineTo(-14, 6);
  ctx.lineTo(6, 14);
  ctx.closePath();
  ctx.fill();

  // Subtle pearlescent silver & yellow sheen
  ctx.fillStyle = 'rgba(250, 204, 21, 0.22)';
  ctx.beginPath();
  ctx.ellipse(4, -3, 10, 6, 0, 0, Math.PI * 2);
  ctx.fill();

  // Vertical dark stripes
  ctx.strokeStyle = 'rgba(15, 23, 42, 0.85)';
  ctx.lineWidth = 2.5;

  // Stripe 1: Through eye
  ctx.beginPath();
  ctx.moveTo(14, -10);
  ctx.lineTo(12, 10);
  ctx.stroke();

  // Stripe 2: Mid body
  ctx.beginPath();
  ctx.moveTo(2, -14);
  ctx.lineTo(0, 14);
  ctx.stroke();

  // Stripe 3: Rear body
  ctx.beginPath();
  ctx.moveTo(-10, -9);
  ctx.lineTo(-12, 9);
  ctx.stroke();

  // Rim highlight along upper diamond shoulder
  ctx.strokeStyle = rimColor;
  ctx.lineWidth = 1.0;
  ctx.beginPath();
  ctx.moveTo(20, -1);
  ctx.lineTo(6, -13);
  ctx.lineTo(-14, -6);
  ctx.stroke();

  // Eye (bright red/orange ring with specular highlight)
  ctx.fillStyle = '#ef4444';
  ctx.beginPath();
  ctx.arc(13, -2, 2.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#0f172a';
  ctx.beginPath();
  ctx.arc(13, -2, 1.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(13.5, -2.6, 0.55, 0, Math.PI * 2);
  ctx.fill();

  // 5. Caudal Tail with S-curve flex & translucent gradient
  ctx.save();
  ctx.translate(-20, 0);
  ctx.rotate(tailWag);
  ctx.fillStyle = linearGrad(
    ctx,
    0,
    0,
    -16,
    0,
    [
      [0, 'rgba(226, 232, 240, 0.78)'],
      [1, 'rgba(203, 213, 225, 0.25)'],
    ],
    'rgba(226, 232, 240, 0.8)'
  );
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.quadraticCurveTo(-8, -7 + finSway * 0.25, -16, -12 + finSway * 0.45);
  ctx.lineTo(-12, finSway * 0.2);
  ctx.quadraticCurveTo(-14, 7 + finSway * 0.35, -16, 12 + finSway * 0.45);
  ctx.quadraticCurveTo(-8, 6, 0, 0);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  ctx.restore();
}

/**
 * Renders Harlequin Rasbora - copper body with signature black triangular wedge patch
 */
export function drawRasbora(
  ctx: CanvasRenderingContext2D,
  fish: FishParticle,
  tailWag: number,
  rimColor: string = 'rgba(155, 245, 240, 0.5)'
): void {
  ctx.save();
  const len = Math.max(1, Math.abs(fish.size));
  const hgt = Math.max(1, Math.abs(fish.size) * 0.42);
  const sFlex = tailWag * hgt * 0.55;

  // 1. Dorsal Fin (translucent red-orange gradient)
  ctx.fillStyle = linearGrad(
    ctx,
    0,
    -hgt * 0.7,
    -len * 0.16,
    -hgt * 1.7,
    [
      [0, 'rgba(239, 68, 68, 0.85)'],
      [1, 'rgba(251, 146, 60, 0.32)'],
    ],
    'rgba(239, 68, 68, 0.85)'
  );
  ctx.beginPath();
  ctx.moveTo(len * 0.05, -hgt * 0.8);
  ctx.lineTo(-len * 0.15 + sFlex * 0.4, -hgt * 1.7);
  ctx.lineTo(-len * 0.22, -hgt * 0.6);
  ctx.closePath();
  ctx.fill();

  // 2. Shimmering Copper-Orange Body (3D dorsal-ventral gradient)
  ctx.fillStyle = linearGrad(
    ctx,
    0,
    -hgt,
    0,
    hgt,
    [
      [0, '#c2410c'],
      [0.45, '#fb923c'],
      [0.82, '#fed7aa'],
      [1, '#fff7ed'],
    ],
    '#fb923c'
  );
  ctx.beginPath();
  ctx.ellipse(0, 0, Math.max(0.1, len * 0.5), Math.max(0.1, hgt), 0, 0, Math.PI * 2);
  ctx.fill();

  // Golden belly highlight
  ctx.fillStyle = 'rgba(254, 240, 138, 0.75)';
  ctx.beginPath();
  ctx.ellipse(len * 0.1, hgt * 0.3, Math.max(0.1, len * 0.25), Math.max(0.1, hgt * 0.4), 0, 0, Math.PI * 2);
  ctx.fill();

  // 3. Signature Black Triangular Wedge Patch (Harlequin mark)
  ctx.fillStyle = linearGrad(
    ctx,
    -len * 0.05,
    0,
    -len * 0.45,
    0,
    [
      [0, '#0f172a'],
      [1, '#1e293b'],
    ],
    '#0f172a'
  );
  ctx.beginPath();
  ctx.moveTo(-len * 0.05, -hgt * 0.2);
  ctx.lineTo(-len * 0.45, -hgt * 0.1);
  ctx.lineTo(-len * 0.45, hgt * 0.1);
  ctx.lineTo(-len * 0.12, hgt * 0.8);
  ctx.closePath();
  ctx.fill();

  // Subtle blue/purple iridescence around black wedge
  ctx.strokeStyle = 'rgba(99, 102, 241, 0.6)';
  ctx.lineWidth = 1;
  ctx.stroke();

  // Dorsal rim highlight
  ctx.strokeStyle = rimColor;
  ctx.lineWidth = 0.9;
  ctx.beginPath();
  ctx.moveTo(len * 0.38, -hgt * 0.45);
  ctx.quadraticCurveTo(0, -hgt * 0.95, -len * 0.36, -hgt * 0.4);
  ctx.stroke();

  // Eye with specular catchlight
  ctx.fillStyle = '#f97316';
  ctx.beginPath();
  ctx.arc(len * 0.32, -hgt * 0.15, 2.8, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#020617';
  ctx.beginPath();
  ctx.arc(len * 0.32, -hgt * 0.15, 1.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(len * 0.3, -hgt * 0.22, 0.6, 0, Math.PI * 2);
  ctx.fill();

  // 4. Caudal Tail with S-curve flex & translucent gradient
  ctx.save();
  ctx.translate(-len * 0.48, 0);
  ctx.rotate(tailWag);
  ctx.fillStyle = linearGrad(
    ctx,
    0,
    0,
    -len * 0.38,
    0,
    [
      [0, 'rgba(249, 115, 22, 0.82)'],
      [1, 'rgba(253, 186, 116, 0.3)'],
    ],
    'rgba(249, 115, 22, 0.85)'
  );
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.quadraticCurveTo(-len * 0.2, -hgt * 0.45 + sFlex * 0.4, -len * 0.38, -hgt * 0.85 + sFlex * 0.8);
  ctx.lineTo(-len * 0.26, sFlex * 0.3);
  ctx.quadraticCurveTo(-len * 0.2, hgt * 0.45 + sFlex * 0.4, -len * 0.38, hgt * 0.85 + sFlex * 0.8);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  ctx.restore();
}

/**
 * Renders Fancy Guppy - sleek body with wide flowing ribbon/veil caudal tail
 */
export function drawGuppy(
  ctx: CanvasRenderingContext2D,
  fish: FishParticle,
  tailWag: number,
  timeSec: number,
  rimColor: string = 'rgba(155, 245, 240, 0.5)'
): void {
  ctx.save();
  const len = Math.max(1, Math.abs(fish.size));
  const hgt = Math.max(1, Math.abs(fish.size) * 0.3);
  const tailHex = fish.secondaryColor || '#ec4899';

  // 1. Sleek Torpedo Body with 3D pearlescent gradient
  ctx.fillStyle = linearGrad(
    ctx,
    0,
    -hgt,
    0,
    hgt,
    [
      [0, '#64748b'],
      [0.45, '#cbd5e1'],
      [0.85, '#e2e8f0'],
      [1, '#f8fafc'],
    ],
    '#cbd5e1'
  );
  ctx.beginPath();
  ctx.ellipse(0, 0, Math.max(0.1, len * 0.45), Math.max(0.1, hgt), 0, 0, Math.PI * 2);
  ctx.fill();

  // Pearlescent belly & metallic cyan sheen
  ctx.fillStyle = linearGrad(
    ctx,
    -len * 0.2,
    0,
    len * 0.25,
    0,
    [
      [0, hexToRgbaSafe(tailHex, 0.55)],
      [0.5, 'rgba(56, 189, 248, 0.78)'],
      [1, 'rgba(165, 243, 252, 0.85)'],
    ],
    '#38bdf8'
  );
  ctx.beginPath();
  ctx.ellipse(len * 0.05, 0, Math.max(0.1, len * 0.25), Math.max(0.1, hgt * 0.6), 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = rimColor;
  ctx.lineWidth = 0.85;
  ctx.beginPath();
  ctx.moveTo(len * 0.32, -hgt * 0.55);
  ctx.quadraticCurveTo(0, -hgt * 0.95, -len * 0.32, -hgt * 0.45);
  ctx.stroke();

  // Glossy eye
  ctx.fillStyle = '#fde047';
  ctx.beginPath();
  ctx.arc(len * 0.3, -hgt * 0.2, 1.9, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#0f172a';
  ctx.beginPath();
  ctx.arc(len * 0.3, -hgt * 0.2, 1.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(len * 0.29, -hgt * 0.26, 0.5, 0, Math.PI * 2);
  ctx.fill();

  // 2. Small Fluttering Dorsal Fin (translucent gradient)
  ctx.fillStyle = linearGrad(
    ctx,
    0,
    -hgt * 0.7,
    -len * 0.2,
    -hgt * 1.8,
    [
      [0, hexToRgbaSafe(tailHex, 0.85)],
      [1, hexToRgbaSafe(tailHex, 0.32)],
    ],
    tailHex
  );
  ctx.beginPath();
  ctx.moveTo(0, -hgt * 0.8);
  ctx.quadraticCurveTo(-len * 0.15, -hgt * 1.8, -len * 0.25, -hgt * 0.7);
  ctx.closePath();
  ctx.fill();

  // 3. Wide Flowing Caudal Veil Tail (translucent gradient + fin rays + wave)
  ctx.save();
  ctx.translate(-len * 0.42, 0);
  ctx.rotate(tailWag);

  const wave = Math.sin(timeSec * 4 + fish.id) * 4;
  const tailLength = len * 0.85;
  const tailSpread = hgt * 2.2;

  ctx.fillStyle = linearGrad(
    ctx,
    0,
    0,
    -tailLength,
    0,
    [
      [0, hexToRgbaSafe(tailHex, 0.88)],
      [0.65, hexToRgbaSafe(tailHex, 0.62)],
      [1, hexToRgbaSafe(tailHex, 0.22)],
    ],
    tailHex
  );
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.bezierCurveTo(
    -tailLength * 0.4,
    -tailSpread * 0.5 + wave,
    -tailLength * 0.7,
    -tailSpread + wave * 0.5,
    -tailLength,
    -tailSpread * 0.85 + wave
  );
  ctx.quadraticCurveTo(-tailLength * 0.7, wave, -tailLength, tailSpread * 0.85 + wave);
  ctx.bezierCurveTo(
    -tailLength * 0.7,
    tailSpread + wave * 0.5,
    -tailLength * 0.4,
    tailSpread * 0.5 + wave,
    0,
    0
  );
  ctx.closePath();
  ctx.fill();

  // Tail luminous fin rays / streaks
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.36)';
  ctx.lineWidth = 0.75;
  for (let r = -1; r <= 1; r++) {
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(
      -tailLength * 0.5,
      r * tailSpread * 0.3 + wave * 0.7,
      -tailLength * 0.94,
      r * tailSpread * 0.48 + wave
    );
    ctx.stroke();
  }

  ctx.restore();

  ctx.restore();
}

/**
 * Renders Shark (Hiu) - sleek apex predator with sharp dorsal and heterocercal tail
 */
export function drawShark(
  ctx: CanvasRenderingContext2D,
  fish: FishParticle,
  tailWag: number,
  rimColor: string = 'rgba(155, 245, 240, 0.45)'
): void {
  ctx.save();
  const scale = fish.size / 40;
  ctx.scale(scale, scale);

  // 1. Sharp dorsal fin with subtle gradient
  ctx.fillStyle = linearGrad(
    ctx,
    -4,
    -8,
    -12,
    -26,
    [
      [0, '#475569'],
      [1, '#1e293b'],
    ],
    '#334155'
  );
  ctx.beginPath();
  ctx.moveTo(-4, -8);
  ctx.lineTo(-12, -26);
  ctx.lineTo(6, -8);
  ctx.closePath();
  ctx.fill();

  // 2. Torpedo Body with 3D countershading gradient
  ctx.fillStyle = linearGrad(
    ctx,
    0,
    -14,
    0,
    12,
    [
      [0, '#1e293b'],
      [0.45, '#475569'],
      [0.72, '#94a3b8'],
      [1, '#e2e8f0'],
    ],
    '#475569'
  );
  ctx.beginPath();
  ctx.moveTo(32, 0); // sharp snout
  ctx.quadraticCurveTo(12, -14, -20, -8); // upper curved back
  ctx.lineTo(-32, 0);
  ctx.quadraticCurveTo(-15, 12, 10, 8); // lower belly curve
  ctx.closePath();
  ctx.fill();

  // 3. Pale Ventral Underbelly
  ctx.fillStyle = linearGrad(
    ctx,
    0,
    0,
    0,
    11,
    [
      [0, 'rgba(226, 232, 240, 0.85)'],
      [1, '#f8fafc'],
    ],
    '#f1f5f9'
  );
  ctx.beginPath();
  ctx.moveTo(28, 0);
  ctx.quadraticCurveTo(8, 2, -20, 0);
  ctx.quadraticCurveTo(-15, 11, 10, 8);
  ctx.closePath();
  ctx.fill();

  // 4. Pectoral Fin (swept back)
  ctx.fillStyle = linearGrad(
    ctx,
    4,
    4,
    -4,
    18,
    [
      [0, '#475569'],
      [1, '#1e293b'],
    ],
    '#334155'
  );
  ctx.beginPath();
  ctx.moveTo(8, 4);
  ctx.lineTo(-4, 18);
  ctx.lineTo(1, 4);
  ctx.closePath();
  ctx.fill();

  // 5. Gill slits
  ctx.strokeStyle = 'rgba(15, 23, 42, 0.65)';
  ctx.lineWidth = 1;
  for (let g = 0; g < 4; g++) {
    ctx.beginPath();
    ctx.moveTo(10 - g * 3.5, -4);
    ctx.lineTo(9 - g * 3.5, 4);
    ctx.stroke();
  }

  // Rim highlight along back
  ctx.strokeStyle = rimColor;
  ctx.lineWidth = 0.9;
  ctx.beginPath();
  ctx.moveTo(29, -1.5);
  ctx.quadraticCurveTo(12, -13, -20, -7.5);
  ctx.stroke();

  // 6. Predatory eye
  ctx.fillStyle = '#0f172a';
  ctx.beginPath();
  ctx.arc(22, -3, 2, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(22.5, -3.5, 0.65, 0, Math.PI * 2);
  ctx.fill();

  // 7. Caudal Tail with S-curve flex
  ctx.save();
  ctx.translate(-32, 0);
  ctx.rotate(tailWag * 1.2);
  ctx.fillStyle = linearGrad(
    ctx,
    0,
    0,
    -18,
    0,
    [
      [0, '#475569'],
      [1, '#1e293b'],
    ],
    '#334155'
  );
  const tFlex = tailWag * 7;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.quadraticCurveTo(-9, -10 + tFlex * 0.4, -18, -20 + tFlex); // upper long lobe
  ctx.lineTo(-10, -3 + tFlex * 0.25);
  ctx.quadraticCurveTo(-12, 5 + tFlex * 0.4, -14, 12 + tFlex * 0.7); // lower shorter lobe
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  ctx.restore();
}

/**
 * Renders Whale (Paus) - massive oceanic giant with ventral grooves and majestic tail flukes
 */
export function drawWhale(
  ctx: CanvasRenderingContext2D,
  fish: FishParticle,
  tailWag: number,
  _timeSec: number = 0,
  rimColor: string = 'rgba(147, 197, 253, 0.45)'
): void {
  ctx.save();
  const scale = fish.size / 54;
  ctx.scale(scale, scale);

  // 1. Massive Oceanic Blue Body with Depth Gradient
  ctx.fillStyle = linearGrad(
    ctx,
    0,
    -20,
    0,
    18,
    [
      [0, '#0c2340'],
      [0.45, '#1e3a5f'],
      [1, '#255784'],
    ],
    '#1e3a5f'
  );
  ctx.beginPath();
  ctx.moveTo(44, -3);
  ctx.quadraticCurveTo(34, -18, 6, -18);
  ctx.quadraticCurveTo(-18, -17, -44, -2);
  ctx.quadraticCurveTo(-22, 21, 20, 15);
  ctx.quadraticCurveTo(42, 10, 44, -3);
  ctx.closePath();
  ctx.fill();

  // 2. Ventral Grooves / Throat Pleats (Baleen underbelly plate with gradient)
  ctx.fillStyle = linearGrad(
    ctx,
    0,
    2,
    0,
    17,
    [
      [0, '#bae6fd'],
      [0.5, '#7dd3fc'],
      [1, '#38bdf8'],
    ],
    '#93c5fd'
  );
  ctx.beginPath();
  ctx.moveTo(40, 2);
  ctx.quadraticCurveTo(20, 16, -12, 11);
  ctx.quadraticCurveTo(-14, 7, -8, 5);
  ctx.quadraticCurveTo(18, 7, 40, 2);
  ctx.closePath();
  ctx.fill();

  // Dynamic curved pleat grooves
  ctx.lineWidth = 1;
  for (let s = 0; s < 6; s++) {
    ctx.strokeStyle = `rgba(14, 43, 77, ${0.4 + (s % 2) * 0.25})`;
    ctx.beginPath();
    const startX = 36 - s * 7;
    const startY = 3.5 + s * 1.5;
    const midX = 14 - s * 4.8;
    const midY = 6.5 + s * 1.6;
    const endX = -4 - s * 3.2;
    const endY = 8 + s * 1.1;
    ctx.moveTo(startX, startY);
    ctx.quadraticCurveTo(midX, midY, endX, endY);
    ctx.stroke();
  }

  // 3. Peaceful Mouth Line
  ctx.strokeStyle = 'rgba(10, 25, 47, 0.75)';
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(43, -1);
  ctx.quadraticCurveTo(34, 4, 18, 4);
  ctx.stroke();

  // 4. Mottled / Bioluminescent Spots on dorsal flank
  ctx.fillStyle = 'rgba(186, 230, 253, 0.32)';
  const spots = [
    [-12, -10, 1.8, 1.2],
    [-4, -12, 2.2, 1.4],
    [8, -11, 2.5, 1.5],
    [18, -9, 2.0, 1.3],
    [-26, -7, 1.6, 1.0],
    [-18, -4, 2.0, 1.2],
    [2, -5, 2.4, 1.3],
    [14, -4, 1.8, 1.1],
    [-8, -1, 1.7, 1.1],
  ];
  for (const [sx, sy, rx, ry] of spots) {
    ctx.beginPath();
    ctx.ellipse(sx, sy, rx, ry, 0.2, 0, Math.PI * 2);
    ctx.fill();
  }

  // Dorsal theme rim highlight
  ctx.strokeStyle = rimColor;
  ctx.lineWidth = 1.1;
  ctx.beginPath();
  ctx.moveTo(39, -8);
  ctx.quadraticCurveTo(26, -17.5, 6, -17.5);
  ctx.quadraticCurveTo(-16, -16.5, -40, -3);
  ctx.stroke();

  // 5. Curved Dorsal Fin far back with gradient
  ctx.fillStyle = linearGrad(
    ctx,
    -18,
    -11,
    -25,
    -20,
    [
      [0, '#152e4d'],
      [1, '#081729'],
    ],
    '#0b1d33'
  );
  ctx.beginPath();
  ctx.moveTo(-15, -13);
  ctx.quadraticCurveTo(-18, -21, -24, -20);
  ctx.quadraticCurveTo(-22, -15, -20, -11);
  ctx.closePath();
  ctx.fill();

  // 6. Graceful Pectoral Flipper with shading and rim highlight
  ctx.fillStyle = linearGrad(
    ctx,
    10,
    5,
    -9,
    27,
    [
      [0, '#1f4775'],
      [1, '#0e243f'],
    ],
    '#17365d'
  );
  ctx.beginPath();
  ctx.moveTo(10, 5);
  ctx.quadraticCurveTo(6, 22, -7, 28);
  ctx.quadraticCurveTo(-11, 27, -9, 23);
  ctx.quadraticCurveTo(-2, 15, 2, 5);
  ctx.closePath();
  ctx.fill();

  ctx.strokeStyle = rimColor;
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(10, 5);
  ctx.quadraticCurveTo(6, 22, -7, 28);
  ctx.stroke();

  // 7. Expressive Eye with iris, pupil, and specular catchlight
  ctx.fillStyle = 'rgba(10, 25, 47, 0.35)';
  ctx.beginPath();
  ctx.arc(30, -3, 3.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(30, -3, 2.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#0f172a';
  ctx.beginPath();
  ctx.arc(30.4, -3, 1.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(31.1, -3.7, 0.7, 0, Math.PI * 2);
  ctx.fill();

  // 8. Balanced Whale Tail Fluke with smooth notch, S-curve flex, and gradient
  ctx.save();
  ctx.translate(-44, -2);
  ctx.rotate(tailWag * 0.85);
  const fFlex = tailWag * 5;

  ctx.fillStyle = linearGrad(
    ctx,
    0,
    0,
    -18,
    0,
    [
      [0, '#1e4470'],
      [1, '#0b1d33'],
    ],
    '#17365d'
  );
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.bezierCurveTo(-7, -11 + fFlex * 0.4, -18, -15 + fFlex, -16, -4.5 + fFlex * 0.6);
  ctx.quadraticCurveTo(-14, -1.5 + fFlex * 0.3, -10, fFlex * 0.2);
  ctx.quadraticCurveTo(-14, 1.5 + fFlex * 0.3, -16, 4.5 + fFlex * 0.6);
  ctx.bezierCurveTo(-18, 15 + fFlex, -7, 11 + fFlex * 0.4, 0, 0);
  ctx.closePath();
  ctx.fill();

  ctx.strokeStyle = 'rgba(147, 197, 253, 0.35)';
  ctx.lineWidth = 0.8;
  ctx.beginPath();
  ctx.moveTo(-10, fFlex * 0.2);
  ctx.quadraticCurveTo(-14, -1.5 + fFlex * 0.3, -16, -4.5 + fFlex * 0.6);
  ctx.moveTo(-10, fFlex * 0.2);
  ctx.quadraticCurveTo(-14, 1.5 + fFlex * 0.3, -16, 4.5 + fFlex * 0.6);
  ctx.stroke();
  ctx.restore();

  // 9. Water Blowhole Spout / Mist (periodic gentle pulse)
  if (_timeSec > 0) {
    const cycle = (_timeSec * 0.75) % 6;
    if (cycle < 2.2) {
      const t = cycle / 2.2;
      ctx.save();
      for (let b = 0; b < 6; b++) {
        const bubbleT = (t + b * 0.15) % 1;
        const bx = 16 + Math.sin(b * 1.6 + _timeSec * 3) * 3 - bubbleT * 3;
        const by = -19 - bubbleT * 20;
        const alpha = Math.sin(bubbleT * Math.PI) * 0.5;
        const radius = 1.0 + bubbleT * 2.0;
        ctx.fillStyle = `rgba(186, 230, 253, ${alpha})`;
        ctx.beginPath();
        ctx.arc(bx, by, radius, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
  }

  ctx.restore();
}

/**
 * Renders Dolphin (Lumba-lumba) - streamlined marine mammal with falcate dorsal fin and horizontal fluke
 */
export function drawDolphin(
  ctx: CanvasRenderingContext2D,
  fish: FishParticle,
  tailWag: number,
  _timeSec: number = 0,
  rimColor: string = 'rgba(155, 245, 240, 0.5)'
): void {
  ctx.save();
  const scale = fish.size / 38;
  ctx.scale(scale, scale);

  // 1. Sleek falcate dorsal fin with gradient
  ctx.fillStyle = linearGrad(
    ctx,
    -2,
    -9,
    -14,
    -20,
    [
      [0, '#0284c7'],
      [1, '#0369a1'],
    ],
    '#0284c7'
  );
  ctx.beginPath();
  ctx.moveTo(-2, -9);
  ctx.quadraticCurveTo(-4, -22, -14, -20);
  ctx.quadraticCurveTo(-8, -12, -4, -8);
  ctx.closePath();
  ctx.fill();

  // 2. Streamlined Body with 3D dorsal-ventral gradient
  ctx.fillStyle = linearGrad(
    ctx,
    0,
    -12,
    0,
    9,
    [
      [0, '#0369a1'],
      [0.45, '#38bdf8'],
      [0.78, '#bae6fd'],
      [1, '#f0f9ff'],
    ],
    '#38bdf8'
  );
  ctx.beginPath();
  ctx.moveTo(30, 1); // beak tip
  ctx.lineTo(24, -2);
  ctx.quadraticCurveTo(20, -12, 4, -11); // forehead melon & curved spine
  ctx.quadraticCurveTo(-14, -10, -28, 0);
  ctx.quadraticCurveTo(-12, 10, 6, 8); // belly curve
  ctx.quadraticCurveTo(22, 5, 30, 1);
  ctx.closePath();
  ctx.fill();

  // 3. Soft white ventral underbelly
  ctx.fillStyle = linearGrad(
    ctx,
    0,
    2,
    0,
    9,
    [
      [0, 'rgba(248, 250, 252, 0.8)'],
      [1, '#ffffff'],
    ],
    '#f8fafc'
  );
  ctx.beginPath();
  ctx.moveTo(22, 2);
  ctx.quadraticCurveTo(6, 7, -18, 2);
  ctx.quadraticCurveTo(-10, 9, 6, 8);
  ctx.closePath();
  ctx.fill();

  // 4. Pectoral Flipper
  ctx.fillStyle = linearGrad(
    ctx,
    8,
    4,
    -6,
    16,
    [
      [0, '#0284c7'],
      [1, '#0c4a6e'],
    ],
    '#0284c7'
  );
  ctx.beginPath();
  ctx.moveTo(8, 4);
  ctx.quadraticCurveTo(4, 16, -6, 16);
  ctx.quadraticCurveTo(-2, 10, 4, 4);
  ctx.closePath();
  ctx.fill();

  // Dorsal rim light
  ctx.strokeStyle = rimColor;
  ctx.lineWidth = 0.9;
  ctx.beginPath();
  ctx.moveTo(23, -2);
  ctx.quadraticCurveTo(19, -11.5, 4, -10.5);
  ctx.quadraticCurveTo(-13, -9.5, -26, -1);
  ctx.stroke();

  // 5. Expressive eye
  ctx.fillStyle = '#0f172a';
  ctx.beginPath();
  ctx.arc(16, -2, 1.8, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(16.4, -2.4, 0.65, 0, Math.PI * 2);
  ctx.fill();

  // 6. Horizontal undulating Fluke with S-curve flex
  ctx.save();
  ctx.translate(-28, 0);
  ctx.rotate(tailWag * 1.3);
  const fFlex = tailWag * 5;
  ctx.fillStyle = linearGrad(
    ctx,
    0,
    0,
    -16,
    0,
    [
      [0, '#0284c7'],
      [1, '#075985'],
    ],
    '#0284c7'
  );
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.quadraticCurveTo(-8, -14 + fFlex * 0.5, -16, -12 + fFlex);
  ctx.lineTo(-10, fFlex * 0.3);
  ctx.lineTo(-16, 12 + fFlex);
  ctx.quadraticCurveTo(-8, 14 + fFlex * 0.5, 0, 0);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  ctx.restore();
}

/**
 * Renders Manta Ray (Ikan Pari) - wide graceful pectoral wings with cephalic horns and whip tail
 */
export function drawMantaRay(
  ctx: CanvasRenderingContext2D,
  fish: FishParticle,
  _tailWag: number = 0,
  timeSec: number = 0,
  rimColor: string = 'rgba(155, 245, 240, 0.45)'
): void {
  ctx.save();
  const scale = fish.size / 34;
  ctx.scale(scale, scale);

  const wingFlap = Math.sin(fish.tailPhase * 1.8 + timeSec * 2) * 6;

  // 1. Cephalic Horns (front filter lobes)
  ctx.fillStyle = '#0f172a';
  ctx.beginPath();
  ctx.moveTo(18, -4);
  ctx.quadraticCurveTo(24, -6, 26, -2);
  ctx.lineTo(20, -1);
  ctx.closePath();
  ctx.fill();

  ctx.beginPath();
  ctx.moveTo(18, 4);
  ctx.quadraticCurveTo(24, 6, 26, 2);
  ctx.lineTo(20, 1);
  ctx.closePath();
  ctx.fill();

  // 2. Broad Diamond Wing Disc with 3D gradient
  ctx.fillStyle = linearGrad(
    ctx,
    0,
    -28,
    0,
    28,
    [
      [0, '#0f172a'],
      [0.45, '#334155'],
      [0.55, '#1e293b'],
      [1, '#090f1d'],
    ],
    '#1e293b'
  );
  ctx.beginPath();
  ctx.moveTo(20, 0);
  ctx.bezierCurveTo(8, -14, 4, -26 + wingFlap, -8, -28 + wingFlap);
  ctx.quadraticCurveTo(-10, -16, -18, -2);
  ctx.lineTo(-24, 0);
  ctx.lineTo(-18, 2);
  ctx.quadraticCurveTo(-10, 16, -8, 28 - wingFlap);
  ctx.bezierCurveTo(4, 26 - wingFlap, 8, 14, 20, 0);
  ctx.closePath();
  ctx.fill();

  // Leading wing rim light
  ctx.strokeStyle = rimColor;
  ctx.lineWidth = 0.85;
  ctx.beginPath();
  ctx.moveTo(19, -1);
  ctx.bezierCurveTo(8, -14, 4, -25 + wingFlap, -8, -27 + wingFlap);
  ctx.stroke();

  // 3. Elegant dorsal shoulder markings
  ctx.fillStyle = 'rgba(203, 213, 225, 0.36)';
  ctx.beginPath();
  ctx.ellipse(2, -6, 7, 3, Math.PI / 6, 0, Math.PI * 2);
  ctx.ellipse(2, 6, 7, 3, -Math.PI / 6, 0, Math.PI * 2);
  ctx.fill();

  // 4. Subtle lateral eyes
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(14, -7, 1.4, 0, Math.PI * 2);
  ctx.arc(14, 7, 1.4, 0, Math.PI * 2);
  ctx.fill();

  // 5. Long S-curve whip tail
  ctx.strokeStyle = '#1e293b';
  ctx.lineWidth = 1.25;
  ctx.lineCap = 'round';
  const tailMid = Math.sin(fish.tailPhase - 0.9) * 5;
  const tailSway = Math.sin(fish.tailPhase - 1.8) * 8.5;
  ctx.beginPath();
  ctx.moveTo(-24, 0);
  ctx.quadraticCurveTo(-38, tailMid, -52, tailSway);
  ctx.stroke();

  ctx.restore();
}

/**
 * Renders Pufferfish (Ikan Buntal) - round plump body with rim spikes, expressive eye, and fluttering fin
 */
export function drawPufferfish(
  ctx: CanvasRenderingContext2D,
  fish: FishParticle,
  tailWag: number,
  timeSec: number = 0,
  rimColor: string = 'rgba(155, 245, 240, 0.45)'
): void {
  ctx.save();
  const scale = fish.size / 24;
  ctx.scale(scale, scale);

  // 1. Spikes / Spines around body rim
  ctx.strokeStyle = '#d97706';
  ctx.lineWidth = 1.2;
  const spineCount = 10;
  for (let i = 0; i < spineCount; i++) {
    const angle = (i / spineCount) * Math.PI * 2;
    const r1 = 12;
    const r2 = 15;
    ctx.beginPath();
    ctx.moveTo(Math.cos(angle) * r1, Math.sin(angle) * r1);
    ctx.lineTo(Math.cos(angle) * r2, Math.sin(angle) * r2);
    ctx.stroke();
  }

  // 2. Round Plump Body with 3D radial shading
  ctx.fillStyle = radialGrad(
    ctx,
    2,
    -4,
    2,
    0,
    0,
    14,
    [
      [0, '#fde047'],
      [0.6, '#f59e0b'],
      [1, '#b45309'],
    ],
    '#f59e0b'
  );
  ctx.beginPath();
  ctx.ellipse(0, 0, 13, 11, 0, 0, Math.PI * 2);
  ctx.fill();

  // 3. Creamy Underbelly
  ctx.fillStyle = linearGrad(
    ctx,
    0,
    0,
    0,
    10,
    [
      [0, 'rgba(254, 240, 138, 0.72)'],
      [1, '#fffbeb'],
    ],
    '#fef08a'
  );
  ctx.beginPath();
  ctx.ellipse(0, 4, 11, 6, 0, 0, Math.PI * 2);
  ctx.fill();

  // Soft dorsal spots
  ctx.fillStyle = 'rgba(120, 53, 15, 0.25)';
  [[-4, -5, 1.8], [1, -6.5, 1.5], [-7, -1.5, 1.4]].forEach(([sx, sy, sr]) => {
    ctx.beginPath();
    ctx.arc(sx, sy, sr, 0, Math.PI * 2);
    ctx.fill();
  });

  // Rim highlight
  ctx.strokeStyle = rimColor;
  ctx.lineWidth = 0.85;
  ctx.beginPath();
  ctx.arc(0, 0, 11, -Math.PI * 0.82, -Math.PI * 0.18);
  ctx.stroke();

  // 4. Pouty Beak Mouth
  ctx.fillStyle = '#b45309';
  ctx.beginPath();
  ctx.ellipse(12, 0, 2, 2.5, 0, 0, Math.PI * 2);
  ctx.fill();

  // 5. Big Expressive Eye
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(6, -4, 3.8, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#0f172a';
  ctx.beginPath();
  ctx.arc(7, -4, 2.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(8, -5, 1, 0, Math.PI * 2);
  ctx.fill();

  // 6. Rapidly fluttering translucent pectoral fin
  const finFlutter = Math.sin(timeSec * 28) * 0.4;
  ctx.save();
  ctx.translate(1, 2);
  ctx.rotate(finFlutter);
  ctx.fillStyle = 'rgba(254, 240, 138, 0.72)';
  ctx.beginPath();
  ctx.ellipse(0, 4, 2, 4.5, -Math.PI / 6, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // 7. Small fluttering translucent caudal tail
  ctx.save();
  ctx.translate(-13, 0);
  ctx.rotate(tailWag * 1.5);
  ctx.fillStyle = linearGrad(
    ctx,
    0,
    0,
    -7,
    0,
    [
      [0, 'rgba(217, 119, 6, 0.85)'],
      [1, 'rgba(253, 224, 71, 0.38)'],
    ],
    '#d97706'
  );
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(-7, -6);
  ctx.lineTo(-5, 0);
  ctx.lineTo(-7, 6);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  ctx.restore();
}

/**
 * Renders Orca (Paus Pembunuh / Paus Orca) - majestic apex predator with striking monochrome contrast,
 * towering erect dorsal fin, distinctive white oval eye patch, and white ventral markings.
 */
export function drawOrca(
  ctx: CanvasRenderingContext2D,
  fish: FishParticle,
  tailWag: number,
  _timeSec: number = 0,
  rimColor: string = 'rgba(155, 245, 240, 0.45)'
): void {
  ctx.save();
  const scale = Math.max(0.1, fish.size) / 52;
  ctx.scale(scale, scale);

  // 1. Towering Dorsal Fin
  ctx.fillStyle = linearGrad(
    ctx,
    -2,
    -10,
    -12,
    -32,
    [
      [0, '#1e293b'],
      [1, '#020617'],
    ],
    '#090d16'
  );
  ctx.beginPath();
  ctx.moveTo(-2, -10);
  ctx.lineTo(-8, -32);
  ctx.quadraticCurveTo(-11, -33, -13, -28);
  ctx.quadraticCurveTo(-14, -18, -18, -9);
  ctx.closePath();
  ctx.fill();

  // 2. Main Sleek Glossy Obsidian Hydrodynamic Body
  ctx.fillStyle = linearGrad(
    ctx,
    0,
    -14,
    0,
    13,
    [
      [0, '#020617'],
      [0.52, '#1e293b'],
      [1, '#090d16'],
    ],
    '#090d16'
  );
  ctx.beginPath();
  ctx.moveTo(34, 1);
  ctx.quadraticCurveTo(24, -12, 6, -13);
  ctx.quadraticCurveTo(-14, -13, -34, -3);
  ctx.quadraticCurveTo(-22, 13, 4, 12);
  ctx.quadraticCurveTo(22, 9, 34, 1);
  ctx.closePath();
  ctx.fill();

  // 3. Iconic Oval White Eye Patch
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.ellipse(18, -6, 5.5, 2.6, -Math.PI / 10, 0, Math.PI * 2);
  ctx.fill();

  // 4. White Saddle Patch
  ctx.fillStyle = 'rgba(226, 232, 240, 0.65)';
  ctx.beginPath();
  ctx.moveTo(-13, -9);
  ctx.quadraticCurveTo(-19, -12, -25, -7);
  ctx.quadraticCurveTo(-20, -5, -15, -7);
  ctx.closePath();
  ctx.fill();

  // 5. White Underbelly & Throat Field
  ctx.fillStyle = linearGrad(
    ctx,
    0,
    2,
    0,
    12,
    [
      [0, '#f8fafc'],
      [1, '#cbd5e1'],
    ],
    '#ffffff'
  );
  ctx.beginPath();
  ctx.moveTo(30, 2);
  ctx.quadraticCurveTo(18, 9, 6, 9);
  ctx.quadraticCurveTo(-12, 11, -26, 4);
  ctx.quadraticCurveTo(-18, 12, 2, 11);
  ctx.quadraticCurveTo(18, 8, 30, 2);
  ctx.closePath();
  ctx.fill();

  // 6. Large Rounded Pectoral Paddle Flipper
  ctx.fillStyle = linearGrad(
    ctx,
    8,
    6,
    -4,
    19,
    [
      [0, '#1e293b'],
      [1, '#020617'],
    ],
    '#090d16'
  );
  ctx.beginPath();
  ctx.moveTo(10, 6);
  ctx.quadraticCurveTo(4, 20, -4, 19);
  ctx.quadraticCurveTo(-10, 16, -2, 6);
  ctx.closePath();
  ctx.fill();

  // Dorsal theme rim highlight
  ctx.strokeStyle = rimColor;
  ctx.lineWidth = 0.9;
  ctx.beginPath();
  ctx.moveTo(28, -5);
  ctx.quadraticCurveTo(16, -12.5, 6, -12.5);
  ctx.quadraticCurveTo(-14, -12.5, -31, -3.5);
  ctx.stroke();

  // 7. Orca Eye
  ctx.fillStyle = '#000000';
  ctx.beginPath();
  ctx.arc(22, -1.5, 1.8, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#94a3b8';
  ctx.beginPath();
  ctx.arc(22.5, -2, 0.6, 0, Math.PI * 2);
  ctx.fill();

  // 8. Caudal Fluke with S-curve flex
  ctx.save();
  ctx.translate(-34, -2);
  ctx.rotate(tailWag * 1.25);
  const fFlex = tailWag * 5.5;
  ctx.fillStyle = '#090d16';
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.quadraticCurveTo(-10, -18 + fFlex * 0.5, -18, -15 + fFlex);
  ctx.lineTo(-12, fFlex * 0.3);
  ctx.lineTo(-18, 15 + fFlex);
  ctx.quadraticCurveTo(-10, 18 + fFlex * 0.5, 0, 0);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  ctx.restore();
}

/**
 * Renders Sea Turtle (Penyu Laut) - ancient marine reptile with ornate geometric scutes on shell,
 * rowing front flippers, textured reptilian head, and calm swimming grace.
 */
export function drawTurtle(
  ctx: CanvasRenderingContext2D,
  fish: FishParticle,
  _tailWag: number = 0,
  _timeSec: number = 0,
  rimColor: string = 'rgba(155, 245, 240, 0.45)'
): void {
  ctx.save();
  const scale = Math.max(0.1, fish.size) / 36;
  ctx.scale(scale, scale);

  const flipperAngle = Math.sin(fish.tailPhase * 1.4) * 0.45;

  // 1. Far Rear Flipper
  ctx.fillStyle = '#166534';
  ctx.beginPath();
  ctx.moveTo(-16, 5);
  ctx.quadraticCurveTo(-24, 12, -28, 9);
  ctx.quadraticCurveTo(-22, 4, -14, 3);
  ctx.closePath();
  ctx.fill();

  // 2. Far Front Flipper
  ctx.save();
  ctx.translate(12, -2);
  ctx.rotate(-flipperAngle * 0.7 - 0.2);
  ctx.fillStyle = linearGrad(
    ctx,
    0,
    0,
    -2,
    -24,
    [
      [0, '#166534'],
      [1, '#052e16'],
    ],
    '#14532d'
  );
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.quadraticCurveTo(8, -16, -2, -24);
  ctx.quadraticCurveTo(-12, -18, -4, -4);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  // 3. Plastron
  ctx.fillStyle = '#fef08a';
  ctx.beginPath();
  ctx.moveTo(14, 3);
  ctx.quadraticCurveTo(0, 7, -18, 3);
  ctx.quadraticCurveTo(0, 4, 14, 3);
  ctx.closePath();
  ctx.fill();

  // 4. Carapace (3D domed emerald shell)
  ctx.fillStyle = linearGrad(
    ctx,
    0,
    -18,
    0,
    4,
    [
      [0, '#14532d'],
      [0.5, '#15803d'],
      [1, '#3f6212'],
    ],
    '#15803d'
  );
  ctx.beginPath();
  ctx.moveTo(15, 2);
  ctx.quadraticCurveTo(6, -18, -6, -18);
  ctx.quadraticCurveTo(-18, -14, -20, 2);
  ctx.quadraticCurveTo(0, 5, 15, 2);
  ctx.closePath();
  ctx.fill();

  // Carapace Scutes
  ctx.strokeStyle = '#ca8a04';
  ctx.lineWidth = 1.2;

  ctx.fillStyle = '#166534';
  ctx.beginPath();
  ctx.moveTo(9, -2);
  ctx.lineTo(3, -12);
  ctx.lineTo(-4, -12);
  ctx.lineTo(-2, -2);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#14532d';
  ctx.beginPath();
  ctx.moveTo(-2, -2);
  ctx.lineTo(-4, -12);
  ctx.lineTo(-12, -10);
  ctx.lineTo(-10, -2);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#15803d';
  ctx.beginPath();
  ctx.moveTo(14, 1);
  ctx.lineTo(9, -2);
  ctx.lineTo(3, -12);
  ctx.quadraticCurveTo(8, -14, 14, 1);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#15803d';
  ctx.beginPath();
  ctx.moveTo(-10, -2);
  ctx.lineTo(-12, -10);
  ctx.quadraticCurveTo(-18, -8, -19, 1);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Shell rim highlight
  ctx.strokeStyle = rimColor;
  ctx.lineWidth = 0.9;
  ctx.beginPath();
  ctx.moveTo(13, -1);
  ctx.quadraticCurveTo(5, -17.5, -6, -17.5);
  ctx.quadraticCurveTo(-15, -14, -18, -4);
  ctx.stroke();

  // 5. Short Pointed Tail
  ctx.fillStyle = '#166534';
  ctx.beginPath();
  ctx.moveTo(-19, 1);
  ctx.lineTo(-25, 3);
  ctx.lineTo(-18, 4);
  ctx.closePath();
  ctx.fill();

  // 6. Near Rear Flipper
  ctx.fillStyle = '#15803d';
  ctx.beginPath();
  ctx.moveTo(-14, 4);
  ctx.quadraticCurveTo(-22, 14, -26, 12);
  ctx.quadraticCurveTo(-20, 6, -11, 4);
  ctx.closePath();
  ctx.fill();

  // 7. Reptilian Head & Neck
  ctx.fillStyle = linearGrad(
    ctx,
    13,
    -4,
    31,
    2,
    [
      [0, '#166534'],
      [1, '#4d7c0f'],
    ],
    '#166534'
  );
  ctx.beginPath();
  ctx.moveTo(13, -1);
  ctx.quadraticCurveTo(18, -4, 25, -4);
  ctx.quadraticCurveTo(31, -3, 31, 0);
  ctx.quadraticCurveTo(28, 3, 20, 2);
  ctx.lineTo(13, 2);
  ctx.closePath();
  ctx.fill();

  // Sea Turtle Eye
  ctx.fillStyle = '#ca8a04';
  ctx.beginPath();
  ctx.arc(24, -2, 2.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#0f172a';
  ctx.beginPath();
  ctx.arc(24.2, -2, 1.3, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(24.7, -2.4, 0.5, 0, Math.PI * 2);
  ctx.fill();

  // 8. Main Front Wing-Flipper
  ctx.save();
  ctx.translate(11, 3);
  ctx.rotate(flipperAngle);
  ctx.fillStyle = linearGrad(
    ctx,
    0,
    0,
    8,
    24,
    [
      [0, '#166534'],
      [1, '#3f6212'],
    ],
    '#15803d'
  );
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.quadraticCurveTo(10, 14, 8, 24);
  ctx.quadraticCurveTo(2, 26, -4, 18);
  ctx.quadraticCurveTo(-4, 8, -2, 0);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = '#ca8a04';
  ctx.beginPath();
  ctx.arc(3, 10, 1.2, 0, Math.PI * 2);
  ctx.arc(4, 17, 1.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  ctx.restore();
}

/**
 * Draws an interactive nametag badge above a fish.
 */
export function drawFishNametag(
  ctx: CanvasRenderingContext2D,
  fish: FishParticle,
  isHovered: boolean = false,
  streakInfo?: { streak: number; rank: number }
): void {
  ctx.save();
  const z = typeof fish.z === 'number' ? fish.z : 0.78;
  const visualSize = fish.size * (0.62 + z * 0.44);
  ctx.translate(fish.x, fish.y - visualSize * 0.8 - (isHovered ? 20 : 12));

  const stagePrefix = fish.stage === 'baby' ? '[Bayi] ' : fish.stage === 'juvenile' ? '[Remaja] ' : '';
  const streakSuffix =
    streakInfo && streakInfo.streak > 0 ? ` · ${streakInfo.streak}` : '';
  const displayName = `${stagePrefix}${fish.name || 'Ikan'}${streakSuffix}`;

  ctx.font = isHovered ? 'bold 11px monospace' : '10px monospace';
  const textWidth = ctx.measureText(displayName).width;
  const badgeWidth = textWidth + (isHovered ? 22 : 14);
  const badgeHeight = isHovered ? 20 : 16;

  // Frosted dark pill background (gold when legendary).
  ctx.fillStyle = fish.isLegendary
    ? 'rgba(40, 30, 0, 0.9)'
    : isHovered ? 'rgba(9, 19, 29, 0.94)' : 'rgba(9, 19, 29, 0.68)';
  ctx.strokeStyle = fish.isLegendary
    ? 'rgba(255, 215, 0, 0.95)'
    : isHovered ? 'rgba(45, 212, 191, 0.9)' : 'rgba(45, 212, 191, 0.35)';
  ctx.lineWidth = 1;

  ctx.beginPath();
  ctx.roundRect(-badgeWidth / 2, -badgeHeight / 2, badgeWidth, badgeHeight, 8);
  ctx.fill();
  ctx.stroke();

  // Glowing dot (color-coded by stage)
  ctx.fillStyle = fish.stage === 'baby' ? '#38bdf8' : fish.stage === 'juvenile' ? '#34d399' : (isHovered ? '#2dd4bf' : '#38bdf8');
  ctx.beginPath();
  ctx.arc(-badgeWidth / 2 + (isHovered ? 7 : 5), 0, isHovered ? 2.5 : 2, 0, Math.PI * 2);
  ctx.fill();

  // Fish Name Text (gold when legendary).
  ctx.fillStyle = fish.isLegendary ? '#ffe680' : isHovered ? '#ffffff' : '#e2e8f0';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(displayName, isHovered ? 4 : 3, 0);

  // Extra hover tooltip line: Species, Kuaci eaten, Stage & Hunger Level
  if (isHovered) {
    // Display label per species. Falls back to the catalog name (never a wrong
    // hardcoded default) so any newly-added species is labelled correctly.
    const SPECIES_LABELS: Partial<Record<FishSpeciesType, string>> = {
      angelfish: 'Manfish',
      rasbora: 'Rasbora',
      guppy: 'Guppy',
      mascot: 'Origami',
      cherryShrimp: 'Shrimp',
      shark: 'Hiu',
      whale: 'Paus',
      orca: 'Paus Orca',
      turtle: 'Penyu',
      dolphin: 'Lumba-lumba',
      mantaRay: 'Pari',
      pufferfish: 'Buntal',
      neonTetra: 'Tetra',
      marlin: 'Marlin',
      anglerfish: 'Anglerfish',
      lanternfish: 'Lanternfish',
      viperfish: 'Viperfish',
      moray: 'Moray',
      electricEel: 'Belut Listrik',
    };
    // Legendary fish are rendered as a gold koi regardless of their real species,
    // so the tooltip must match what's on screen, not the underlying fish.type.
    const speciesLabel = fish.isLegendary
      ? 'Koi Legendaris'
      : SPECIES_LABELS[fish.type] ||
        FISH_CATALOG.species.find((s) => s.id === fish.type)?.name ||
        'Ikan';

    const stageLabel = fish.stage === 'baby' ? 'Bayi' : fish.stage === 'juvenile' ? 'Remaja' : fish.stage === 'elderly' ? 'Tua' : 'Dewasa';
    // Hunger is a life-cycle stat; it's meaningless in Supabase mode (life cycle
    // is off there), so only show it in local mode.
    let subText = `${speciesLabel} (${stageLabel}) • ${fish.eatenCount || 0} kuaci`;
    if (!isSupabaseModeActive()) {
      const hungerInfo = getHungerStatus(fish.hunger);
      subText += ` • Lapar: ${hungerInfo.percentage}% (${hungerInfo.label})`;
    }

    ctx.font = '9px sans-serif';
    const subWidth = ctx.measureText(subText).width + 14;
    ctx.fillStyle = 'rgba(15, 23, 42, 0.94)';
    ctx.beginPath();
    ctx.roundRect(-subWidth / 2, -badgeHeight / 2 - 16, subWidth, 14, 4);
    ctx.fill();
    ctx.fillStyle = '#cbd5e1';
    ctx.fillText(subText, 0, -badgeHeight / 2 - 9);
  }

  // Crown for top-3 ranked communal fish (canvas path, no emoji).
  if (streakInfo && streakInfo.rank >= 1 && streakInfo.rank <= 3 && streakInfo.streak > 0) {
    const crownColor =
      streakInfo.rank === 1 ? '#facc15' : streakInfo.rank === 2 ? '#cbd5e1' : '#f59e0b';
    ctx.save();
    // Position crown just above the pill.
    ctx.translate(0, -badgeHeight / 2 - 7);
    ctx.fillStyle = crownColor;
    ctx.strokeStyle = 'rgba(0,0,0,0.35)';
    ctx.lineWidth = 0.5;
    ctx.beginPath();
    // Simple 3-peak crown, ~14px wide, ~7px tall.
    ctx.moveTo(-7, 3);
    ctx.lineTo(-7, -2);
    ctx.lineTo(-3.5, 1);
    ctx.lineTo(0, -4);
    ctx.lineTo(3.5, 1);
    ctx.lineTo(7, -2);
    ctx.lineTo(7, 3);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  ctx.restore();
}

/**
 * Calculates the horizontal flip and pitch rotation for a fish so its dorsal fin
 * is always oriented upwards and never upside-down (Fixes inverted fish body bug).
 */
export function getFishOrientation(vx: number, vy: number): {
  isFacingLeft: boolean;
  pitch: number;
} {
  const isFacingLeft = vx < 0;
  const maxPitch = Math.PI / 5; // max tilt approx 36 degrees for natural, graceful swimming
  const horizontalSpeed = Math.max(0.05, Math.abs(vx));
  const rawPitch = Math.atan2(vy, horizontalSpeed);
  const pitch = Math.max(-maxPitch, Math.min(maxPitch, rawPitch));

  return { isFacingLeft, pitch };
}

// ---------------------------------------------------------------------------
// NEW DEEP-SEA SPECIES
// Caller has already translated origin to the fish center and flipped for
// facing direction, like the other draw* functions. Body faces +X (right).
// ---------------------------------------------------------------------------

/**
 * Marlin — blue marlin replica: navy back, silver belly with a gold band, light
 * vertical bars, a swept dorsal sail, long thin fins, a big lunate tail, and a
 * long spear bill that tapers to a sharp point. Faces +X.
 */
export function drawMarlin(
  ctx: CanvasRenderingContext2D,
  fish: FishParticle,
  tailWag: number,
  rimColor: string = 'rgba(155, 245, 240, 0.45)'
): void {
  ctx.save();
  ctx.scale(fish.size / 44, fish.size / 44);

  const NAVY = '#1b3a6b';
  const SILVER = '#d9e6f0';

  // --- Fins first (roots pushed into body, all swept toward the tail) ---
  ctx.fillStyle = linearGrad(
    ctx,
    0,
    -6,
    -10,
    -28,
    [
      [0, NAVY],
      [1, 'rgba(59, 130, 246, 0.48)'],
    ],
    NAVY
  );
  // pectoral
  ctx.beginPath();
  ctx.moveTo(20, 4);
  ctx.quadraticCurveTo(6, 16, -6, 18);
  ctx.quadraticCurveTo(10, 8, 18, 5);
  ctx.closePath();
  ctx.fill();
  // pelvic
  ctx.beginPath();
  ctx.moveTo(22, 6);
  ctx.quadraticCurveTo(16, 20, 6, 24);
  ctx.quadraticCurveTo(18, 10, 19, 6);
  ctx.closePath();
  ctx.fill();
  // anal
  ctx.beginPath();
  ctx.moveTo(-22, 7);
  ctx.quadraticCurveTo(-30, 15, -36, 12);
  ctx.quadraticCurveTo(-26, 6, -22, 5);
  ctx.closePath();
  ctx.fill();

  // Dorsal sail
  ctx.beginPath();
  ctx.moveTo(18, -7);
  ctx.quadraticCurveTo(16, -30, 6, -30);
  ctx.quadraticCurveTo(-2, -24, -8, -12);
  ctx.quadraticCurveTo(-20, -10, -30, -6);
  ctx.lineTo(-28, -4);
  ctx.quadraticCurveTo(-10, -7, 18, -5);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = 'rgba(120, 170, 230, 0.5)';
  ctx.lineWidth = 0.7;
  for (let i = 0; i < 5; i++) {
    const x = 12 - i * 4;
    ctx.beginPath();
    ctx.moveTo(x, -6);
    ctx.lineTo(x - 2, -24 + i * 3);
    ctx.stroke();
  }

  // Tail: big lunate crescent with S-curve flex
  ctx.save();
  ctx.translate(-36, 0);
  ctx.rotate(tailWag);
  const tFlex = tailWag * 6;
  ctx.fillStyle = linearGrad(
    ctx,
    4,
    0,
    -10,
    0,
    [
      [0, NAVY],
      [1, '#0f274d'],
    ],
    NAVY
  );
  ctx.beginPath();
  ctx.moveTo(6, 0);
  ctx.lineTo(-10, -20 + tFlex);
  ctx.quadraticCurveTo(-2, -6 + tFlex * 0.3, -6, tFlex * 0.2);
  ctx.quadraticCurveTo(-2, 6 + tFlex * 0.3, -10, 20 + tFlex);
  ctx.quadraticCurveTo(0, 4, 6, 0);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = 'rgba(150, 60, 60, 0.5)';
  ctx.beginPath();
  ctx.moveTo(-10, -20 + tFlex);
  ctx.lineTo(-6, -13 + tFlex * 0.65);
  ctx.lineTo(-8, -19 + tFlex);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(-10, 20 + tFlex);
  ctx.lineTo(-6, 13 + tFlex * 0.65);
  ctx.lineTo(-8, 19 + tFlex);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  // Body
  ctx.beginPath();
  ctx.moveTo(40, -2);
  ctx.quadraticCurveTo(26, -11, -2, -11);
  ctx.quadraticCurveTo(-24, -9, -36, 0);
  ctx.quadraticCurveTo(-24, 9, -2, 11);
  ctx.quadraticCurveTo(24, 10, 40, 2);
  ctx.closePath();
  ctx.fillStyle = linearGrad(
    ctx,
    0,
    -11,
    0,
    11,
    [
      [0, NAVY],
      [0.42, '#2f5fa0'],
      [0.52, '#c9962f'],
      [0.6, SILVER],
      [1, '#f0f6fb'],
    ],
    NAVY
  );
  ctx.fill();

  // Vertical light-blue bars, clipped to the body
  ctx.save();
  ctx.clip();
  ctx.strokeStyle = 'rgba(120, 180, 235, 0.75)';
  ctx.lineWidth = 1.1;
  for (let i = 0; i < 13; i++) {
    const x = 26 - i * 5;
    ctx.beginPath();
    ctx.moveTo(x, -11);
    ctx.lineTo(x - 1, 2);
    ctx.stroke();
  }
  ctx.restore();

  // Dorsal theme rim highlight
  ctx.strokeStyle = rimColor;
  ctx.lineWidth = 0.85;
  ctx.beginPath();
  ctx.moveTo(36, -3);
  ctx.quadraticCurveTo(24, -10.5, -2, -10.5);
  ctx.quadraticCurveTo(-20, -9, -34, -1);
  ctx.stroke();

  // Gill line + eye
  ctx.strokeStyle = 'rgba(20, 40, 70, 0.5)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(24, -8);
  ctx.quadraticCurveTo(20, 0, 24, 8);
  ctx.stroke();
  ctx.fillStyle = '#08131d';
  ctx.beginPath();
  ctx.arc(29, -3, 1.9, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#cfeeff';
  ctx.beginPath();
  ctx.arc(29.6, -3.6, 0.6, 0, Math.PI * 2);
  ctx.fill();

  // Bill
  ctx.fillStyle = linearGrad(
    ctx,
    40,
    0,
    86,
    0,
    [
      [0, '#3a5f92'],
      [1, '#9fb8d4'],
    ],
    '#3a5f92'
  );
  ctx.beginPath();
  ctx.moveTo(38, -2.4);
  ctx.lineTo(86, 0.4);
  ctx.lineTo(38, 1.2);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = 'rgba(20, 40, 70, 0.55)';
  ctx.lineWidth = 0.6;
  ctx.beginPath();
  ctx.moveTo(38, -2.2);
  ctx.lineTo(86, 0.4);
  ctx.stroke();

  ctx.restore();
}

/** Anglerfish — dark round body, glowing lure, big toothy jaw. */
export function drawAnglerfish(
  ctx: CanvasRenderingContext2D,
  fish: FishParticle,
  tailWag: number,
  rimColor: string = 'rgba(155, 245, 240, 0.35)'
): void {
  ctx.save();
  ctx.scale(fish.size / 40, fish.size / 40);
  const pulse = 0.6 + 0.4 * Math.sin(fish.tailPhase * 2);
  const lureX = 26 + Math.sin(fish.tailPhase * 1.4) * 2.4;
  const lureY = -20 + Math.cos(fish.tailPhase * 1.4) * 2;

  ctx.strokeStyle = 'rgba(148, 163, 184, 0.55)';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.moveTo(-2, -14);
  ctx.quadraticCurveTo(18, -34, lureX, lureY);
  ctx.stroke();

  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  ctx.fillStyle = radialGrad(
    ctx,
    lureX,
    lureY,
    0,
    lureX,
    lureY,
    Math.max(1, 16 * pulse),
    [
      [0, `rgba(165, 243, 252, ${0.85 * pulse})`],
      [0.45, `rgba(56, 189, 248, ${0.42 * pulse})`],
      [1, 'rgba(56, 189, 248, 0)'],
    ],
    'rgba(150, 230, 255, 0.5)'
  );
  ctx.beginPath();
  ctx.arc(lureX, lureY, Math.max(1, 16 * pulse), 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  ctx.fillStyle = '#e0f7ff';
  ctx.beginPath();
  ctx.arc(lureX, lureY, 2.8, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = radialGrad(
    ctx,
    4,
    -3,
    2,
    -2,
    2,
    26,
    [
      [0, '#3f3b52'],
      [0.65, '#241f2e'],
      [1, '#09090b'],
    ],
    '#241f2e'
  );
  ctx.beginPath();
  ctx.ellipse(-2, 2, 26, 20, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(51, 43, 64, 0.6)';
  ctx.beginPath();
  ctx.ellipse(2, 4, 20, 15, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = rimColor;
  ctx.lineWidth = 0.8;
  ctx.beginPath();
  ctx.arc(-2, 2, 21, -Math.PI * 0.78, -Math.PI * 0.18);
  ctx.stroke();

  ctx.fillStyle = '#0a0710';
  ctx.beginPath();
  ctx.moveTo(22, 2);
  ctx.quadraticCurveTo(2, -2, -16, 4);
  ctx.quadraticCurveTo(2, 18, 22, 12);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = '#e8eef5';
  for (let i = 0; i < 6; i++) {
    const x = 18 - i * 6;
    ctx.beginPath();
    ctx.moveTo(x, 5);
    ctx.lineTo(x - 2, 9);
    ctx.lineTo(x + 2, 9);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(x, 11);
    ctx.lineTo(x - 2, 7);
    ctx.lineTo(x + 2, 7);
    ctx.closePath();
    ctx.fill();
  }

  ctx.fillStyle = '#cfefff';
  ctx.beginPath();
  ctx.arc(14, -6, 2.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#000000';
  ctx.beginPath();
  ctx.arc(14, -6, 1, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(13.4, -6.6, 0.5, 0, Math.PI * 2);
  ctx.fill();

  ctx.save();
  ctx.translate(-26, 2);
  ctx.rotate(tailWag);
  ctx.fillStyle = 'rgba(36, 31, 46, 0.78)';
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(-12, -10);
  ctx.lineTo(-8, 0);
  ctx.lineTo(-12, 10);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  ctx.restore();
}

/** Lanternfish — small, big-eyed, photophore dots along the belly. */
export function drawLanternfish(
  ctx: CanvasRenderingContext2D,
  fish: FishParticle,
  tailWag: number,
  rimColor: string = 'rgba(155, 245, 240, 0.35)'
): void {
  ctx.save();
  ctx.scale(fish.size / 22, fish.size / 22);

  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 5; i++) {
    const px = 6 - i * 4;
    const r = Math.max(1, 6 * (0.6 + 0.4 * Math.sin(fish.tailPhase + i)));
    ctx.fillStyle = radialGrad(
      ctx,
      px,
      9,
      0,
      px,
      9,
      r,
      [
        [0, 'rgba(165, 243, 252, 0.72)'],
        [1, 'rgba(120, 220, 180, 0)'],
      ],
      'rgba(120, 220, 180, 0.5)'
    );
    ctx.beginPath();
    ctx.arc(px, 9, 6, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();

  ctx.fillStyle = linearGrad(
    ctx,
    0,
    -10,
    0,
    10,
    [
      [0, '#1e1b4b'],
      [0.55, '#312e81'],
      [1, '#1e293b'],
    ],
    '#2b3a44'
  );
  ctx.beginPath();
  ctx.ellipse(0, 0, 22, 10, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(99, 102, 241, 0.25)';
  ctx.beginPath();
  ctx.ellipse(2, -1, 17, 7, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = rimColor;
  ctx.lineWidth = 0.75;
  ctx.beginPath();
  ctx.moveTo(18, -4);
  ctx.quadraticCurveTo(0, -9.5, -18, -4);
  ctx.stroke();

  ctx.fillStyle = 'rgba(129, 140, 248, 0.36)';
  ctx.beginPath();
  ctx.moveTo(2, -8);
  ctx.lineTo(-6, -15);
  ctx.lineTo(-10, -7);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = '#ddffff';
  ctx.beginPath();
  ctx.arc(14, -2, 3.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#0a1a20';
  ctx.beginPath();
  ctx.arc(15, -2, 1.6, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(14.3, -2.7, 0.7, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#aef4d0';
  for (let i = 0; i < 5; i++) {
    ctx.beginPath();
    ctx.arc(6 - i * 4, 9, 1.6, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.save();
  ctx.translate(-22, 0);
  ctx.rotate(tailWag);
  ctx.fillStyle = 'rgba(129, 140, 248, 0.42)';
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(-10, -8);
  ctx.lineTo(-6, 0);
  ctx.lineTo(-10, 8);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  ctx.restore();
}

/** Viperfish — slender, huge fangs, lure and belly photophores. */
export function drawViperfish(
  ctx: CanvasRenderingContext2D,
  fish: FishParticle,
  tailWag: number,
  rimColor: string = 'rgba(155, 245, 240, 0.35)'
): void {
  ctx.save();
  ctx.scale(fish.size / 36, fish.size / 36);
  const pulse = 0.6 + 0.4 * Math.sin(fish.tailPhase * 2);

  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  ctx.fillStyle = radialGrad(
    ctx,
    -6,
    -24,
    0,
    -6,
    -24,
    Math.max(1, 16 * pulse),
    [
      [0, `rgba(165, 243, 252, ${0.75 * pulse})`],
      [1, 'rgba(150, 230, 255, 0)'],
    ],
    'rgba(150, 230, 255, 0.5)'
  );
  ctx.beginPath();
  ctx.arc(-6, -24, Math.max(1, 16 * pulse), 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  ctx.strokeStyle = 'rgba(148, 163, 184, 0.55)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(-2, -8);
  ctx.lineTo(-6, -24);
  ctx.stroke();

  ctx.fillStyle = linearGrad(
    ctx,
    0,
    -11,
    0,
    8,
    [
      [0, '#334155'],
      [0.5, '#0f172a'],
      [1, '#1e293b'],
    ],
    '#1d2933'
  );
  ctx.beginPath();
  ctx.moveTo(30, -2);
  ctx.quadraticCurveTo(6, -12, -26, -6);
  ctx.lineTo(-36, 0);
  ctx.quadraticCurveTo(-14, 10, 8, 6);
  ctx.quadraticCurveTo(24, 3, 30, -2);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = 'rgba(56, 189, 248, 0.14)';
  ctx.beginPath();
  ctx.ellipse(-2, 0, 20, 6, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = rimColor;
  ctx.lineWidth = 0.75;
  ctx.beginPath();
  ctx.moveTo(26, -3);
  ctx.quadraticCurveTo(6, -11.5, -24, -6);
  ctx.stroke();

  ctx.fillStyle = '#0a1016';
  ctx.beginPath();
  ctx.moveTo(30, -2);
  ctx.quadraticCurveTo(16, -8, 6, -1);
  ctx.quadraticCurveTo(16, 6, 30, 3);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#eef5fb';
  for (let i = 0; i < 5; i++) {
    const x = 26 - i * 5;
    ctx.beginPath();
    ctx.moveTo(x, -1);
    ctx.lineTo(x - 1.5, 4);
    ctx.lineTo(x + 1.5, 4);
    ctx.closePath();
    ctx.fill();
  }

  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  ctx.fillStyle = '#9fe8ff';
  for (let i = 0; i < 4; i++) {
    ctx.beginPath();
    ctx.arc(0 - i * 8, 6, 1.3, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();

  ctx.fillStyle = '#cfefff';
  ctx.beginPath();
  ctx.arc(20, -3, 2, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#000000';
  ctx.beginPath();
  ctx.arc(20, -3, 0.9, 0, Math.PI * 2);
  ctx.fill();

  ctx.save();
  ctx.translate(-36, 0);
  ctx.rotate(tailWag);
  ctx.fillStyle = 'rgba(29, 41, 51, 0.78)';
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(-14, -11);
  ctx.lineTo(-9, 0);
  ctx.lineTo(-14, 11);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  ctx.restore();
}

/** Builds sinuous segments for an eel body along a sine wave. Head at +X (right). */
function eelSegments(
  phase: number,
  amp: number,
  segs: number,
  len: number,
  thick: number
): Array<[number, number, number]> {
  const pts: Array<[number, number, number]> = [];
  for (let i = 0; i <= segs; i++) {
    const p = i / segs;
    const x = (0.5 - p) * len;
    const y = Math.sin(phase - p * 6) * amp * (0.3 + p * 0.9);
    pts.push([x, y, thick * (1 - p * 0.75)]);
  }
  return pts;
}

function eelRibbon(
  ctx: CanvasRenderingContext2D,
  pts: Array<[number, number, number]>,
  fill: CanvasGradient | string
): void {
  ctx.fillStyle = fill;
  ctx.beginPath();
  ctx.moveTo(pts[0][0], pts[0][1] - pts[0][2]);
  for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1] - pts[i][2]);
  for (let i = pts.length - 1; i >= 0; i--) ctx.lineTo(pts[i][0], pts[i][1] + pts[i][2]);
  ctx.closePath();
  ctx.fill();
}

/** Moray eel — long sinuous green body, small toothy head, spotted skin. */
export function drawMoray(ctx: CanvasRenderingContext2D, fish: FishParticle, _tailWag: number): void {
  ctx.save();
  ctx.scale(fish.size / 40, fish.size / 40);
  const pts = eelSegments(fish.tailPhase, 10, 22, 88, 6);

  eelRibbon(
    ctx,
    pts.map(([x, y, t]) => [x, y - t - 2, 1.4] as [number, number, number]),
    'rgba(132, 204, 22, 0.45)'
  );
  eelRibbon(
    ctx,
    pts,
    linearGrad(
      ctx,
      0,
      -10,
      0,
      10,
      [
        [0, '#4d7c0f'],
        [0.55, '#3a6b52'],
        [1, '#1a2e05'],
      ],
      '#3a6b52'
    )
  );
  eelRibbon(ctx, pts.map(([x, y, t]) => [x, y + t * 0.4, t * 0.4] as [number, number, number]), '#bfe6c8');

  ctx.fillStyle = 'rgba(20, 40, 30, 0.5)';
  for (let i = 2; i < pts.length - 2; i += 2) {
    ctx.beginPath();
    ctx.arc(pts[i][0], pts[i][1] - pts[i][2] * 0.2, 1.2, 0, Math.PI * 2);
    ctx.fill();
  }

  const h = pts[0];
  ctx.fillStyle = '#3a6b52';
  ctx.beginPath();
  ctx.ellipse(h[0] + 4, h[1], 11, 8, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#0c1a12';
  ctx.beginPath();
  ctx.moveTo(h[0] + 14, h[1] - 1);
  ctx.quadraticCurveTo(h[0] + 2, h[1] + 1, h[0] - 4, h[1] + 4);
  ctx.quadraticCurveTo(h[0] + 4, h[1] + 8, h[0] + 14, h[1] + 4);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#eef5f0';
  for (let i = 0; i < 4; i++) {
    const x = h[0] + 11 - i * 4;
    ctx.beginPath();
    ctx.moveTo(x, h[1] + 1);
    ctx.lineTo(x - 1, h[1] + 4);
    ctx.lineTo(x + 1, h[1] + 4);
    ctx.closePath();
    ctx.fill();
  }
  ctx.fillStyle = '#facc15';
  ctx.beginPath();
  ctx.arc(h[0] + 7, h[1] - 3, 1.7, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#0c1a12';
  ctx.beginPath();
  ctx.arc(h[0] + 7.2, h[1] - 3, 0.9, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

/** Electric eel — long body, yellow belly, flickering blue electric sparks. */
export function drawElectricEel(ctx: CanvasRenderingContext2D, fish: FishParticle, _tailWag: number): void {
  ctx.save();
  ctx.scale(fish.size / 40, fish.size / 40);
  const pts = eelSegments(fish.tailPhase, 9, 22, 92, 5.5);
  const flick = 0.6 + 0.4 * Math.abs(Math.sin(fish.tailPhase * 4));

  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  for (let i = 3; i < pts.length - 2; i += 4) {
    const p = pts[i];
    const r = Math.max(0.1, 12 * flick * (0.6 + 0.4 * Math.sin(fish.tailPhase * 8 + i)));
    ctx.fillStyle = radialGrad(
      ctx,
      p[0],
      p[1],
      0,
      p[0],
      p[1],
      r,
      [
        [0, `rgba(125, 211, 252, ${0.52 * flick})`],
        [1, 'rgba(90, 180, 255, 0)'],
      ],
      'rgba(90, 180, 255, 0.4)'
    );
    ctx.beginPath();
    ctx.arc(p[0], p[1], r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();

  eelRibbon(
    ctx,
    pts,
    linearGrad(
      ctx,
      0,
      -8,
      0,
      8,
      [
        [0, '#334155'],
        [0.6, '#1e293b'],
        [1, '#3a4a52'],
      ],
      '#3a4a52'
    )
  );
  eelRibbon(ctx, pts.map(([x, y, t]) => [x, y + t * 0.45, t * 0.5] as [number, number, number]), '#e8c65a');

  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  ctx.strokeStyle = `rgba(150, 220, 255, ${0.72 * flick})`;
  ctx.lineWidth = 1.1;
  for (let s = 0; s < 3; s++) {
    const p = pts[4 + s * 6];
    if (!p) continue;
    let x = p[0];
    let y = p[1] - p[2] - 2;
    ctx.beginPath();
    ctx.moveTo(x, y);
    for (let k = 0; k < 4; k++) {
      x += Math.sin(fish.tailPhase * 9 + k + s) * 4;
      y -= 3 + Math.abs(Math.cos(fish.tailPhase * 7 + k)) * 3;
      ctx.lineTo(x, y);
    }
    ctx.stroke();
  }
  ctx.restore();

  const h = pts[0];
  ctx.fillStyle = '#3a4a52';
  ctx.beginPath();
  ctx.ellipse(h[0] + 4, h[1], 10, 8, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#e8c65a';
  ctx.beginPath();
  ctx.ellipse(h[0] + 4, h[1] + 4, 7, 4, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#12202a';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(h[0] + 12, h[1] + 2);
  ctx.lineTo(h[0] + 5, h[1] + 4);
  ctx.stroke();
  ctx.fillStyle = '#96e6ff';
  ctx.beginPath();
  ctx.arc(h[0] + 6, h[1] - 2, 1.7, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#0c1a20';
  ctx.beginPath();
  ctx.arc(h[0] + 6.2, h[1] - 2, 0.9, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}
