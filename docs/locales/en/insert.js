export const articles = {
  "prefix": {
    "name": "Sorted prefix",
    "subtitle": "Order grows from the left",
    "body": "Read the teal portion of the row after each landing. The values there are in ascending order, even while smaller values may remain on the right.\n\nThe first bar counts as an ordered row of one. Each pass takes one more value into that row.",
    "source": "Princeton · Algorithms, Elementary Sorts",
    "url": "https://algs4.cs.princeton.edu/21elementary/",
    "related": [
      "key",
      "shift"
    ]
  },
  "key": {
    "name": "Insertion key",
    "subtitle": "Carry one value to its gap",
    "body": "Watch 4 rise in front of the already ordered 2, 5, 7. Looking backward, it passes 7 and 5, then stops to the right of 2.\n\nAn incoming value can also stay exactly where it started. That happens to 7 on the second pass.",
    "source": "Princeton · Algorithms, Elementary Sorts",
    "url": "https://algs4.cs.princeton.edu/21elementary/",
    "related": [
      "prefix",
      "shift"
    ]
  },
  "shift": {
    "name": "Rightward shift",
    "subtitle": "Open a slot without losing order",
    "body": "As 1 enters, the four earlier bars slide a single position to the right. Their relative order is unchanged.\n\nOnly larger values have to shift. Leaving equal values in place would preserve their original order, which is what makes this version stable.",
    "source": "Princeton · Algorithms, Elementary Sorts",
    "url": "https://algs4.cs.princeton.edu/21elementary/",
    "related": [
      "prefix",
      "key"
    ]
  }
}
