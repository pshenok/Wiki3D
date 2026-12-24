const source='OpenStax · University Physics Vol. 2, 11.2'
const url='https://openstax.org/books/university-physics-volume-2/pages/11-2-magnetic-fields-and-lines'
export const articles={
  north:{
    name:'North pole',
    subtitle:'Where the lines emerge',
    body:'The red end of the bar has an N on it. Find a line just outside this end. Its arrow points away from the magnet. Follow the curve through the surrounding space toward the blue end.\n\nThe lines stand closer together near the pole. That spacing represents a stronger field. The curves are a drawing convention for an invisible field.',
    source,url,related:['south','lines']
  },
  south:{
    name:'South pole',
    subtitle:'Where the lines turn inward',
    body:'At the blue end, the arrowheads point into the bar. Imagine continuing a line through the solid magnet from south back to north. That hidden segment completes a loop.\n\nA small compass placed near this end turns its north-seeking tip toward the south pole of the bar. The tip aligns with the local field.',
    source,url,related:['compass','north']
  },
  lines:{
    name:'Field lines',
    subtitle:'A map in three dimensions',
    body:'Turn the magnet until you can look down its long axis. The curves surround it in several planes. Only a few lines are drawn, but the field also exists between them.\n\nThe tangent to a line gives the local field direction. Arrows mark that direction. The model uses an idealized field and draws only the part of each loop outside the bar.',
    source,url,related:['north','south','compass']
  },
  compass:{
    name:'Compass',
    subtitle:'A moving field probe',
    body:'The red tip of this tiny magnet is its north-seeking end. As the compass moves around the bar, the needle turns to follow the curvature of the field line beneath it.\n\nPause at several points. At each one, imagine extending the needle in a straight line. That line touches the local curve at the same angle. The model assumes immediate alignment and ignores Earth’s field.',
    source,url,related:['lines','south']
  }
}
