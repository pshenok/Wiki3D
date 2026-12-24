export const articles = {
  "digits": {
    "name": "First two bands",
    "subtitle": "Read from the end opposite gold",
    "body": "Find the gold ring with extra space beside it. Start reading from the other end. The first two stripes are both red, and red represents the digit 2.\n\nWrite the two digits side by side to get 22. These are the significant digits. The next band sets the scale.",
    "source": "SparkFun · Decoding resistor markings",
    "url": "https://learn.sparkfun.com/tutorials/resistors/decoding-resistor-markings",
    "related": [
      "factor",
      "tolerance"
    ]
  },
  "factor": {
    "name": "Brown multiplier",
    "subtitle": "Moving the decimal point",
    "body": "The brown ring sits just beyond the pair of reds. In the third position brown means a factor of ten. Multiplying 22 by ten gives a nominal resistance of 220 ohms.\n\nChanging just this band to red would multiply 22 by one hundred instead, giving 2,200 ohms.",
    "source": "SparkFun · Decoding resistor markings",
    "url": "https://learn.sparkfun.com/tutorials/resistors/decoding-resistor-markings",
    "related": [
      "digits",
      "tolerance"
    ]
  },
  "tolerance": {
    "name": "Gold tolerance",
    "subtitle": "A range around the target",
    "body": "The isolated gold stripe allows five percent variation either way. Five percent of 220 ohms is 11 ohms.\n\nA reading between 209 and 231 ohms therefore fits this marking. The code describes an allowed range, so two parts with identical paint can give slightly different readings.",
    "source": "SparkFun · Decoding resistor markings",
    "url": "https://learn.sparkfun.com/tutorials/resistors/decoding-resistor-markings",
    "related": [
      "digits",
      "factor"
    ]
  }
}
