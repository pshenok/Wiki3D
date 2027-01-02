# Contributing to Wiki3D

The shortest path into the project is a single correction, a link between two existing subjects or one translated article. Work in a fork and open a pull request, or open an issue if you prefer to write prose.

## A first change

1. Pick a model and open its article. Copy its address.
2. Find the record in `docs/locales/en/<section>.js`. For example, the lungs are in `human.js` under `lungs`.
3. Explain something the reader can see. Write original text and cite a reliable primary or educational source. Keep the ID stable so existing bookmarks continue to work.
4. Run `npm run catalog` and `npm test` from the repository root. Include updated generated files in your patch. Preview your changes with the command in [README.md](README.md).
5. In your pull request, describe what changed, why, the source and what you tested. Include an image for visual changes if possible.

## Link two subjects

Local links live in each article’s `related` array. Connections across subjects live in `bridges` in `docs/topics.js`. Add one pair of existing IDs, for example `['human/bronchi','molecules/oxygen']`. Both directions are created automatically. Explain in the pull request how a reader benefits from following the link.

## Add a journey

1. Choose one question that connects two or more existing models. Open each target article and check that a reader can see the detail you mention.
2. In `docs/journeys.js`, add a unique permanent ID to `itineraries`. Use one topic ID for the cover followed by distinct `topic/article` pairs in order. The first entry after the cover is the starting point.
3. Add the same ID to `docs/locales/en/journeys.js`. Follow `vision` for the title, short description, one prompt per stop, and a three-choice question. Use a zero-based correct answer index and an explanation for every answer.
4. Regenerate the index with `npm run catalog`. Check each link, including one midway through the journey. Close and reopen the page to test resume, then try both an incorrect and a correct choice. Avoid changing existing IDs so saved progress continues to work.

## Start a translation

English is the base language. Missing entries fall back to English. A useful first contribution can be a patch to a single article. Agree on the language code in an issue and create `docs/locales/<code>/index.js`. A partial Spanish example would look like this.

```js
export const ui = {
  search: 'Buscar en Wiki3D',
  human: { tab: 'Cuerpo humano', compact: 'Cuerpo', title: 'Cuerpo humano', field: 'Anatomía' }
}
export const molecules = {
  water: { name: 'Agua', subtitle: 'H₂O · Angular' }
}
```

Register the module in the `languages` object in `docs/locale.js` alongside English.

```js
es: { name: 'Español', load: () => import('./locales/es/index.js') }
```

A language selector appears when a second language is registered. To preview the example, open `/?section=molecules&lang=es#water` on your local server. Keep IDs, related arrays, URLs, formulas, units and source names intact. Translate whole arrays such as `tips` together. Check narrow layouts and mark partial translations in your pull request. Do not add machine-generated translations without a fluent review.

## Add a 3D section

Use `docs/molecules/index.js` as a reference. The shared viewer supplies camera controls, selection, playback and labels. The human body has a separate viewer because it needs layers and a compressed anatomical model.

1. Choose a permanent, lowercase topic ID, for example `canyon`. Add `docs/canyon/index.js` with a `create()` function. Import Three.js from `../lib/three.module.min.js`. The scene is loaded when a reader opens that topic.
2. Put the articles in `docs/locales/en/canyon.js` as a named export called `articles`. The exporter reads the topic registry and bundles each topic automatically. Keep this file JSON-compatible.
3. In `docs/locales/en/discover.js` add a `canyon` record to `newTopics` with a `title`, `field`, a short `note` about scientific simplifications and search `keywords`. Reuse an existing subject whenever possible. New subjects need a label in `discover.filters` and can have an icon in the `glyphs` map in `docs/library.js`.
4. In `docs/topics.js` add `canyon: ['earth','Globe','#235778']` to `topics`. The three values are the subject ID, an icon from `docs/icons.js` and a background tint. Supply a centered transparent WebP preview at `docs/covers/canyon.webp`. Cards and search results share it. To feature a topic, add its ID to `featured` and a short description to `discover.featureText`.
5. Add a pair of article IDs to `bridges` in `docs/topics.js` to connect the topic to another one. Try both directions, open the topic from its card, search for an article and test an article URL on a phone and a laptop. The global navigation stays the same as topics are added.
6. Include provenance and terms for local assets in CREDITS.md. The generic CPU renderer supports simple meshes with normals and colors. Custom shaders may need a software alternative.

### Preview and index

For a standard mesh scene, run `node tools/cover.mjs canyon` with ImageMagick 7 available as `magick`. The script writes the WebP file in `docs/covers/` using the bundled software renderer. Set an optional preset in the script to choose the camera aspect ratio, animation time in seconds and maximum output dimension. Custom scenes may need a hand-rendered preview. The human body and Solar System have separate rendering requirements.

Run `npm run catalog` after changing articles, topics or journeys. It updates the English bundle in `docs/locales/en/index.js`, the figures in the README and [CATALOG.md](CATALOG.md). Always edit the individual article sources. If the generated bundle conflicts in a merge, resolve the source changes first and regenerate it. Run `npm test` before submitting.

`docs/lib/forms.js` offers a responsive `collection` helper for comparing several specimens. Use `docs/lib/exhibit.js` for a single scene with several detail cameras. See `docs/orbitals/index.js` and `docs/rgb/index.js` respectively.

Run `node tools/portrait.mjs led squid` with your topic IDs to render 320-pixel overviews and close-ups in software and sample article selection by ray casting. This optional check assumes an overview with clear margins and visible targets. A missed sample calls for a visual inspection, since a detail may require a different rotation. Also check controls and text in a browser.

### Scene contract

| Field | Behavior |
| --- | --- |
| `root` | A Three.js group in a Y-up world. |
| `targets` | Object mapping every local article ID to a pickable mesh or group. Set `userData.anchor` to a local point for an off-center label. |
| `update(t, id, aspect)` | Apply absolute playback time in seconds. An empty ID selects the overview. Aspect is viewport width / height. |
| `view(id, aspect)` | Return `{center:[x,y,z], span, yaw, pitch}`. Span is the visible length along the shorter screen axis. Angles use radians, looking from +Z at zero. |
| `interval` | Optional. The number of seconds per discrete state. A positive value enables the Step button. |
| `light` | Optional. Set to false if the module supplies its own lighting. |

Each article needs `name`, `subtitle`, `body` (paragraphs separated by two line breaks), `source`, `url` and `related`. Article text is plain text. Use an HTTPS source. Keep keys lowercase, starting with a letter. Avoid markup and executable content in text fields. Code and content enter the application through reviewed changes.

## Before review

Check article focus, reset, pause, search, keyboard navigation and small screens. Open a direct link after a reload. Confirm the sources support the text and give credit for every asset. Never include access tokens, personal conversations, analytics or private deployment details. Explain any third-party restrictions before adding material. Original code contributions are under MIT, original articles and journey text under CC BY 4.0, and changes to the anatomy model under CC BY-SA 4.0. See [CREDITS.md](CREDITS.md).

### Two-minute keyboard check

Start the [local preview](README.md#run-locally) and open [Electric guitar](http://127.0.0.1:8000/?section=electricguitar). Use only the keyboard.

1. From the overview, press **Tab** until a cyan outline surrounds the model. If you opened [Steel strings](http://127.0.0.1:8000/?section=electricguitar#strings) directly, press **Esc** instead to focus the model.
2. If playback is paused, press **Space** to start it. Press **Space** to pause, then **.** (period) to advance one step. Playback should stay paused. Press **Right Arrow** to rotate the view.
3. Tab to **Steel strings** and press **Enter**. Press **Tab** twice to move through **Open string** to **12th fret**. The cyan outline should follow the buttons.
4. Press **Right Arrow** again. The view and fret selection should stay put. Press **Enter** to select **12th fret**.
5. Press **Esc** to return to the overview with **Steel strings** focused. Press **/** to open search with the cursor in the search field, then **Esc** to close it.
