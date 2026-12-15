# milkdrop-js

[**Open the visualizer**](https://colemundus.github.io/milkdrop-js/)

MilkDrop in a browser tab. Start with the demo signal, then click **Demo signal** to play a local audio file, use your microphone, or share audio from another tab where your browser supports it.

![Information Process3 by Altunenes and MilkDrop2077 playing alongside the preset gallery](screenshots/desktop.jpg)

Hover over a preset to watch it move while the current one keeps playing. Click to switch, or use the heart to keep a favorite. The gallery includes all 479 presets from the [MilkDrop 3 release](https://github.com/milkdrop2077/MilkDrop3/releases/tag/MilkDrop3), with 333 singles and 146 doubles. Open **Mix** to layer two of your own choices and save the result as a `.milk2` file.

## Watching

Click **Viz only** to hide the controls while keeping the browser window at its current size. Click the animation or press **Esc** to bring the controls back.

<img src="screenshots/viz-only.jpg" width="76%" alt="Ferrofluid Ball1 by MilkDrop2077 with the controls hidden"> <img src="screenshots/mobile.jpg" width="21.4%" alt="The gallery on a phone">

| Key | Action |
| --- | --- |
| ← / → | Previous or next preset |
| Space | Pick a random preset |
| L | Open the gallery |
| P | Pause or resume the animation |
| H | Toggle Viz only |
| F | Toggle fullscreen |
| C | Randomize colors |
| F9 | Mix two presets |
| F1 | Show keyboard shortcuts |

## Running locally

The complete player lives in [public](public). With Python 3 installed, run these commands and open [localhost:8733](http://localhost:8733/).

```sh
git clone https://github.com/ColeMundus/milkdrop-js.git
cd milkdrop-js
python3 serve.py
```

Use a browser with WebGL 2 and WebAssembly. Microphone and tab capture require HTTPS or localhost. Audio processing happens on your device.

## Working on presets

The [renderer](public/src/engine.js) uses Three.js for feedback and compositing. Web Audio supplies the waveform and frequency bands. Preset equations run as WebAssembly. You can edit equations in the player, but new HLSL shaders need the offline compiler. Some desktop presets and effects may look different or fail to load.

To rebuild the library, install Bun, Node.js, glslangValidator and SPIRV-Cross. Put your preset files in [public/presets](public/presets). Keep the local server running in another terminal for preview generation and tests.

```sh
bun install --frozen-lockfile
bunx playwright install chromium
bun run build
bun run previews
bun run test
```

The gallery tests expect the bundled collection and its starting order. The smoke test renders each preset in Chromium and reports WebGL errors and dark frames. GitHub Pages serves the root of the `gh-pages` branch, published from a committed checkout with `git subtree push --prefix public origin gh-pages`.

## Credits

An independent browser implementation inspired by Ryan Geiss's MilkDrop and [MilkDrop 3](https://github.com/milkdrop2077/MilkDrop3).

The browser translates 436 presets directly. The [remaining 43](interpretations.txt) rely on desktop effects that are missing from the readable preset code. They use browser approximations and show a warning icon in the gallery.

The [MilkDrop 3 release notice](public/LICENSE.txt) specifies personal use only and excludes commercial, professional and NFT use. Artist credits appear in the gallery and original preset files.

The renderer uses [Three.js](https://threejs.org/) and WebGL 2. Preset tooling includes milkdrop-preset-utils and a modified eel-wasm compiler. See [third-party notices](public/LICENSE.txt).
