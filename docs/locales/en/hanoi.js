export const articles = {
  "posts": {
    "name": "Three posts",
    "subtitle": "An extra place to work",
    "body": "The starting tower sits on the left. Move only the top disk from any post, and never place a larger disk over a smaller one.\n\nBefore the largest disk can reach the right post, that post must be clear. All three smaller disks have to wait together in the middle.",
    "source": "Wolfram MathWorld · Tower of Hanoi",
    "url": "https://mathworld.wolfram.com/TowerofHanoi.html",
    "related": [
      "disks",
      "recursion"
    ]
  },
  "disks": {
    "name": "Four nested sizes",
    "subtitle": "One move that divides the solution",
    "body": "Watch the largest blue disk. It moves exactly once, on move eight. Seven earlier moves uncover it and clear its destination.\n\nAfter that crossing, the smaller tower has to move again. The sequence takes 7 + 1 + 7 = 15 moves.",
    "source": "Wolfram MathWorld · Tower of Hanoi",
    "url": "https://mathworld.wolfram.com/TowerofHanoi.html",
    "related": [
      "posts",
      "recursion"
    ]
  },
  "recursion": {
    "name": "A smaller tower",
    "subtitle": "The same task inside itself",
    "body": "Follow the little gold disk. It makes every other move. When only that disk must change posts, the problem takes one step.\n\nFor any taller stack, transfer the smaller tower, move the bottom disk, then transfer the smaller tower again. Repeating this rule gives a minimum of 2ⁿ − 1 moves for n disks.",
    "source": "Wolfram MathWorld · Tower of Hanoi",
    "url": "https://mathworld.wolfram.com/TowerofHanoi.html",
    "related": [
      "posts",
      "disks"
    ]
  }
}
