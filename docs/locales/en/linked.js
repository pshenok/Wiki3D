export const articles = {
  "head": {
    "name": "Head",
    "subtitle": "Finding the first node",
    "body": "Look for the red block containing 2. In this example a reference called the head leads directly to this first data node.\n\nThe head gives us a starting point. Following a link from there takes us to 7, even though 7 is not the next number in numerical order.",
    "source": "OpenDSA · Linked lists",
    "url": "https://opendsa-server.cs.vt.edu/ODSA/Books/erau/cs315/fall-2026/Tuesday_and_Thursday/html/ListLinked.html",
    "related": [
      "node",
      "null"
    ]
  },
  "node": {
    "name": "Node",
    "subtitle": "Keeping data and a reference together",
    "body": "Each colored block holds a value. The smaller compartment beside it represents a reference to the next node.\n\nThe highlighted strip moves in list order. The nodes can be stored in separate locations because their references define the order.",
    "source": "OpenDSA · Linked lists",
    "url": "https://opendsa-server.cs.vt.edu/ODSA/Books/erau/cs315/fall-2026/Tuesday_and_Thursday/html/ListLinked.html",
    "related": [
      "next",
      "head"
    ]
  },
  "next": {
    "name": "Next reference",
    "subtitle": "Following a one-way link",
    "body": "Trace the curved arrow from 3 to 6. It shows where to go after reading the current value.\n\nIn a singly linked list, a next reference leads forward. To reach an earlier node you can start at the head and follow the links again.",
    "source": "OpenDSA · Linked lists",
    "url": "https://opendsa-server.cs.vt.edu/ODSA/Books/erau/cs315/fall-2026/Tuesday_and_Thursday/html/ListLinked.html",
    "related": [
      "null",
      "node"
    ]
  },
  "null": {
    "name": "Null reference",
    "subtitle": "Marking the end",
    "body": "Find the diagonal slash beside the final value, 1. The slash indicates that this node has no next node.\n\nIn this representation the chain ends when traversal encounters that null reference. The light then restarts the demonstration at the head.",
    "source": "OpenDSA · Linked lists",
    "url": "https://opendsa-server.cs.vt.edu/ODSA/Books/erau/cs315/fall-2026/Tuesday_and_Thursday/html/ListLinked.html",
    "related": [
      "head",
      "next"
    ]
  }
}
