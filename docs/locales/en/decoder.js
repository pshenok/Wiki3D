export const articles = {
  "word": {
    "name": "Input address",
    "subtitle": "Two places in a word",
    "body": "Read the large pair on the left from top to bottom. The upper bit contributes two when set and the lower bit contributes one. Together they identify an integer from zero to three.\n\nAn address of zero still selects a line. With both inputs low the lamp beside output 0 lights up.",
    "source": "University of San Francisco · Instruction ROM and Decoding",
    "url": "https://cs315-f25.cs.usfca.edu/lectures/10-cs315-2025-10-23-instruction-rom-decoding/",
    "related": [
      "match",
      "lines"
    ]
  },
  "match": {
    "name": "Pattern matching",
    "subtitle": "One combination per row",
    "body": "Compare the address with the pairs printed down the chip. Each row represents a different two-bit combination. Only one pair can agree with both inputs at the same time.\n\nFor example, row 2 requires the first input to be high and the second low. An AND gate can check this condition after the second input has been inverted.",
    "source": "University of San Francisco · Instruction ROM and Decoding",
    "url": "https://cs315-f25.cs.usfca.edu/lectures/10-cs315-2025-10-23-instruction-rom-decoding/",
    "related": [
      "word",
      "lines"
    ]
  },
  "lines": {
    "name": "One-hot output",
    "subtitle": "A single bright path",
    "body": "Watch the lamp step through the four numbered lines. The three unselected outputs remain low. This is an active-high decoder with its enable condition held on.\n\nThe input word encodes a choice compactly. Separate output wires let that choice activate one destination directly, such as one row in a memory array.",
    "source": "University of San Francisco · Instruction ROM and Decoding",
    "url": "https://cs315-f25.cs.usfca.edu/lectures/10-cs315-2025-10-23-instruction-rom-decoding/",
    "related": [
      "word",
      "match"
    ]
  }
}
