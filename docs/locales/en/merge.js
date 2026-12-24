export const articles = {
  "left": {
    "name": "Left input",
    "subtitle": "Only the front can win",
    "body": "The blue row begins with 1. Compare it with the first teal key, 2. The smaller key moves to the output and exposes 4 behind it.\n\nEverything behind each front is at least as large as that front. That is why comparing two keys is enough to choose the next one.",
    "source": "Princeton · Algorithms, Mergesort",
    "url": "https://algs4.cs.princeton.edu/22mergesort/",
    "related": [
      "right",
      "output"
    ]
  },
  "right": {
    "name": "Right input",
    "subtitle": "Who moves on a tie?",
    "body": "Watch 2 and 3 arrive from the right in succession. A merge can draw repeatedly from one side while the other waits.\n\nBoth rows contain 6. The blue 6 moves first because the left input wins ties. If the left run came earlier in the original array, this preserves the order of equal keys.",
    "source": "Princeton · Algorithms, Mergesort",
    "url": "https://algs4.cs.princeton.edu/22mergesort/",
    "related": [
      "left",
      "output"
    ]
  },
  "output": {
    "name": "Merged row",
    "subtitle": "One write per key",
    "body": "Read across the lower shelf. It grows in order, one key at a time. Once the right side empties, the remaining blue 9 can go straight to the end.\n\nThe two fronts move only forward. Merging these runs needs eight output writes and at most seven key comparisons.",
    "source": "Princeton · Algorithms, Mergesort",
    "url": "https://algs4.cs.princeton.edu/22mergesort/",
    "related": [
      "left",
      "right"
    ]
  }
}
