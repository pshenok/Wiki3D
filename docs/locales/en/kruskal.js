export const articles = {
  "vertices": {
    "name": "Five sites",
    "subtitle": "Join separate groups",
    "body": "Treat each circular hub as a site that needs a connection to every other site, possibly through an intermediate hub. Initially the five sites stand alone.\n\nEvery accepted edge joins two groups. After four such joins only one group remains, and there is exactly one route between any pair of sites.",
    "source": "Princeton · Algorithms, Minimum Spanning Trees",
    "url": "https://algs4.cs.princeton.edu/43mst/",
    "related": [
      "weights",
      "cycle"
    ]
  },
  "weights": {
    "name": "Edge costs",
    "subtitle": "Cheapest available link first",
    "body": "Follow the numbered badges in increasing order. Edges 1 and 2 join three sites. Edge 4 joins the pair on the right. Edge 5 finally connects the two groups.\n\nThe selected costs add to 12. Kruskal’s rule minimizes the total cost of connecting all sites. It solves a different problem from finding a short route between two sites.",
    "source": "Princeton · Algorithms, Minimum Spanning Trees",
    "url": "https://algs4.cs.princeton.edu/43mst/",
    "related": [
      "vertices",
      "cycle"
    ]
  },
  "cycle": {
    "name": "Rejected edge",
    "subtitle": "Why skip the link marked 3?",
    "body": "Pause when link 3 turns red. Trace the other two sides of the left triangle. Its endpoints are already connected through links 1 and 2.\n\nAdding 3 would close a loop without connecting another site. The algorithm skips the link and considers 4 instead.",
    "source": "Princeton · Algorithms, Minimum Spanning Trees",
    "url": "https://algs4.cs.princeton.edu/43mst/",
    "related": [
      "vertices",
      "weights"
    ]
  }
}
