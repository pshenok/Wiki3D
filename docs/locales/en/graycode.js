export const articles = {
  "axes": {
    "name": "Three binary axes",
    "subtitle": "A cube of eight words",
    "body": "Take the back lower left corner as 000. Moving right changes the last bit. Moving up changes the middle one, and moving toward the front changes the first.\n\nEight vertices give all eight possible three-bit words. A cube edge always connects two words that differ in just one place.",
    "source": "Wolfram MathWorld · Gray Code",
    "url": "https://mathworld.wolfram.com/GrayCode.html",
    "related": [
      "cycle",
      "word"
    ]
  },
  "cycle": {
    "name": "Closed walk",
    "subtitle": "Eight corners without a jump",
    "body": "Follow the gold corner around the colored edges. Even the last transition from 100 to 000 goes along a single edge.\n\nOrdinary counting crosses from 011 to 100 by changing every bit. The reflected Gray order avoids that jump by changing the visit order.",
    "source": "Wolfram MathWorld · Gray Code",
    "url": "https://mathworld.wolfram.com/GrayCode.html",
    "related": [
      "axes",
      "word"
    ]
  },
  "word": {
    "name": "Three-bit display",
    "subtitle": "Read the reflected order",
    "body": "Step through 000, 001, 011 and 010. Watch the two digits on the right reverse that sequence after the leftmost digit switches on.\n\nYou can calculate each word from its step number, starting at zero. Shift the binary number one place right and combine it with the original using bitwise XOR.",
    "source": "Wolfram MathWorld · Gray Code",
    "url": "https://mathworld.wolfram.com/GrayCode.html",
    "related": [
      "axes",
      "cycle"
    ]
  }
}
