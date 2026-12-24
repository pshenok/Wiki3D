export const articles = {
  "maximum": {
    "name": "Maximum at the root",
    "subtitle": "One local rule reaches every leaf",
    "body": "At the end of the climb, follow any branch downward. Every parent is at least as large as each of its children. This guarantees that the top key is a maximum.\n\nCompare the two children of the root. They need no left-to-right ordering, unlike the two sides of a binary search tree.",
    "source": "Princeton · Algorithms, Priority Queues",
    "url": "https://algs4.cs.princeton.edu/24pq/index.php",
    "related": [
      "swim",
      "array"
    ]
  },
  "swim": {
    "name": "Swimming upward",
    "subtitle": "Restore order along one branch",
    "body": "The new 9 arrives in the open slot under 7. Its parent is smaller, so the two exchange places. The next comparison puts 9 above 8.\n\nEach exchange moves up one level. The entire left branch stays undisturbed during this insertion.",
    "source": "Princeton · Algorithms, Priority Queues",
    "url": "https://algs4.cs.princeton.edu/24pq/index.php",
    "related": [
      "maximum",
      "array"
    ]
  },
  "array": {
    "name": "Level-order storage",
    "subtitle": "Seven slots hold the tree",
    "body": "Read the bottom strip from left to right. First comes the root, then its two children, then the four leaves.\n\nCount from zero. A node at index i has children at 2i + 1 and 2i + 2 when those slots exist. The new key travels from index 6 to 2 to 0.",
    "source": "Princeton · Algorithms, Priority Queues",
    "url": "https://algs4.cs.princeton.edu/24pq/index.php",
    "related": [
      "maximum",
      "swim"
    ]
  }
}
