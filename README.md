# Tornado Disasters

Multiplayer-ready browser game where you **are** the tornado. Built with [Three.js](https://threejs.org/).

**Play:** [https://masaya-heywood.github.io/tornado-disasters/](https://masaya-heywood.github.io/tornado-disasters/)

## Prototype (v0.1)

Single-player for now — architecture keeps tornado state (`x, z, radius, power`) and building IDs separate from local debris visuals so multiplayer can be added later without syncing every plank.

### Controls

| Platform | Steer | Boost |
| --- | --- | --- |
| Desktop | WASD / arrow keys | Shift |
| Mobile | Virtual thumbstick | — |

### Power theme: **Updraft Cells**

Tornadoes are fed by **warm, moist unstable air** rising in supercell updrafts — not by wreckage. Glowing cyan **Updraft Cells** are collectible pockets of that energy. Destroying buildings *costs* power (ripping structures takes work), idle/movement drains power, and **cloud-seeder jets** spray your funnel to starve it. You must hunt updrafts to stay alive and grow.

### Features

- Procedural multi-shell funnel + dust skirt over a stormy farm/town map
- Destructible houses, barns, and silos with debris pulled into the vortex
- Power meter, EF-scale size feedback, lose/restart when power hits zero
- Cloud-seeder jet enemies
- Mobile + desktop web

## Develop

```bash
npm install
npm run dev
```

## Build for GitHub Pages

Pages serves from the **main branch root**. `npm run build` compiles with relative asset paths (`base: './'`) and syncs `dist/` into the repo root (`index.html` + `assets/`).

```bash
npm install
npm run build
```

## Suggested next steps

- Friend-code lobbies (PartyKit / Colyseus) syncing tornado state + building destruction events only
- Staged fracture kits and pooled Rapier bodies for heavier destruction
- Audio (wind roar, wood crack, jet pass)
- Lightning-linked bloom and optional WebGPU debris compute
