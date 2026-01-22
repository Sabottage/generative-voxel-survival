# Technical Notes - Procedural Generation Algorithms

This document describes all procedural generation algorithms used in this project.

## Table of Contents
1. [Noise Generation](#noise-generation)
2. [Biome System](#biome-system)
3. [Terrain Generation](#terrain-generation)
4. [Runtime Texture Generation](#runtime-texture-generation)
5. [L-System Trees](#l-system-trees)
6. [Procedural Plants](#procedural-plants)
7. [Generative Animals](#generative-animals)
8. [Generative Crafting](#generative-crafting)

---

## Noise Generation

### Simplex Noise Implementation
File: `src/utils/SimplexNoise.js`

Uses Stefan Gustavson's Simplex noise algorithm with seeded permutation tables.

**Key Features:**
- 2D and 3D variants
- Seeded for reproducibility
- Fractal Brownian Motion (FBM) for natural variation

**FBM Parameters:**
```javascript
{
  octaves: 4,      // Number of noise layers
  persistence: 0.5, // Amplitude reduction per octave
  lacunarity: 2.0,  // Frequency increase per octave
  scale: 0.02       // Base frequency
}
```

### Seeded Random Number Generator
File: `src/utils/Random.js`

Uses mulberry32 PRNG algorithm for fast, reproducible random numbers.

**Position-Based RNG:**
```javascript
// Combines world seed with position for deterministic generation
combinedSeed = hash(hash(hash(seed, x * 73856093), y * 19349663), z * 83492791)
```

---

## Biome System

File: `src/world/BiomeGenerator.js`

### Temperature-Humidity Model
Uses two independent low-frequency noise maps:
- **Temperature Noise**: scale = 0.005
- **Humidity Noise**: scale = 0.007

### Biome Selection Matrix

| Temperature | Humidity | Biome |
|------------|----------|-------|
| < 0.33 | Any | Tundra |
| ≥ 0.33 | < 0.4 | Desert |
| ≥ 0.33 | ≥ 0.4 | Forest |

### Advantages
- Smooth biome transitions (low-frequency noise)
- No abrupt biome changes (desert next to tundra unlikely)
- Independent computation per position (parallelizable)

---

## Terrain Generation

File: `src/world/TerrainGenerator.js`

### Height Map Algorithm
```
height = baseHeight + fbm2D(x, z) * amplitude
```

**Biome-Specific Terrain:**
- **Forest**: Rolling hills (amplitude × 1.0)
- **Desert**: Flat with dunes (amplitude × 0.6 + dune waves)
- **Tundra**: Mostly flat (amplitude × 0.8, flattened valleys)

### Cave Generation
File: `src/world/CaveGenerator.js`

Uses 3D Simplex noise with threshold:
```
isCave = fbm3D(x, y, z) > threshold - depthFactor
```
- Threshold: 0.6
- More caves at deeper levels (depthFactor increases with depth)

---

## Runtime Texture Generation

File: `src/blocks/TextureGen.js`

**CRITICAL**: All textures are generated algorithmically using HTML5 Canvas. NO PNG files.

### Texture Size
16×16 pixels

### Generation Algorithms

#### Grass Texture
1. Fill base green (#4a8c3a)
2. Add Simplex noise variation (±25 intensity)
3. Add darker blade patterns
4. Add highlight speckles

#### Stone Texture
1. Fill base gray (#808080)
2. Add noise variation
3. Draw random crack lines
4. Add mineral speckles (light and dark)

#### Sand Texture
1. Fill tan base (#e6d5a8)
2. Fine grain noise
3. Scattered grain particles

#### Snow Texture
1. Fill white base (#f0f5ff)
2. Blue shadow noise (where noise < -0.2)
3. White sparkle highlights

#### Ore Textures
1. Stone base
2. Colored ore speckles based on ore type
3. Highlight speckles

---

## L-System Trees

Files: `src/utils/LSystem.js`, `src/vegetation/LSystemTree.js`

### L-System Grammar

**Forest Tree (Oak-like):**
```
Axiom: X
Rules:
  X → F[+X][-X]F[+X][-X]FX
  F → FF
Iterations: 4
Angle: 25°
```

**Tundra Tree (Pine-like):**
```
Axiom: FX
Rules:
  X → F[+X][-X][^X]
  F → F
Iterations: 5
Angle: 30°
```

### Symbol Interpretation
| Symbol | Action |
|--------|--------|
| F | Place wood block, move forward |
| + | Rotate right (yaw) |
| - | Rotate left (yaw) |
| ^ | Pitch up |
| & | Pitch down |
| [ | Push state (branch start) |
| ] | Pop state (branch end), add leaves |

### Variation Parameters
- **Height**: ±1 iteration (affects tree size)
- **Angle**: ±5° per tree
- **Angle Variation**: ±2-8° per branch
- **Step Length**: 0.8× - 1.2× multiplier

---

## Procedural Plants

File: `src/vegetation/PlantGenerator.js`

### Flower (Forest Biome)
- **Color**: 50% Red, 50% Yellow
- **Height**: 1-2 blocks
- **Spawn chance**: ~2% per surface block

### Cactus (Desert Biome)
- **Height**: 1-4 blocks
- **Arms**: 30% chance for cacti ≥3 blocks
- **Arm length**: 1-3 blocks
- **Spawn chance**: ~1% per surface block

### Shrub (Tundra Biome)
- **Scale**: 0.7× - 1.3×
- **Size**: 1 block (small) to 4-5 blocks (large)
- **Spawn chance**: ~1.5% per surface block

---

## Generative Animals

File: `src/creatures/AnimalGenerator.js`

### Procedural Attributes

| Attribute | Variation | Method |
|-----------|-----------|--------|
| Size | ±50% from base | `baseSize * range(0.5, 1.5)` |
| Speed | ±30% from base | `baseSpeed * range(0.7, 1.3)` |
| Health | ±40% from base | `baseHealth * range(0.6, 1.4)` |
| Color | ±30 RGB per channel | Per-channel random offset |
| Temperament | 10% flip chance | 90% base, 10% opposite |

### Biome-Specific Animals

| Biome | Animals | Base Attributes |
|-------|---------|-----------------|
| Forest | Deer, Wolf | Deer: passive, medium; Wolf: aggressive, fast |
| Desert | Lizard | Passive, very fast, small |
| Tundra | Bear | Aggressive, slow, large |

### Behavior System
- **Idle**: Random wandering
- **Flee** (passive): Move away from player when close (<5 blocks)
- **Chase** (aggressive): Move toward player when in range (2-10 blocks)

---

## Generative Crafting

File: `src/crafting/CraftingSystem.js`

### Material Properties
```javascript
{
  type: 'organic' | 'mineral' | 'metal' | 'crystal',
  hardness: 1-10,
  rarity: 1-8
}
```

### Recipe Generation Rules

1. **Hard Material Tools**
   - Condition: `hardness >= 3 && type != 'organic'`
   - Output: Pickaxe with `durability = hardness * 50`

2. **Hard Material Weapons**
   - Condition: `hardness >= 5 && type != 'organic'`
   - Output: Sword with `damage = hardness * 2`

3. **Material Processing**
   - Wood → Planks (1:4)
   - Stone → Cobblestone (1:1)

4. **Composite Materials**
   - Condition: `organic + mineral`
   - Output: Reinforced block with combined properties

5. **Rare Metal Smelting**
   - Condition: `type == 'metal' && rarity >= 3`
   - Output: Ingot with `value = rarity * 10`

6. **Gem Cutting**
   - Condition: `type == 'crystal'`
   - Output: Gem with magical properties

### Generated Recipe Count
Typically generates 8-12 recipes depending on available materials.

---

## Seed Reproducibility

All generation systems use the same base seed:
- World seed → stored in `main.js`
- Position RNG → `hash(seed, x, y, z)`
- Subsystem seeds → `baseSeed + offset`

**Offsets:**
- Terrain: +5000
- Temperature: +0
- Humidity: +10000
- Caves: +20000
- Vegetation: Position-based

This ensures identical worlds from identical seeds across all platforms.
