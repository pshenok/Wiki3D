export const articles = {
  "input": {
    "name": "Input sequence",
    "subtitle": "One order, two policies",
    "body": "The top row supplies four numbered blocks in order. At each step, a copy of the next block enters both the upright holder and the horizontal lane.\n\nOnce both are full, each container removes one block per step. Watch which number disappears first in each.",
    "source": "OpenDSA · Queues",
    "url": "https://opendsa-server.cs.vt.edu/ODSA/Books/CS2/html/Queue.html",
    "related": [
      "stack",
      "queue"
    ]
  },
  "stack": {
    "name": "Stack",
    "subtitle": "Last in, first out",
    "body": "In the upright holder on the left each new block sits on the last one. Adding to the top is called a push. Removing the top item is a pop.\n\nAfter 1, 2, 3 and 4 arrive, the first block removed is 4. The stack returns all four blocks in reverse order.",
    "source": "OpenDSA · Stacks",
    "url": "https://opendsa-server.cs.vt.edu/ODSA/Books/erau/cs315/fall-2026/Tuesday_and_Thursday/html/StackArray.html",
    "related": [
      "queue",
      "input"
    ]
  },
  "queue": {
    "name": "Queue",
    "subtitle": "First in, first out",
    "body": "In the horizontal lane, the first block to arrive reaches the right end. Later blocks wait behind it. Adding to the back of the queue is called enqueueing.\n\nRemoving from the front is called dequeueing. The blocks leave in the same order in which they entered, beginning with 1.",
    "source": "OpenDSA · Queues",
    "url": "https://opendsa-server.cs.vt.edu/ODSA/Books/CS2/html/Queue.html",
    "related": [
      "input",
      "stack"
    ]
  }
}
