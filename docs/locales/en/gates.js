export const articles = {
  "and": {
    "name": "AND gate",
    "subtitle": "Both inputs must be on",
    "body": "Find the gold digit at upper left. Each white lamp beside it represents an input. A lit lamp means one and an unlit lamp means zero.\n\nStep through all four combinations. Only the combination with both input lamps on lights the gold output.",
    "source": "University of Maryland · Logic gates",
    "url": "https://www.cs.umd.edu/class/sum2003/cmsc311/Notes/Comb/gates.html",
    "related": [
      "or",
      "not"
    ]
  },
  "or": {
    "name": "OR gate",
    "subtitle": "At least one input",
    "body": "The green panel at upper right gives an output of one as soon as either input is one. It stays on when both inputs are one.\n\nTry to find the single combination that switches this output off. Both input lamps have to be dark.",
    "source": "University of Maryland · Logic gates",
    "url": "https://www.cs.umd.edu/class/sum2003/cmsc311/Notes/Comb/gates.html",
    "related": [
      "xor",
      "and"
    ]
  },
  "xor": {
    "name": "XOR gate",
    "subtitle": "Exactly one input",
    "body": "Compare the blue panel with the green one above and to the right. Their outputs agree whenever at most one input is on.\n\nWhen both inputs are one, exclusive OR produces zero. This rule supplies the units digit when adding two single bits.",
    "source": "University of Maryland · Logic gates",
    "url": "https://www.cs.umd.edu/class/sum2003/cmsc311/Notes/Comb/gates.html",
    "related": [
      "not",
      "or"
    ]
  },
  "not": {
    "name": "NOT gate",
    "subtitle": "A single input reversed",
    "body": "The coral panel has only one white input lamp. Its output always shows the opposite state.\n\nWhen the lamp is off the digit is one. When it lights the digit becomes zero. This operation is also called inversion.",
    "source": "University of Maryland · Logic gates",
    "url": "https://www.cs.umd.edu/class/sum2003/cmsc311/Notes/Comb/gates.html",
    "related": [
      "and",
      "xor"
    ]
  }
}
