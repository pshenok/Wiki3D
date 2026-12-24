export const articles = {
  "pre": {
    "name": "Preorder",
    "subtitle": "Root before children",
    "body": "The first panel starts with 4 at the top, followed by 2 at the root of the left subtree. The output row records a node as soon as the traversal reaches it.\n\nThe same rule applies at every node. Record the current value, process the left subtree and then process the right subtree. The first entry of each subtree therefore identifies its root.",
    "source": "OpenDSA · Binary Tree Traversals",
    "url": "https://opendsa-server.cs.vt.edu/ODSA/Books/vt/cstest/fall-2025/textbook/html/BinaryTreeTraversal.html",
    "related": [
      "mid",
      "post"
    ]
  },
  "mid": {
    "name": "Inorder",
    "subtitle": "Root between children",
    "body": "Watch for 4 in the middle panel. The traversal outputs all three values from the left subtree first. Only then does 4 appear, followed by the right subtree.\n\nThe values in this example follow the binary search tree ordering rule. Inorder traversal therefore reads them in increasing order. An arbitrary binary tree need not produce a sorted row.",
    "source": "OpenDSA · Binary Tree Traversals",
    "url": "https://opendsa-server.cs.vt.edu/ODSA/Books/vt/cstest/fall-2025/textbook/html/BinaryTreeTraversal.html",
    "related": [
      "pre",
      "post"
    ]
  },
  "post": {
    "name": "Postorder",
    "subtitle": "Root after children",
    "body": "The third panel starts with 1 and 3 before recording their parent 2. Watch the same pattern on the right side, where 5 and 7 appear before 6.\n\nEach subtree finishes before its parent is processed. The last entry is always the root, which makes this ordering useful when a result depends on both children.",
    "source": "OpenDSA · Binary Tree Traversals",
    "url": "https://opendsa-server.cs.vt.edu/ODSA/Books/vt/cstest/fall-2025/textbook/html/BinaryTreeTraversal.html",
    "related": [
      "pre",
      "mid"
    ]
  }
}
