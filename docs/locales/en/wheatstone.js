export const articles = {
  "reference": {
    "name": "Reference divider",
    "subtitle": "Set a halfway voltage",
    "body": "The two equal resistors on the left form a branch between the supply terminals. Each drops half the applied voltage, putting the silver midpoint halfway between the supply potentials.\n\nThe meter compares this midpoint with the matching point on the right. A change in their difference can be easier to spot than a small change in one large voltage.",
    "source": "University of Maryland · Wheatstone bridge",
    "url": "https://www.grace.umd.edu/~toh/ElectroSim/Wheatstone.html",
    "related": [
      "variable",
      "null"
    ]
  },
  "variable": {
    "name": "Adjustable arm",
    "subtitle": "Move one midpoint",
    "body": "The white marker identifies the lower-right resistor. Step through the three settings while watching the meter. Increasing this resistance makes the lower part of the divider take a larger share of the supply voltage.\n\nThe right midpoint rises above the left when the lower resistor exceeds the upper one. Reducing it below the upper value reverses the difference.",
    "source": "University of Maryland · Wheatstone bridge",
    "url": "https://www.grace.umd.edu/~toh/ElectroSim/Wheatstone.html",
    "related": [
      "reference",
      "null"
    ]
  },
  "null": {
    "name": "Null reading",
    "subtitle": "A balance of ratios",
    "body": "When the needle points straight up, the two midpoints are at the same potential. Current still flows down both outer branches even though the detector sees zero voltage.\n\nBalance requires the upper-to-lower resistance ratios to match. Four equal resistors are just one of the many ways to achieve that condition.",
    "source": "University of Maryland · Wheatstone bridge",
    "url": "https://www.grace.umd.edu/~toh/ElectroSim/Wheatstone.html",
    "related": [
      "reference",
      "variable"
    ]
  }
}
