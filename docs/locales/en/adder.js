export const articles = {
  "inputs": {
    "name": "Two input bits",
    "subtitle": "Adding two numbers",
    "body": "The two white digits at left are the two numbers being added. Each can be zero or one. Follow both paths from each input to the output circuits.\n\nA half adder accepts these two bits. There is no extra input for a carry from a previous column.",
    "source": "UC San Diego · Boolean algebra",
    "url": "https://cseweb.ucsd.edu/classes/wi10/cse20/CSE20%20Lecture%207.pdf#page=5",
    "related": [
      "sum",
      "carry"
    ]
  },
  "sum": {
    "name": "Sum bit",
    "subtitle": "The units place",
    "body": "The upper turquoise display is the units bit of the answer. It is one when exactly one input is one. That is the XOR rule.\n\nWith both inputs set to one the sum bit falls to zero. Look at the gold display to find the missing place value.",
    "source": "UC San Diego · Boolean algebra",
    "url": "https://cseweb.ucsd.edu/classes/wi10/cse20/CSE20%20Lecture%207.pdf#page=5",
    "related": [
      "carry",
      "inputs"
    ]
  },
  "carry": {
    "name": "Carry bit",
    "subtitle": "Moving into the twos place",
    "body": "The lower gold output is the AND of the inputs. It lights only when both input bits are one.\n\nTo read the answer, put the carry bit before the sum bit. For one plus one that gives 10 in binary, which represents two.",
    "source": "UC San Diego · Boolean algebra",
    "url": "https://cseweb.ucsd.edu/classes/wi10/cse20/CSE20%20Lecture%207.pdf#page=5",
    "related": [
      "inputs",
      "sum"
    ]
  }
}
