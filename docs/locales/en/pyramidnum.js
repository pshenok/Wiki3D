export const articles = {
  "base": {
    "name": "Triangular base",
    "subtitle": "Counting rows",
    "body": "Look down on the blue layer. Its rows contain one, two, three, four, five and six beads. Together they make the sixth triangular number, 21.\n\nTwo copies of that arrangement can be fitted into a rectangle of six rows and seven columns. This gives the general count of n times n plus one, divided by two.",
    "source": "Wolfram MathWorld · Tetrahedral Number",
    "url": "https://mathworld.wolfram.com/TetrahedralNumber.html",
    "related": [
      "stack",
      "apex"
    ]
  },
  "stack": {
    "name": "Successive layers",
    "subtitle": "Adding triangles",
    "body": "Wait for the layers to separate. From the bottom up the counts are 21, 15, 10, 6, 3 and 1. Each layer loses one row compared with the previous layer.\n\nAdd these triangular numbers and you obtain 56. Adding another base of 28 beads would produce the next tetrahedral number, 84.",
    "source": "Wolfram MathWorld · Tetrahedral Number",
    "url": "https://mathworld.wolfram.com/TetrahedralNumber.html",
    "related": [
      "base",
      "apex"
    ]
  },
  "apex": {
    "name": "Top bead",
    "subtitle": "Four corners",
    "body": "The single gold bead marks one corner of the pyramid. The other three are at the ends of the triangle below. Look for three sloping lines of beads joining them to the top.\n\nCount from the apex downward. The first few partial stacks contain 1, 4, 10 and 20 beads. Each new stack has the same basic shape with one more bead along every edge.",
    "source": "Wolfram MathWorld · Tetrahedral Number",
    "url": "https://mathworld.wolfram.com/TetrahedralNumber.html",
    "related": [
      "base",
      "stack"
    ]
  }
}
