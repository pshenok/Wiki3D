export const articles = {
  "seed": {
    "name": "Starting cell",
    "subtitle": "One bit lights the board",
    "body": "Look at the single gold tile at the top. That tile is on and all other positions in its row are off. The next row records what happens after one tick of the clock.\n\nEvery position updates simultaneously, using only the previous row. The model keeps earlier rows in place so you can read the entire history from top to bottom.",
    "source": "Wolfram MathWorld · Rule 90",
    "url": "https://mathworld.wolfram.com/Rule90.html",
    "related": [
      "xor",
      "pattern"
    ]
  },
  "xor": {
    "name": "Neighbor rule",
    "subtitle": "Compare the two diagonals",
    "body": "Choose a tile and look one row above, one place to its left and one place to its right. If exactly one of those two cells is on, the chosen tile lights up. A missing neighbor counts as zero.\n\nThis is exclusive OR, also written XOR. Notice the dark cell directly below the first gold tile. The cell immediately above a position plays no part in this particular rule.",
    "source": "Wolfram MathWorld · Rule 90",
    "url": "https://mathworld.wolfram.com/Rule90.html",
    "related": [
      "seed",
      "pattern"
    ]
  },
  "pattern": {
    "name": "Repeating triangles",
    "subtitle": "A pattern across scales",
    "body": "Wait for the lowest row to light up. Look for a pair of smaller triangles underneath the top triangle. Each smaller triangle contains a similar arrangement of its own.\n\nThe same pattern appears if you color the odd entries of Pascal’s triangle and leave the even entries blank. A sum is odd precisely when one of its two inputs is odd and the other even.",
    "source": "Wolfram MathWorld · Rule 90",
    "url": "https://mathworld.wolfram.com/Rule90.html",
    "related": [
      "seed",
      "xor"
    ]
  }
}
