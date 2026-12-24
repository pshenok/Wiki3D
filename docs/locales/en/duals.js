export const articles = {
  "cube": {
    "name": "Outer cube",
    "subtitle": "Eight vertices and six faces",
    "body": "Choose any pale corner. Three square faces meet there. Locate the red point at the center of each of those faces and see how the three red points form a triangle.\n\nRepeat the process at each corner of the cube. The eight corners correspond to the eight triangular faces of the inner solid.",
    "source": "MathWorld · Dual polyhedron",
    "url": "https://mathworld.wolfram.com/DualPolyhedron.html",
    "related": [
      "centers",
      "edges"
    ]
  },
  "centers": {
    "name": "Face centers",
    "subtitle": "Six new vertices",
    "body": "Find a red point on each of the six square faces. Connect two points whenever their faces share an edge. Each red point now has four neighbors, one across each side of its original square.\n\nThe resulting solid is a regular octahedron. Its six vertices come from the six cube faces. If you repeat the construction on the octahedron, you get a smaller cube.",
    "source": "MathWorld · Dual polyhedron",
    "url": "https://mathworld.wolfram.com/DualPolyhedron.html",
    "related": [
      "cube",
      "edges"
    ]
  },
  "edges": {
    "name": "Paired edges",
    "subtitle": "One edge for each shared boundary",
    "body": "Start at the gold edge of the cube. Two square faces meet along it. Their centers are the ends of the shorter gold edge of the octahedron.\n\nThe dotted line connects the midpoints of this pair. Rotate the model to see that the two edges run in perpendicular directions at different depths. Both solids have twelve edges, paired in this way.",
    "source": "MathWorld · Dual polyhedron",
    "url": "https://mathworld.wolfram.com/DualPolyhedron.html",
    "related": [
      "cube",
      "centers"
    ]
  }
}
