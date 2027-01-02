export const articles = {
  "columns": {
    "name": "Pressure columns",
    "subtitle": "A row of water gauges",
    "body": "Friction—the rubbing resistance between moving water and the pipe wall—steals mechanical energy along every meter of plumbing. Scientists call that steady drop in usable pressure head loss. Even when a pipe runs completely flat, pressure drops in the direction the water travels.\n\nOpen upright tubes along the pipe act like simple pressure gauges. Higher pressure pushes water higher in a tube. Lost energy leaves less pressure for each tube downstream.\n\nStep until the gold rings line up like a descending staircase. Each ring sits lower than the one before it, showing steady pressure loss along a level pipe.\n\nThe pipe is level. The columns isolate friction loss at a fixed friction factor. The joint, speed change and valve losses are omitted.",
    "source": "U.S. Department of Energy · Fluid Flow, Head Loss",
    "url": "https://engineeringlibrary.org/reference/head-loss-fluid-flow-doe-handbook",
    "related": [
      "narrow",
      "valve"
    ]
  },
  "narrow": {
    "name": "Narrow section",
    "subtitle": "A steeper staircase",
    "body": "Squeezing the same flow of water through a narrower pipe forces it to move faster. Here the second section is only four-fifths as wide as the first, so the water speeds up sharply through it. Both higher speed and tighter pipe diameter boost wall rubbing.\n\nFaster flow scrapes harder against a smaller opening, creating much more friction loss per meter than the wide pipe ahead of it. That is why thin supply lines drain pressure quickly.\n\nAt full flow, compare the first three equally spaced rings with the last three. The staircase drops about three times as steeply in the narrow section.",
    "source": "U.S. Department of Energy · Fluid Flow, Head Loss",
    "url": "https://engineeringlibrary.org/reference/head-loss-fluid-flow-doe-handbook",
    "related": [
      "columns",
      "valve"
    ]
  },
  "valve": {
    "name": "Gate valve",
    "subtitle": "Why a shower can weaken",
    "body": "Opening a second tap pulls extra water through the shared supply pipe, increasing its speed and leaving less pressure for a shower. Shut every tap and flow stops, so friction loss disappears and every upright tube matches the tank height.\n\nIf flow doubles, does pressure loss double too? Here it grows fourfold. With a fixed friction factor, pressure loss rises with speed squared, so doubling speed multiplies losses by four.\n\nStep from shut to half flow, then full flow, comparing the last ring with the tank top. Note that this model leaves out extra losses at the joint and valve.",
    "source": "U.S. Department of Energy · Fluid Flow, Head Loss",
    "url": "https://engineeringlibrary.org/reference/head-loss-fluid-flow-doe-handbook",
    "related": [
      "columns",
      "narrow"
    ]
  }
}
