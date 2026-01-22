# Generative Voxel Survival

A fully procedural voxel survival prototype built with the **NOA Engine** for the UTM Game Design Procedural Content Generation course.

**Target Grade: 10** - Includes both advanced generative systems (crafting + animals).

## Quick Start

```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Build for production
npm run build
```

Open `http://localhost:3000` in your browser.

## Controls

| Key | Action |
|-----|--------|
| W/A/S/D | Move |
| Space | Jump |
| Mouse | Look around |
| Left Click | Break block |
| Right Click | Place block |
| 1-9 | Select hotbar slot |
| Scroll | Cycle hotbar |
| E | Open crafting menu |
| F5 | Toggle camera (1st/3rd person) |
| Esc | Release mouse |

## Features

### Grade 5+ Requirements
- NOA engine with player movement and camera
- Custom voxel materials with procedural textures
- Basic heightmap terrain generation

### Grade 7+ Requirements
- 9+ custom materials (3 geological blocks per biome)
- Simplex noise terrain generation
- L-system procedural trees
- Procedural plants

### Grade 9+ Requirements
- **Runtime biome generation** using temperature/humidity noise
- **Three distinct biomes**: Forest, Desert, Tundra
- **Three geological blocks per biome**:
  - Forest: Grass → Dirt → Stone
  - Desert: Sand → Sandstone → Red Stone
  - Tundra: Snow → Frozen Dirt → Permafrost
- **L-System trees with variation**: Height, branch angle, leaf density
- **Procedural plants with variation**: Scale, color, distribution
- **Runtime procedural textures**: NO PNG files - all textures generated algorithmically

### Grade 10 Requirements
- **Generative Crafting System**: 5-10 recipes auto-generated from material properties
- **Generative Animals**: Procedural creatures with varied size, speed, health, color, and temperament

## Seed-Based Reproducibility

Enter any seed value (number or text) in the start screen. The same seed will always generate the same world, ensuring reproducibility for testing and evaluation.

## Project Structure

```
src/
├── main.js              # Entry point
├── config.js            # All game constants
├── world/               # World generation
│   ├── WorldGen.js      # Chunk generation
│   ├── BiomeGenerator.js
│   ├── TerrainGenerator.js
│   └── CaveGenerator.js
├── blocks/              # Block system
│   ├── BlockRegistry.js
│   └── TextureGen.js    # Procedural textures
├── vegetation/          # Trees and plants
│   ├── LSystemTree.js
│   └── PlantGenerator.js
├── creatures/           # Animal system
│   └── AnimalGenerator.js
├── crafting/            # Crafting system
│   └── CraftingSystem.js
├── player/              # Player controls
│   ├── PlayerSetup.js
│   └── InputHandler.js
└── utils/               # Utilities
    ├── SimplexNoise.js
    ├── Random.js
    └── LSystem.js
```

## Technology Stack

- **Engine**: NOA voxel engine
- **Rendering**: Babylon.js
- **Build**: Vite
- **Hosting**: Vercel-ready

## Deployment

### Vercel
```bash
npm run build
# Deploy dist/ folder to Vercel
```

### itch.io
1. Run `npm run build`
2. Zip the `dist/` folder
3. Upload to itch.io as HTML game

## Technical Documentation

See [TECHNOTES.md](./TECHNOTES.md) for detailed algorithm descriptions.

## Author

UTM Game Design - Procedural Content Generation Course

## License

MIT
