export const articles = {
  "root": {
    "name": "Root",
    "subtitle": "The first comparison",
    "body": "Start with the top node, whose key is 4. The search for 5 starts here. The target exceeds 4, so the next comparison takes place on the right.\n\nThe ordering rule applies at every node. The shape shown here is balanced, but a binary search tree can also have a much longer branch on one side.",
    "source": "OpenDSA · Binary search trees",
    "url": "https://opendsa-server.cs.vt.edu/ODSA/Books/scgssm/csc230/fall-2025/TRF_300/html/BST.html",
    "related": [
      "less",
      "search"
    ]
  },
  "less": {
    "name": "Left subtree",
    "subtitle": "Keys below a parent",
    "body": "Look beneath the node labeled 2. Its left child is 1, the only smaller key in this branch.\n\nThe whole branch containing 1, 2 and 3 lies to the left of 4. A search for 5 can skip all three values after one comparison.",
    "source": "OpenDSA · Binary search trees",
    "url": "https://opendsa-server.cs.vt.edu/ODSA/Books/scgssm/csc230/fall-2025/TRF_300/html/BST.html",
    "related": [
      "more",
      "root"
    ]
  },
  "more": {
    "name": "Right subtree",
    "subtitle": "Keys above a parent",
    "body": "The node labeled 6 heads the right subtree of 4. Its descendants 5 and 7 are also greater than 4.\n\nAt 6 the search compares again. Now the target 5 is smaller, so the next step turns left within this branch.",
    "source": "OpenDSA · Binary search trees",
    "url": "https://opendsa-server.cs.vt.edu/ODSA/Books/scgssm/csc230/fall-2025/TRF_300/html/BST.html",
    "related": [
      "search",
      "less"
    ]
  },
  "search": {
    "name": "Successful search",
    "subtitle": "Three comparisons",
    "body": "Follow the gold rim as it moves from 4 to 6 and then to 5. Each comparison either chooses a branch or finds the target.\n\nWhen the key equals 5 the search is complete. The animation repeats the same lookup so you can trace it again.",
    "source": "OpenDSA · Binary search trees",
    "url": "https://opendsa-server.cs.vt.edu/ODSA/Books/scgssm/csc230/fall-2025/TRF_300/html/BST.html",
    "related": [
      "root",
      "more"
    ]
  }
}
