export const articles = {
  "tetrix": {
    "name": "Sierpiński tetrahedron",
    "subtitle": "Four copies at every step",
    "body": "Pick one of the four outer tips. A smaller version of the whole form sits there. Each step keeps four tetrahedra with half the previous edge length.\n\nAfter three steps, the model has 4 × 4 × 4 = 64 small tetrahedra. Rotate it to see the openings between them.",
    "source": "MathWorld · Tetrix",
    "url": "https://mathworld.wolfram.com/Tetrix.html",
    "related": [
      "carpet",
      "sponge"
    ]
  },
  "carpet": {
    "name": "Sierpiński carpet",
    "subtitle": "A square with repeating holes",
    "body": "Look at the large opening in the middle. Start with a square divided into nine equal squares and remove the center. Repeat on each of the eight squares that remain.\n\nAfter two steps there are 64 small squares. The thin edge gives the flat pattern enough thickness to see it from the side.",
    "source": "MathWorld · Sierpiński Carpet",
    "url": "https://mathworld.wolfram.com/SierpinskiCarpet.html",
    "related": [
      "sponge",
      "tetrix"
    ]
  },
  "sponge": {
    "name": "Menger sponge",
    "subtitle": "A network of tunnels",
    "body": "Imagine cutting a cube into 27 smaller cubes. Remove the central cube and the one at the center of each face. This leaves 20 cubes around three intersecting tunnels.\n\nRepeat the same cut in all 20 cubes. This model stops there, with 400 small cubes. Look straight through a face to compare it with the square carpet.",
    "source": "MathWorld · Menger Sponge",
    "url": "https://mathworld.wolfram.com/MengerSponge.html",
    "related": [
      "tetrix",
      "carpet"
    ]
  }
}
