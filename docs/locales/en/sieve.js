export const articles = {
  "gap": {
    "name": "First opening",
    "subtitle": "Four triangles become three",
    "body": "Join the midpoints of the three sides of an equilateral triangle. The lines create four triangles of equal size. Leaving out the inverted center produces the first opening.\n\nThe surviving triangles have half the original side length. Each occupies a quarter of the starting area, so the first stage keeps three quarters.",
    "source": "Wolfram MathWorld · Sierpiński Sieve",
    "url": "https://mathworld.wolfram.com/SierpinskiSieve.html",
    "related": [
      "repeat",
      "limit"
    ]
  },
  "repeat": {
    "name": "Second round",
    "subtitle": "A copy in each corner",
    "body": "Look inside each of the three corners. A new opening now appears in every one. The earlier central opening remains the largest.\n\nThere are nine small triangles, each one quarter of the original side length. Their combined face area is nine sixteenths of the original. The shallow extrusion makes their edges visible from the side.",
    "source": "Wolfram MathWorld · Sierpiński Sieve",
    "url": "https://mathworld.wolfram.com/SierpinskiSieve.html",
    "related": [
      "gap",
      "limit"
    ]
  },
  "limit": {
    "name": "Fourth round",
    "subtitle": "What happens in the limit?",
    "body": "Pick a cluster of three tiny triangles. Step back to see three such clusters form a larger one. Four subdivisions leave 81 triangular faces with side lengths one sixteenth of the starting size.\n\nEach round multiplies the remaining area by three quarters. Continuing indefinitely drives that area toward zero, although the outer edges survive every round.",
    "source": "Wolfram MathWorld · Sierpiński Sieve",
    "url": "https://mathworld.wolfram.com/SierpinskiSieve.html",
    "related": [
      "gap",
      "repeat"
    ]
  }
}
