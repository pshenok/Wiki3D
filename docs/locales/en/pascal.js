export const articles = {
  "edges": {
    "name": "Outer edges",
    "subtitle": "The two chains of ones",
    "body": "Start at the top and follow either sloping red edge. Each number along that edge is one.\n\nRow n counts ways to choose a group from n objects. There is only one way to choose none of them and one way to choose all of them. These are the two ends of the row.",
    "source": "MathWorld · Pascal’s Triangle",
    "url": "https://mathworld.wolfram.com/PascalsTriangle.html",
    "related": [
      "rows",
      "sum"
    ]
  },
  "rows": {
    "name": "Row totals",
    "subtitle": "Every step down doubles the total",
    "body": "Count the single top tile as row zero. The next rows add to 2, 4, 8 and 16. The bottom row shown here totals 128.\n\nEach new object in a collection can join a selected group or stay out. That doubles the number of possible groups at each step, giving 2ⁿ groups for n objects.",
    "source": "MathWorld · Pascal’s Triangle",
    "url": "https://mathworld.wolfram.com/PascalsTriangle.html",
    "related": [
      "parents",
      "edges"
    ]
  },
  "parents": {
    "name": "Two parents",
    "subtitle": "The entries directly above a number",
    "body": "Find the gold pair of threes. The three on the left counts ways to choose one object from three, and its neighbor counts ways to choose two from three.\n\nSuppose you add a fourth object and want a pair. You can take the new object and one old one, or leave it out and take two old ones. The two cases cover every pair exactly once.",
    "source": "MathWorld · Pascal’s Triangle",
    "url": "https://mathworld.wolfram.com/PascalsTriangle.html",
    "related": [
      "sum",
      "rows"
    ]
  },
  "sum": {
    "name": "Pascal’s rule",
    "subtitle": "Add the two parents to find their child",
    "body": "The green six receives a contribution from each gold three. Look one row farther down to see why the two tens are neighbors. Each gets a six and a four.\n\nEvery interior entry follows the same addition rule. Repeating it between the outer ones builds as many rows of the triangle as you want.",
    "source": "MathWorld · Pascal’s Triangle",
    "url": "https://mathworld.wolfram.com/PascalsTriangle.html",
    "related": [
      "edges",
      "parents"
    ]
  }
}
