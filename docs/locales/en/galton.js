export const articles = {
  "pegs": {
    "name": "Peg rows",
    "subtitle": "Seven decisions between the top and bottom",
    "body": "The first row has one peg. Each row below has one more, and its pegs sit beneath the gaps in the previous row.\n\nThe ideal model gives a ball equal chances of moving left or right at each peg, independently of earlier turns. A real board can favor one side if the pegs or starting positions are uneven.",
    "source": "MathWorld · Galton Board",
    "url": "https://mathworld.wolfram.com/GaltonBoard.html",
    "related": [
      "path",
      "distribution"
    ]
  },
  "path": {
    "name": "A single path",
    "subtitle": "The order of the turns",
    "body": "Follow the yellow ball. Orange pegs mark the route it has taken. Count how often it turns right before reaching a slot.\n\nSeven binary choices give 2⁷ = 128 possible routes. The animation cycles through all of them in a fixed order. Its curved paths illustrate the choices and simplify the collisions.",
    "source": "MathWorld · Galton Board",
    "url": "https://mathworld.wolfram.com/GaltonBoard.html",
    "related": [
      "bins",
      "pegs"
    ]
  },
  "bins": {
    "name": "Eight bins",
    "subtitle": "Only the number of right turns matters",
    "body": "Look for a yellow mark at the base of the landing slot. Starting with zero on the left, the slot number equals the number of right turns.\n\nOne right turn followed by one left ends at the same horizontal position as one left followed by one right. Many different routes can therefore share a destination.",
    "source": "MathWorld · Galton Board",
    "url": "https://mathworld.wolfram.com/GaltonBoard.html",
    "related": [
      "distribution",
      "path"
    ]
  },
  "distribution": {
    "name": "Binomial distribution",
    "subtitle": "Why the center bars are tallest",
    "body": "The fixed bars show the ideal probability of each destination. Each outer slot can be reached in just one way, by turning the same way every time.\n\nEach of the two middle slots can be reached by 35 different routes out of 128. The eight route counts are the entries of row seven in Pascal’s triangle.",
    "source": "MathWorld · Binomial Distribution",
    "url": "https://mathworld.wolfram.com/BinomialDistribution.html",
    "related": [
      "pegs",
      "bins"
    ]
  }
}
