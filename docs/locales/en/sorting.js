export const articles = {
  "compare": {
    "name": "Comparison",
    "subtitle": "Looking at a neighboring pair",
    "body": "Find the two gold pads under adjacent bars. The algorithm compares the values on those bars and asks whether the one on the left is larger.\n\nIt moves one position to the right for the next comparison. A single pass carries the largest remaining value toward the right edge.",
    "source": "Runestone Academy · Bubble sort",
    "url": "https://runestone.academy/ns/books/published/pythonds/SortSearch/TheBubbleSort.html",
    "related": [
      "swap",
      "pass"
    ]
  },
  "swap": {
    "name": "Swap",
    "subtitle": "Exchanging two positions",
    "body": "The first pair in the example is 4 and 1. Because 4 is larger, these bars exchange places. If a pair is already in order it stays where it is.\n\nOne bar moves ahead of the other in this model to keep the motion visible. The operation itself exchanges just two entries in the sequence.",
    "source": "Runestone Academy · Bubble sort",
    "url": "https://runestone.academy/ns/books/published/pythonds/SortSearch/TheBubbleSort.html",
    "related": [
      "pass",
      "compare"
    ]
  },
  "pass": {
    "name": "Completed pass",
    "subtitle": "A growing sorted region",
    "body": "Watch the bar labeled 6. By the end of the first pass it occupies the rightmost position. The turquoise pad marks a position that no longer needs checking.\n\nEach later pass stops one place sooner. This version makes five passes over six initial values before repeating the demonstration.",
    "source": "Runestone Academy · Bubble sort",
    "url": "https://runestone.academy/ns/books/published/pythonds/SortSearch/TheBubbleSort.html",
    "related": [
      "compare",
      "swap"
    ]
  }
}
