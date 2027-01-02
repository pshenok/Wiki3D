export const articles = {
  "flat": {
    "name": "Beam laid flat",
    "subtitle": "Most movement in the middle",
    "body": "Pushing down halfway along a supported beam makes the whole strip curve downward, dipping farthest at the middle. Under small loads, bending stays elastic: doubling the downward push doubles the sag, and removing the push lets the beam straighten again. The gap between supports also matters because a wider span gives the same force more leverage to bend it.\n\nCheck the upper beam, where the red arrow pushes between level brass pins and the middle dips beneath white dashes. Take two steps from reset: when the push disappears, the beam springs straight back.\n\nTwo copies of a rectangular beam, supported at both ends. One is turned on edge. Only bending strain along the beam is colored. Deflection and changes in spacing are exaggerated. The elastic model assumes small slopes.",
    "source": "MIT · David Roylance, Beam Displacements, pp. 1–3",
    "url": "https://web.mit.edu/course/3/3.11/www/modules/bdisp.pdf#page=3",
    "related": [
      "edge",
      "layers"
    ]
  },
  "edge": {
    "name": "Beam on edge",
    "subtitle": "Four times as stiff",
    "body": "Turning a beam onto its narrow edge keeps the exact same amount of material yet dramatically boosts resistance to bending. Bending stiffness depends on width multiplied by depth cubed, so vertical depth contributes far more than horizontal width. Moving more material farther from the center layer lets outer faces push back with greater leverage.\n\nCompare both beams at reset under equal central loads. The lower beam sags only a quarter as far from its dashed line, with sag enlarged for viewing. Doubling depth gives eight times the stiffness, while halving width brings that gain back down to four.",
    "source": "MIT · David Roylance, Stresses in Beams, pp. 1–4",
    "url": "https://web.mit.edu/course/3/3.11/www/modules/bstress.pdf#page=4",
    "related": [
      "flat",
      "layers"
    ]
  },
  "layers": {
    "name": "Bending layers",
    "subtitle": "Two kinds of strain",
    "body": "Inside a sagging beam, top and bottom layers perform opposite jobs simultaneously. Bending crowds the upper surface closer together under compression while stretching the lower surface apart under tension. Between them runs a pale neutral line that keeps nearly the same length, though sideways sliding forces called shear can still act along it.\n\nLook at the white stripes near the upper beam's middle: their ends draw closer on the blue side and spread wider on the orange side.\n\nWhy is the edge beam four times stiffer instead of eight? Doubling depth multiplies by eight, and halving width leaves four.",
    "source": "MIT · David Roylance, Stresses in Beams, pp. 1–4",
    "url": "https://web.mit.edu/course/3/3.11/www/modules/bstress.pdf#page=4",
    "related": [
      "flat",
      "edge"
    ]
  }
}
