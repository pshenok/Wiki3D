# Anatomy mesh format

`docs/model.js` exports `meshes`, a keyed set of mesh descriptors. A descriptor stores the article ID, layer, material settings and axis-aligned bounds in meters. Multiple meshes can point to one article.

`bytes` describes a slice of `model.bin`. `lite` describes the corresponding slice of `lite.bin`, which the viewer can use during motion. Both descriptors have the form `[offset, vertexBytes, indexBytes, vertexCount, indexCount]`. Offsets and sizes are in bytes. Each compressed vertex buffer is followed immediately by its compressed triangle indices.

Use the bundled MeshoptDecoder after awaiting `MeshoptDecoder.ready`. The decoder writes a 12-byte vertex stride and two-byte unsigned indices. Positions are signed 16-bit little-endian values at byte offsets 0, 2 and 4. Divide by 36000 and add 0.86 to Y. Normals are signed bytes at offsets 6, 7 and 8 divided by 127. The shading factor is byte 9 divided by 255. The final two bytes are padding.

The decoding loop in `docs/renderer.js` and the buffer tests in `tests/check.mjs` are executable examples. The editable upstream meshes are linked in [CREDITS.md](CREDITS.md). This distribution contains the runtime model data and decoding code. It does not include a pipeline for rebuilding the anatomical assets from the upstream scans.
