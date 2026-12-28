# Anatomy mesh format

`docs/model.js` exports `meshes`, a keyed set of mesh descriptors. A descriptor stores the article ID, layer, material settings and axis-aligned bounds in meters. Multiple meshes can point to one article.

`bytes` describes a slice of `model.bin`. `lite` describes the corresponding slice of `lite.bin`, which the viewer can use during motion. Both descriptors have the form `[offset, vertexBytes, indexBytes, vertexCount, indexCount]`. Offsets and sizes are in bytes. Each compressed vertex buffer is followed immediately by its compressed triangle indices.

Use the bundled MeshoptDecoder after awaiting `MeshoptDecoder.ready`. The decoder writes a 12-byte vertex stride and two-byte unsigned indices. Positions are signed 16-bit little-endian values at byte offsets 0, 2 and 4. Divide by 36000 and add 0.86 to Y. Normals are signed bytes at offsets 6, 7 and 8 divided by 127. The shading factor is byte 9 divided by 255. The final two bytes are padding.

The decoding loop in `docs/renderer.js` and the buffer tests in `tests/check.mjs` are executable examples. The editable upstream meshes are linked in [CREDITS.md](CREDITS.md). This distribution contains the runtime model data and decoding code. It does not include a pipeline for rebuilding the anatomical assets from the upstream scans.

## Adult reference layers

The two additional buffers use the same vertex and index layout. The records in `docs/reference-data.js` describe selected female meshes and the prostate. The prostate mesh is embedded as base64 in that module to avoid an extra request during startup. The credits link to an identical standalone copy in `prostate.bin`. The viewer fetches the female mesh buffer on demand. The references are aligned to the same display height for comparison. Their dimensions are illustrative. Shared anatomical lessons retain the original coordinate system for the animation paths and joint pivots.

The source groups both fallopian tubes in one mesh. After simplification, the build separates its triangles by side for individual close-ups. It rejects triangles crossing the midline.

**Follow an egg** shows one example of the [route through a fallopian tube](https://www.cancer.gov/publications/dictionaries/cancer-terms/def/fallopian-tube). The animation uses the left side of the female reference. The enlarged marker follows a path sampled from this mesh. Its size and travel time are illustrative. Rotate the paused model to see the bend above the ovary.

The software renderer requests `female-lite.bin` at low priority when it first displays a large female scene. With browser data saving enabled, it waits for movement. If the background request fails, movement triggers one retry. Each optional `motion` record holds the byte offset, retained vertex count, compressed index byte length and index count. A little-endian 16-bit lookup selects the original decoded vertices, followed by meshoptimizer indices. WebGL, picking, stationary views and isolated organs retain the full reference. The preview is optional if the download fails.

To rebuild only these additions, use Node 22 or newer and make `meshoptimizer@0.24.0` available to the build script. Supply the two GLBs from the revision linked in [CREDITS.md](CREDITS.md) in male, female order.

```sh
node tools/anatomy-reference.mjs path/to/anatomy-male.glb path/to/anatomy-female.glb
```
