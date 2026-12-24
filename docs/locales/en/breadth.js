export const articles = {
  "source": {
    "name": "Starting vertex",
    "subtitle": "An expanding boundary",
    "body": "Start at 0. Its neighbors 1 and 2 enter the queue before any more distant vertex. The gold marker identifies the vertex being processed.\n\nLook at 4, which is reachable from either neighbor. Marking it when first added keeps the second route from adding a second copy.",
    "source": "Princeton · Algorithms, Undirected Graphs",
    "url": "https://algs4.cs.princeton.edu/41graph/index.php",
    "related": [
      "queue",
      "path"
    ]
  },
  "queue": {
    "name": "Waiting line",
    "subtitle": "First discovered, first processed",
    "body": "Read the lower strip from the left. After processing 1, the line is 2, 3, 4. Vertex 2 was waiting before 3 and 4 were discovered.\n\nRemoving from the front and adding at the back keeps each distance layer ahead of the next.",
    "source": "Princeton · Algorithms, Undirected Graphs",
    "url": "https://algs4.cs.princeton.edu/41graph/index.php",
    "related": [
      "source",
      "path"
    ]
  },
  "path": {
    "name": "Discovery edges",
    "subtitle": "Recover a shortest route",
    "body": "At the last step, trace the gold connections backward from 6 to 3, then 1 and 0. Each step returns to the vertex that discovered the current one.\n\nOther three-edge routes exist. With equal cost per edge, the first discovery already gives a shortest route, even if its drawing looks longer.",
    "source": "Princeton · Algorithms, Undirected Graphs",
    "url": "https://algs4.cs.princeton.edu/41graph/index.php",
    "related": [
      "source",
      "queue"
    ]
  }
}
