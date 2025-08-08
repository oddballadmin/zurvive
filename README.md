# Zurvive

Over-the-top horde survival browser game prototype built with **pure TypeScript + HTML Canvas** (no frameworks). Fast iteration, compact architecture, eye candy via gradients, glow, additive particles & dynamic vignette.

## Features (Prototype)
- WASD movement, mouse aim + hold to fire
- Expanding waves of zombies spawning from screen edges
- Projectile collisions, hit flashes, blood-like particle bursts
- Particle & glow layering with `globalCompositeOperation` tricks
- Animated neon health bar & responsive HUD (kills / wave / fps)
- Smooth scalable canvas adapting to HiDPI (devicePixelRatio aware)

## Folder Structure
```
public/          Static assets & built JS
  index.html     Entry page
  styles.css     UI / aesthetic styling
src/             TypeScript source
  core/          Engine + input + tiny math helpers
  game/          Game orchestration & entities
```

## Getting Started
Install dependencies & launch dev environment (auto compile + live server):
```bash
npm install
npm run dev
```
Open (or it auto-opens) http://localhost:3000 (lite-server default). If port differs, check terminal output.

Build once:
```bash
npm run build
```

Just watch TypeScript (no server):
```bash
npm run watch
```

Serve production-ish build (simple static server after compile):
```bash
npm run serve
```

## Gameplay Ideas / Next Steps
- Power-ups (dash, shockwave, orbital drones)
- Weapon variety & rarity roll system
- Procedural map tiles & obstacles (avoid pathing through walls)
- Screen shake, chromatic aberration post-process pass
- Soft shadow / faux 2.5D lighting via multi-pass blurs
- Audio (positional SFX, adaptive music layers)
- Persistent meta progression (roguelite unlocks)

## Customization Tips
- Tune spawn logic in `src/game/game.ts` (wave size & interval decay)
- Adjust projectile fire rate (`Player.fireCooldown`)
- Add new enemy archetypes by subclassing base stats & behavior

## License
Prototype code © You. Feel free to adapt / extend.

---
"Just keep moving..." 🧟‍♂️
