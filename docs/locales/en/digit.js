export const articles = {
  "segments": {
    "name": "Seven segments",
    "subtitle": "Building digits from strokes",
    "body": "Count the red bars when the display reaches eight. Three are horizontal and four are vertical. Each one is an independently controlled segment.\n\nWatch the transition from eight to nine. Turning off the lower left segment is enough to change the digit.",
    "source": "University of Kentucky · Electronics",
    "url": "https://www.pa.uky.edu/~crawford/pub/Stokes_Electronics.pdf#page=55",
    "related": [
      "code",
      "decoder"
    ]
  },
  "code": {
    "name": "Input code",
    "subtitle": "Four lights for one digit",
    "body": "Read the gold lamps from the top down. Their place values are eight, four, two and one. Lit lamps contribute to the total.\n\nThis display uses only the patterns for zero through nine. For six, the lamps for four and two light together.",
    "source": "University of Kentucky · Electronics",
    "url": "https://www.pa.uky.edu/~crawford/pub/Stokes_Electronics.pdf#page=55",
    "related": [
      "decoder",
      "segments"
    ]
  },
  "decoder": {
    "name": "Decoder",
    "subtitle": "Choosing the pattern",
    "body": "The central chip represents a decoder. It receives four input bits and determines which of the seven segments should light.\n\nFollow the seven paths leaving the chip. Only two segments are needed for one. All seven are needed for eight.",
    "source": "University of Kentucky · Electronics",
    "url": "https://www.pa.uky.edu/~crawford/pub/Stokes_Electronics.pdf#page=55",
    "related": [
      "segments",
      "code"
    ]
  }
}
