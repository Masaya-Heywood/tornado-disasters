# Heralds — The Second Garden

[Play the Tornado Disasters prototype on GitHub Pages](https://masaya-heywood.github.io/tornado-disasters/) · v0.2 · Three.js / WebGL 2

A procession in the wheat fields summons a storm. You are that storm. Peel the roofs off barns, hold the funnel over their exposed rafters to bring down the walls, and leave a trail of black glass. Each building you reclaim grows your storm. There are 100 in the valley.

## Play

Choose **Play solo** for an immediate touchdown. Try **Rupture** at the first crossroads: it flings debris out of orbit and sends a shockwave through the nearest buildings. It recharges in six seconds. Dodge the seeding jet’s pale trail or your storm will briefly lose speed and the ability to cast Rupture.

| Action | Keyboard and mouse | Touch |
| --- | --- | --- |
| Steer | WASD or arrow keys | Drag the stick |
| Surge | Hold Shift | Hold Surge |
| Rupture | Space | Tap Rupture |
| Orbit / zoom | Drag / scroll | Drag / pinch |
| Menu | Esc | Tap pause |

Press **C** to recenter the camera and **H** to hide or restore the HUD. Settings includes graphics presets, volume, and reduced flashes and camera shake. The game honors the browser’s reduced-motion preference on first launch.

### Play with friends

Choose **Multiplayer → Host a room**. Click the six-character code to copy an invite link, or send the code to up to three friends. They can open the link and press **Join**, or enter the code in Multiplayer. Keep the host tab open. The room stays live in the menu; only the host can reset the valley.

PeerJS is loaded only for multiplayer. The host relays storm positions, bursts and building damage over WebRTC. Late joiners see the current state of each structure. Debris, tracks, sound and jet passes are simulated locally. Rooms are for trusted friends: peers can see one another’s IP addresses. Some networks block peer connections.

## Develop and publish

Use Node.js 22.12+ and a browser with hardware acceleration. Edit `app/`, not the generated files at the repository root.

```bash
npm ci
npm run dev     # Vite development server
npm test        # simulation, terrain scars and room synchronization
npm run build   # bundle the client and sync the GitHub Pages files
npm run preview # serve the production build locally
```

GitHub Pages serves `main` at `/`. The build uses relative asset paths so it also works at `/tornado-disasters/`. `scripts/sync-pages.js` replaces the root `index.html` and `assets/` with the contents of `dist/`, including library and font licenses. Keep those files together with `.nojekyll` when publishing.

### Optional: change the art

The sky, weather noise, tree atlas and title foil are baked into `app/src/art/`. Neither the game nor the normal build needs the tools below. To edit the textures, use a Python environment with Pillow, NumPy and SciPy. The distant sky also uses a C++17 compiler with OpenMP:

```bash
g++ -std=c++17 -O3 -ffast-math -march=native -fopenmp scripts/art/clouds.cpp -o /tmp/heralds-clouds
/tmp/heralds-clouds > /tmp/heralds-sky.ppm
python3 scripts/art/bake.py --sky /tmp/heralds-sky.ppm
```

Omit `--sky` to regenerate just the other textures. Use `--output <directory>` to compare a bake without replacing the originals. The moving cloud bank and branching funnels are rendered live in `Rite.js`, `Vortex.js` and `vortex.frag`.
