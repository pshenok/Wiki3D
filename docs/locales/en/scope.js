export const articles = {
  "volts": {
    "name": "Vertical scale",
    "subtitle": "Reading peak to peak",
    "body": "Count upward from the lowest trough to the highest crest. The waveform spans six vertical divisions. At one volt per division this would represent six volts peak to peak.\n\nChanging volts per division changes the displayed height of a given signal. The voltage at the source can stay the same.",
    "source": "Tektronix · Oscilloscope systems and controls",
    "url": "https://www.tek.com/en/documents/primer/oscilloscope-systems-and-controls",
    "related": [
      "time",
      "trigger"
    ]
  },
  "time": {
    "name": "Horizontal scale",
    "subtitle": "One cycle across five divisions",
    "body": "Compare consecutive crests. The horizontal distance from one to the next covers five grid divisions. If each division represents one millisecond, the period is five milliseconds.\n\nFrequency is the reciprocal of period. In this example the signal repeats 200 times per second, or 200 hertz.",
    "source": "Tektronix · Oscilloscope systems and controls",
    "url": "https://www.tek.com/en/documents/primer/oscilloscope-systems-and-controls",
    "related": [
      "volts",
      "trigger"
    ]
  },
  "trigger": {
    "name": "Trigger level",
    "subtitle": "Which crossing starts the trace?",
    "body": "The dashed line marks a voltage level. The waveform crosses it on the way up and again on the way down. An edge trigger can distinguish those directions.\n\nStarting repeated acquisitions at a rising crossing of the same level lines up matching phases, making the pattern appear steady.",
    "source": "Tektronix · Oscilloscope systems and controls",
    "url": "https://www.tek.com/en/documents/primer/oscilloscope-systems-and-controls",
    "related": [
      "volts",
      "time"
    ]
  }
}
