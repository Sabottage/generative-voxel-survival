// Runtime Biome Generator
// Uses temperature and humidity noise maps for biome selection
// Grade 9 Requirement: Runtime biome generation

import { SimplexNoise, fbm2D } from '../utils/SimplexNoise.js';
import { BIOMES, NOISE_CONFIG, BIOME_THRESHOLDS } from '../config.js';

let temperatureNoise = null;
let humidityNoise = null;

export function initBiomeGenerator(seed) {
  // Create separate noise generators for temperature and humidity
  // Using different seeds ensures they're independent
  temperatureNoise = new SimplexNoise(seed);
  humidityNoise = new SimplexNoise(seed + 10000);

  console.log('Biome generator initialized');
}

// Get temperature at world position (0 to 1)
export function getTemperature(x, z) {
  if (!temperatureNoise) {
    console.error('Biome generator not initialized!');
    return 0.5;
  }

  // Use low-frequency noise for large biome regions
  const scale = NOISE_CONFIG.biome.temperatureScale;

  // FBM for natural variation
  const raw = fbm2D(temperatureNoise, x, z, {
    octaves: 2,
    persistence: 0.5,
    scale: scale,
  });

  // Normalize from [-1, 1] to [0, 1]
  return (raw + 1) / 2;
}

// Get humidity at world position (0 to 1)
export function getHumidity(x, z) {
  if (!humidityNoise) {
    console.error('Biome generator not initialized!');
    return 0.5;
  }

  const scale = NOISE_CONFIG.biome.humidityScale;

  const raw = fbm2D(humidityNoise, x, z, {
    octaves: 2,
    persistence: 0.5,
    scale: scale,
  });

  return (raw + 1) / 2;
}

// Determine biome from temperature and humidity
export function getBiome(x, z) {
  const temp = getTemperature(x, z);
  const humidity = getHumidity(x, z);

  return selectBiome(temp, humidity);
}

// Biome selection matrix
function selectBiome(temperature, humidity) {
  const { cold, warm } = BIOME_THRESHOLDS.temperature;
  const { dry } = BIOME_THRESHOLDS.humidity;

  // Cold regions -> Tundra (regardless of humidity)
  if (temperature < cold) {
    return BIOMES.TUNDRA;
  }

  // Warm/hot regions
  if (temperature >= cold) {
    // Dry -> Desert
    if (humidity < dry) {
      return BIOMES.DESERT;
    }
    // Humid -> Forest
    return BIOMES.FOREST;
  }

  // Default fallback
  return BIOMES.FOREST;
}

// Get biome data including all parameters (useful for debugging)
export function getBiomeData(x, z) {
  const temp = getTemperature(x, z);
  const humidity = getHumidity(x, z);
  const biome = selectBiome(temp, humidity);

  return {
    biome,
    temperature: temp,
    humidity: humidity,
    x,
    z
  };
}

// Get biome color for debug visualization
export function getBiomeColor(biome) {
  switch (biome) {
    case BIOMES.FOREST:
      return '#228B22'; // Forest green
    case BIOMES.DESERT:
      return '#EDC9AF'; // Desert tan
    case BIOMES.TUNDRA:
      return '#E0FFFF'; // Light cyan
    default:
      return '#808080'; // Gray
  }
}

// Get biome display name
export function getBiomeName(biome) {
  switch (biome) {
    case BIOMES.FOREST:
      return 'Forest';
    case BIOMES.DESERT:
      return 'Desert';
    case BIOMES.TUNDRA:
      return 'Tundra';
    default:
      return 'Unknown';
  }
}

// Calculate biome blend factor for smooth transitions
// Returns value 0-1 indicating how much to blend with neighboring biomes
export function getBiomeBlend(x, z, sampleDistance = 4) {
  const centerBiome = getBiome(x, z);

  // Sample neighboring points
  const neighbors = [
    getBiome(x + sampleDistance, z),
    getBiome(x - sampleDistance, z),
    getBiome(x, z + sampleDistance),
    getBiome(x, z - sampleDistance),
  ];

  // Count different biomes
  let differentCount = 0;
  for (const neighbor of neighbors) {
    if (neighbor !== centerBiome) {
      differentCount++;
    }
  }

  // Return blend factor (0 = no blend, 1 = full transition)
  return differentCount / 4;
}
