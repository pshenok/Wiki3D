export const articles = {
  "visit": {
    "name": "Discovery",
    "subtitle": "One branch at a time",
    "body": "Start at vertex 0. Gold marks the current vertex and turquoise records earlier visits. The search reaches 1 and continues to 3 even though 2 lies just one edge from the starting point.\n\nDepth-first search follows one branch until no unvisited neighbor remains. With a different order for examining neighbors, the same graph could produce a different sequence of visits.",
    "source": "Princeton University · Algorithms, 4.1",
    "url": "https://algs4.cs.princeton.edu/41graph/index.php",
    "related": [
      "edges",
      "stack"
    ]
  },
  "edges": {
    "name": "Active path",
    "subtitle": "Edges that lead forward",
    "body": "Follow the gold edges. They join the current vertex to the starting vertex through the chain of unfinished calls. A gray connection can lead to an already visited vertex.\n\nMarking a vertex when it is discovered prevents the search from following a cycle indefinitely. The first path found to a vertex can be longer than the shortest available path.",
    "source": "Princeton University · Algorithms, 4.1",
    "url": "https://algs4.cs.princeton.edu/41graph/index.php",
    "related": [
      "visit",
      "stack"
    ]
  },
  "stack": {
    "name": "Call stack",
    "subtitle": "Retracing the route",
    "body": "Read the display from the left. Entering a new vertex appends its number to the right. Returning from a finished vertex clears the rightmost entry.\n\nThis last-in, first-out behavior stores where the search should resume. An empty display at the end means the starting call has returned and all reachable vertices have been visited.",
    "source": "Princeton University · Algorithms, 4.1",
    "url": "https://algs4.cs.princeton.edu/41graph/index.php",
    "related": [
      "visit",
      "edges"
    ]
  }
}
