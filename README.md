# Wiki3D

**An open 3D encyclopedia you can explore by touch.**

[**Open Wiki3D**](https://wiki3d.online/) · [Follow sound from a record to your ear](https://wiki3d.online/?section=gramophone&journey=needletoear#platter) · [Follow water from root to leaf](https://wiki3d.online/?section=roottip&journey=leafwater#hairs)

[![A canal lock raises and lowers a boat. Each pair of gates opens when the water levels on both sides match.](https://raw.githubusercontent.com/pshenok/Wiki3D/main/demo.gif)](https://wiki3d.online/?section=lockchamber#water)

**When will the gates open?** Watch the water on either side of each gate. [Try the interactive model](https://wiki3d.online/?section=lockchamber#water) to pause the cycle and rotate the lock.

## Explore the collection

<p>
  <img src="https://raw.githubusercontent.com/pshenok/Wiki3D/main/docs/covers/ear.webp" width="29%" alt="Ear cutaway">
  <img src="https://raw.githubusercontent.com/pshenok/Wiki3D/main/docs/covers/jellyfish.webp" width="14%" alt="Jellyfish">
  <img src="https://raw.githubusercontent.com/pshenok/Wiki3D/main/docs/covers/jet.webp" width="24%" alt="Turbofan cutaway">
  <img src="https://raw.githubusercontent.com/pshenok/Wiki3D/main/docs/covers/saturn.webp" width="28%" alt="Saturn and its rings">
</p>

<!-- catalog:start -->
Version 0.10.0 includes **622 interactive models, 2154 articles, 2030 two-way connections and 69 guided journeys**. [Browse the illustrated catalog](CATALOG.md) to find a topic and its source files.

| Subject | Models | Articles | Examples |
| --- | ---: | ---: | --- |
| Life science | 83 | 367 | Human body, Octopus, Worker honey bee |
| Space | 47 | 167 | Ceres, Kepler’s orbit, Titan |
| Earth science | 43 | 157 | Inside a geode, Water cycle, Barrier island |
| Engineering | 76 | 263 | Turbofan engine, Robotic arm, Suspension bridge |
| Physics | 33 | 111 | Ball in flight, Uniform circular motion, Balancing torques |
| Chemistry | 26 | 86 | Ethane rotation, Molecular handedness, Dichloroethene isomers |
| Mathematics | 37 | 124 | Helicoid, Hyperbolic paraboloid, Napkin ring paradox |
| Architecture | 48 | 155 | Pantheon dome, Mongolian ger, Great Pyramid |
| Computing | 27 | 87 | RGB pixels, Rule 90, Binary search |
| Electronics | 16 | 48 | Resistor color code, Parallel-plate capacitor, Step-down transformer |
| Musical instruments | 27 | 84 | Piano action, Frame harp, Panpipes |
| Inventions | 27 | 84 | Sundial, Laminated padlock, Rotary telephone |
| Wildlife | 47 | 157 | Tufted owl, Flamingo, American white pelican |
| Prehistoric life | 12 | 36 | Stegosaurus, Triceratops, Ankylosaurus |
| Hand tools | 17 | 51 | Claw hammer, Bit brace, Sliding bevel |
| Weather | 21 | 63 | Aurora, Lake-effect snow, Mountain waves |
| Transport | 35 | 114 | Hot-air balloon, Airship, Container ship |
<!-- catalog:end -->

**Explore** opens a searchable grid or list. Choose a subject or type a name, a formula or a part. For example, search for **nucleus** to compare an animal cell, a comet and a plant cell. You can also ask **How does a canal lock work?** or **What is a solar eclipse?** to find the matching model. Use the subject menu at the end of the filter row to see the whole collection. **Surprise me** stays in the selected subject and favors models outside your recent history.

**Journeys** connects individual parts across models. Filter by subject or progress to find a question you would like to explore. Follow the prompts and try a short question at the end. Hints explain each answer. Resume from the last stop on this device, or replay a completed journey.

Open **View stops** on a catalog card or select the journey title while reading. Choose **Copy journey from start** to share the first stop. From the second stop onward, **Copy link to this stop** shares your current place instead.

The first edition is in English. We welcome corrections, connections between subjects, translations and new scenes. See [CONTRIBUTING.md](CONTRIBUTING.md) for a first change that takes only a few lines.

## Run locally

Serve the static files from the repository root with Python 3.

```sh
python3 -m http.server 8000 --directory docs --bind 127.0.0.1
```

Open [Wiki3D](http://127.0.0.1:8000/), [Lungs](http://127.0.0.1:8000/?section=human#lungs), [How we hear](http://127.0.0.1:8000/?section=speaker&journey=hearing#cone) or [all journeys](http://127.0.0.1:8000/?view=journeys). ES modules and model loading require HTTP. The checkout runs as supplied, without a package install, account or API key. After editing articles or the registry, run `npm run catalog` to refresh the English bundle, README totals and illustrated catalog.

Use drag to rotate, wheel or pinch to zoom, and Shift-drag or two fingers to move. Press **/** for global search, **0** to reset the camera, **Esc** to close an article. With the model focused, use **Shift + arrow keys** to pan and **Space** to toggle playback or rotation. Save a topic or individual article with the bookmark icon. **Recent** remembers the latest page for each of the last 60 topics. Bookmarks, journey progress, layout preferences and history stay in this browser. Clear history from Recent. On models with a **Step** button, press **.** (period) while the model has focus to pause and advance one step. **Copy article link** opens the same detail on another device without including your journey progress.

## Run checks

Run `npm test` with Node.js 22 or newer. No dependency installation is needed. You can also run the checks separately.

- `node tools/compile.mjs --check` verifies that the bundled English articles match their editable sources.
- `node tests/check.mjs` decodes both anatomical models, checks previews, search, article links, journey steps and quiz data, then tests scene cameras and targets at three aspect ratios.
- `node tests/mechanics.mjs` checks 11 mechanisms at 97 points in time each, including gear ratios, linkage lengths and hydraulic displacement.
- `node tests/transmission.mjs` tests nine moving assemblies at 201 instants each, from a robotic arm to a locomotive.
- `node tests/demonstrations.mjs` checks the equal areas swept by an orbit, transit timing, spring energy, cellular automaton tiles and binary search steps.
- `node tests/kinetics.mjs` checks trajectories, force geometry, momentum, pulse interference and seismic motion at 201 instants.
- `node tests/exhibits.mjs` verifies rolling curves, cross sections, gas laws, graph and tree orders, selection sort and logic circuits.
- `node tests/fieldwork.mjs` checks orbital paths, groundwater and fault diagrams, lock gate timing, sound propagation and guard cell motion.
- `node tests/algorithms.mjs` checks seven discrete demonstrations, geodesic meshes, Viviani’s theorem, molecular geometry and picking during playback.
- `node tests/electrical.mjs` checks electrical responses and gear ratios against independent calculations.
- `node tests/anchors.mjs` projects article anchors into overview and detail cameras at four aspect ratios and seven playback times.
- `node tools/catalog.mjs --check` compares this page and the illustrated index with the live registry.

The checks run offline. They validate reference URL syntax. Contributors should also open each reference and confirm that it supports the claim.

## Publish

Upload the contents of this repository to GitHub. Under **Settings → Pages** choose **Deploy from a branch**, select your publishing branch and the **/docs** folder, then save. The site uses relative paths so a repository subdirectory works. Other static hosts can serve the same `docs/` directory directly. See [GitHub Pages publishing sources](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site).

## Project map

- `docs/topics.js` defines the subjects, topics, featured items and connections. Preview images live in `docs/covers/`.
- `docs/library.js` and `docs/library.css` provide discovery, search, history and bookmarks. Catalog pages show 20 items at a time.
- `docs/journeys.js` lists each route and manages local progress. Its prompts and quizzes live in `docs/locales/en/journeys.js`.
- `docs/app.js`, `docs/sections.js` and `docs/locale.js` handle articles, navigation, model loading and localization.
- `docs/locales/en/` contains English interface copy and articles. Sources and local related IDs live with each article.
- `docs/viewer.js` displays the scene modules in `docs/<topic>/index.js` with Three.js. Software rendering is available on devices without WebGL 2.
- `docs/human.js`, `renderer.js`, `software.js`, `model.js` and the two binary meshes power the anatomy viewer. The release includes the packed meshes used by the viewer. See [model format](MODEL.md) for decoding and upstream assets.

## Scope and credits

This is an early educational prototype. Architectural models are schematic reconstructions. Weather diagrams emphasize selected flows and exaggerate some heights. Animal models illustrate a few visible structures and simplify motion. In Human body, choose **Male** or **Female** to change the five layers and In body views. Choose **Pelvis** to compare selected organs from the same angle. The adult references are scaled to the same height. Shared close-ups and motion lessons use the original teaching meshes. The heartbeat is illustrative. In the Solar System, orbital periods have real relative lengths, while planet sizes, distances, spins, starting positions and orbit shapes are simplified. Molecular models use separate display scales. Engine timing is illustrative and the cam drives are omitted. The separate Saturn scene shows three selected moons with illustrative motion. The cutaways, biological structures, transmissions and idealized collisions are teaching models. The CPU fallback simplifies shading and some shapes.

The initial implementation and draft articles were developed with assistance from OpenAI Codex. Scientific corrections and expert review are welcome. Wiki3D is an independent project.

Original code is available under [MIT](LICENSE), original article text, journey text and all topic covers except the human body under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) and the combined anatomical model and its renders under [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/). Review [credits and asset licenses](CREDITS.md) before reusing or distributing individual files.
