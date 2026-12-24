export const articles = {
  "pair": {
    "name": "First half adder",
    "subtitle": "Add the upper two bits",
    "body": "The first chip combines the two upper inputs on the left. Its digit shows their exclusive OR, which is 1 if exactly one input is high. The lamp on the lower branch shows their carry.\n\nWhen both inputs are 1 the partial sum digit returns to zero and the branch lamp lights. Together they encode the binary value 10.",
    "source": "Central Connecticut State University · Full Adder with Two Half Adders",
    "url": "https://cs.ccsu.edu/~markov/ccsu_courses/ch04-pdf.pdf#page=8",
    "related": [
      "sum",
      "carry"
    ]
  },
  "sum": {
    "name": "Sum bit",
    "subtitle": "Include the incoming carry",
    "body": "Trace the lowest input across to the second chip. It supplies the carry from a less significant column. The upper right digit shows the partial sum combined with this third bit by another exclusive OR.\n\nThe final sum bit is high when either one or three of the inputs are high. A second branch lamp lights when this second addition itself produces a carry.",
    "source": "Central Connecticut State University · Full Adder with Two Half Adders",
    "url": "https://cs.ccsu.edu/~markov/ccsu_courses/ch04-pdf.pdf#page=8",
    "related": [
      "pair",
      "carry"
    ]
  },
  "carry": {
    "name": "Outgoing carry",
    "subtitle": "Combining two routes",
    "body": "The lower chip receives the two carry branches. It performs an OR operation, lighting the output if either half adder generated a carry. Two or more high inputs are sufficient.\n\nRead the lower right digit as the twos place and the upper right digit as the ones place. For three high inputs both digits light, giving binary 11.",
    "source": "Central Connecticut State University · Full Adder with Two Half Adders",
    "url": "https://cs.ccsu.edu/~markov/ccsu_courses/ch04-pdf.pdf#page=8",
    "related": [
      "pair",
      "sum"
    ]
  }
}
