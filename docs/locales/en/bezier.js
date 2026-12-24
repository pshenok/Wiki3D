export const articles = {
  "control": {
    "name": "Control polygon",
    "subtitle": "Four points set the shape",
    "body": "Trace the three blue segments from one end of the gold path to the other. The curve passes through the two end points. The inner blue points act as handles that pull the curve toward them.\n\nRotate the model until you can see how far the handles sit in front of or behind each other. The same construction works with points on paper and points in space.",
    "source": "Michigan Technological University · De Casteljau’s algorithm",
    "url": "https://pages.mtu.edu/~shene/COURSES/cs3621/NOTES/spline/Bezier/de-casteljau.html",
    "related": [
      "first",
      "second",
      "point"
    ]
  },
  "first": {
    "name": "First interpolation",
    "subtitle": "Three sliding points",
    "body": "Each turquoise bead divides one blue segment in the same proportion. Read each segment in order along the polygon, from the first control point toward the last.\n\nPause when the first turquoise bead is halfway along its segment. The other two will also be halfway along theirs. Connecting the three beads gives a smaller polygon with just two segments.",
    "source": "Michigan Technological University · De Casteljau’s algorithm",
    "url": "https://pages.mtu.edu/~shene/COURSES/cs3621/NOTES/spline/Bezier/de-casteljau.html",
    "related": [
      "control",
      "second",
      "point"
    ]
  },
  "second": {
    "name": "Second interpolation",
    "subtitle": "From two segments to one",
    "body": "Look for the coral bead on each turquoise segment. These two beads use the same fraction of the way along their segments as the turquoise beads used along the original polygon.\n\nJoin them and one segment remains. The whole construction has gone from four points to three to two. One more interpolation locates the point on the curve.",
    "source": "Michigan Technological University · De Casteljau’s algorithm",
    "url": "https://pages.mtu.edu/~shene/COURSES/cs3621/NOTES/spline/Bezier/de-casteljau.html",
    "related": [
      "control",
      "first",
      "point"
    ]
  },
  "point": {
    "name": "Curve point",
    "subtitle": "A third and final blend",
    "body": "The bright bead divides the coral segment in the same proportion used at the previous stages. As that proportion varies from zero to one, the bead traces the cubic Bézier curve.\n\nThe small marks on the gold path correspond to equal changes in the interpolation fraction. Compare the gaps. Equal parameter steps can carry the point very different distances along the curve.",
    "source": "Michigan Technological University · De Casteljau’s algorithm",
    "url": "https://pages.mtu.edu/~shene/COURSES/cs3621/NOTES/spline/Bezier/de-casteljau.html",
    "related": [
      "control",
      "first",
      "second"
    ]
  }
}
