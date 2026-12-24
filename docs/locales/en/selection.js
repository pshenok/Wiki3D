export const articles = {
  "scan": {
    "name": "Unsorted range",
    "subtitle": "Searching the remaining tiles",
    "body": "Read the six tiles from left to right. Each pass scans the part that has no turquoise base yet. A red tile marks a comparison that leaves the current minimum unchanged.\n\nThe first pass compares five candidates with the running minimum, the second compares four, and so on. Sorting six elements this way takes fifteen comparisons even when they start in order.",
    "source": "Princeton University · Elementary Sorts",
    "url": "https://algs4.cs.princeton.edu/lectures/keynote/21ElementarySorts.pdf#page=21",
    "related": [
      "least",
      "prefix"
    ]
  },
  "least": {
    "name": "Minimum so far",
    "subtitle": "A moving gold pointer",
    "body": "The first 2 takes the lead from 5. Later the 1 takes it from 2. The pointer follows the position of the best candidate found so far during this pass.\n\nAfter the scan, the smallest element exchanges places with the first element of the unsorted region. The two tiles take paths at different depths so you can follow both during the swap.",
    "source": "Princeton University · Elementary Sorts",
    "url": "https://algs4.cs.princeton.edu/lectures/keynote/21ElementarySorts.pdf#page=21",
    "related": [
      "scan",
      "prefix"
    ]
  },
  "prefix": {
    "name": "Settled positions",
    "subtitle": "A growing turquoise base",
    "body": "Watch the base change color after each pass. A turquoise pad indicates a position whose value is final. Every value on those pads is no larger than any value yet to be placed.\n\nOnce only one candidate is left its place is already determined. The final frame lights the entire base before the example starts over.",
    "source": "Princeton University · Elementary Sorts",
    "url": "https://algs4.cs.princeton.edu/lectures/keynote/21ElementarySorts.pdf#page=21",
    "related": [
      "scan",
      "least"
    ]
  }
}
