// Seeded Random Number Generator
// Uses mulberry32 algorithm for reproducible random numbers

export class SeededRandom {
  constructor(seed) {
    this.seed = seed >>> 0; // Convert to unsigned 32-bit integer
    this.state = this.seed;
  }

  // Mulberry32 PRNG - fast and good distribution
  next() {
    let t = this.state += 0x6D2B79F5;
    t = Math.imul(t ^ t >>> 15, t | 1);
    t ^= t + Math.imul(t ^ t >>> 7, t | 61);
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  }

  // Random float between min and max
  range(min, max) {
    return min + this.next() * (max - min);
  }

  // Random integer between min (inclusive) and max (exclusive)
  int(min, max) {
    return Math.floor(this.range(min, max));
  }

  // Random boolean with given probability
  bool(probability = 0.5) {
    return this.next() < probability;
  }

  // Random element from array
  pick(array) {
    return array[this.int(0, array.length)];
  }

  // Shuffle array in place
  shuffle(array) {
    for (let i = array.length - 1; i > 0; i--) {
      const j = this.int(0, i + 1);
      [array[i], array[j]] = [array[j], array[i]];
    }
    return array;
  }

  // Create a new RNG with derived seed (for subsystems)
  derive(key) {
    const derivedSeed = hashCombine(this.seed, typeof key === 'string' ? hashString(key) : key);
    return new SeededRandom(derivedSeed);
  }

  // Reset to initial seed
  reset() {
    this.state = this.seed;
  }

  // Get current state for saving
  getState() {
    return this.state;
  }

  // Restore state
  setState(state) {
    this.state = state;
  }
}

// Combine two seeds
function hashCombine(seed1, seed2) {
  return ((seed1 * 31) + seed2) >>> 0;
}

// Hash a string to a number
function hashString(str) {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    hash = ((hash << 5) - hash) + str.charCodeAt(i);
    hash = hash & hash;
  }
  return hash >>> 0;
}

// Create position-based RNG for deterministic generation at specific coordinates
export function positionRNG(baseSeed, x, y = 0, z = 0) {
  // Combine coordinates with base seed for unique but reproducible value
  const combinedSeed = hashCombine(
    hashCombine(hashCombine(baseSeed, Math.floor(x) * 73856093), Math.floor(y) * 19349663),
    Math.floor(z) * 83492791
  );
  return new SeededRandom(combinedSeed);
}

// Quick random value at position (stateless)
export function randomAtPosition(baseSeed, x, y, z) {
  const rng = positionRNG(baseSeed, x, y, z);
  return rng.next();
}
