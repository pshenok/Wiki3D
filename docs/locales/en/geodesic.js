export const articles = {
  "seed": {
    "name": "Starting icosahedron",
    "subtitle": "Twenty triangular panels",
    "body": "Find one gold joint and count the five struts that meet there. Every vertex of the original regular icosahedron has this property.\n\nIts twelve vertices already lie on a common sphere. Large triangular faces, however, leave long straight edges between those points.",
    "source": "Wolfram MathWorld · Geodesic Dome",
    "url": "https://mathworld.wolfram.com/GeodesicDome.html",
    "related": [
      "split",
      "project"
    ]
  },
  "split": {
    "name": "Frequency two",
    "subtitle": "A new joint on each edge",
    "body": "Imagine marking each old edge halfway along. Connecting those marks splits every triangular face into four, making 80 triangles in total.\n\nMove the new joints outward along rays from the center until they reach the sphere. This makes the frame rounder without bending a strut.",
    "source": "Wolfram MathWorld · Geodesic Dome",
    "url": "https://mathworld.wolfram.com/GeodesicDome.html",
    "related": [
      "seed",
      "project"
    ]
  },
  "project": {
    "name": "Frequency three",
    "subtitle": "A finer triangular shell",
    "body": "The original edges now have three divisions each. Nine small triangles replace each of the twenty original faces, giving 180 in all.\n\nThe new vertices sit on the same sphere. The straight struts between them run inside its surface, while an arc on the sphere would curve outward.",
    "source": "Wolfram MathWorld · Geodesic Dome",
    "url": "https://mathworld.wolfram.com/GeodesicDome.html",
    "related": [
      "seed",
      "split"
    ]
  }
}
