export const articles = {
  "order": {
    "name": "Sorted array",
    "subtitle": "A promise about the row",
    "body": "Read the digits from left to right before the first comparison. Each new tile holds a larger number. This order gives one comparison the power to rule out many positions at once.\n\nWhen a tile goes dark, its value stays in place. The search has excluded that position from consideration without rearranging the original row.",
    "source": "Hope College · Binary search",
    "url": "https://cusack.hope.edu/DAIADS/Content/Algorithms/Decrease-and-Conquer/Binary%20Search.html?path=Problems%2FFoundational%2FSearching",
    "related": [
      "middle",
      "target"
    ]
  },
  "middle": {
    "name": "Midpoint",
    "subtitle": "One comparison per step",
    "body": "The turquoise bracket starts under 5. Since 9 is larger, every value up to and including 5 can be discarded. The remaining interval contains 6, 7, 8 and 9.\n\nUse Step to see which of the two middle tiles is selected. This version takes the lower one, 7. Another comparison leaves 8 and 9, so the next probe is 8.",
    "source": "Hope College · Binary search",
    "url": "https://cusack.hope.edu/DAIADS/Content/Algorithms/Decrease-and-Conquer/Binary%20Search.html?path=Problems%2FFoundational%2FSearching",
    "related": [
      "order",
      "target"
    ]
  },
  "target": {
    "name": "Search key",
    "subtitle": "A match or an empty interval",
    "body": "The raised gold 9 above the row is the value being sought. When the probe reaches the same number, its tile turns gold. Count the tested values in this run. Only 5, 7, 8 and 9 were inspected.\n\nA search for a value that is missing would end when the lower boundary passes the upper one. The empty interval means that no candidate position remains.",
    "source": "Hope College · Binary search",
    "url": "https://cusack.hope.edu/DAIADS/Content/Algorithms/Decrease-and-Conquer/Binary%20Search.html?path=Problems%2FFoundational%2FSearching",
    "related": [
      "order",
      "middle"
    ]
  }
}
