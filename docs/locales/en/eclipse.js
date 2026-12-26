const geometry={
  source:'NASA Science · Why Do Eclipses Happen?',
  url:'https://science.nasa.gov/eclipses/geometry/'
}

export const articles={
  sun:{
    name:'Sun',
    subtitle:'A disk of light',
    body:'The Sun shines from across its entire visible disk. Imagine a ray leaving the top of the Sun and another leaving the bottom. From some places on Earth the Moon can block one ray while the other still gets through.\n\nReturn to the overview and follow the fine lines past the edges of the Moon. The width of the light source helps explain why the shadow has both a dark center and a partially lit outer region.',
    ...geometry,
    related:['moon','penumbra']
  },
  moon:{
    name:'Moon',
    subtitle:'Why eclipses skip most new moons',
    body:'Drag the Moon to compare its bright and dark sides. This close-up starts at an angle so you can see both. The crater patterns are illustrative.\n\nAt new moon the Moon lies on the sunward side of Earth. The half facing Earth is mostly dark. If the Moon passes directly in front of the Sun from your point of view, a solar eclipse occurs.\n\nThe Moon’s orbit tilts about five degrees relative to the plane of Earth’s orbit. At most new moons the shadow passes above or below Earth. This model follows a close alignment.',
    ...geometry,
    related:['sun','earth','umbra']
  },
  earth:{
    name:'Earth',
    subtitle:'The path of totality',
    body:'The purple outline shows where the Moon completely covers the Sun’s bright disk. Five gold dots mark the center of the shadow’s path. Each dot disappears as the outline passes over it. Press Step until the spot reaches one end. How many more steps take it to the other end? The strip swept out by the dark spot is the path of totality.\n\nObservers just outside this track can see a partial eclipse. The spot is greatly enlarged here, and its repeated sweep illustrates the motion of the shadow. The geography and timing do not predict a particular eclipse.',
    ...geometry,
    related:['umbra','penumbra']
  },
  umbra:{
    name:'Umbra',
    subtitle:'The shadow’s core',
    body:'The purple cone narrows as it extends away from the Moon. Within it, the Moon blocks direct light from the entire bright face of the Sun. Follow the cone to the purple outline on Earth. An observer inside that outline sees a total solar eclipse.\n\nSometimes the Moon is far enough away that this cone ends before it reaches the ground. From the right location the Moon then appears surrounded by a ring of sunlight during an annular eclipse.',
    ...geometry,
    related:['earth','penumbra','moon']
  },
  penumbra:{
    name:'Penumbra',
    subtitle:'The wider, partial shadow',
    body:'Look between the narrow purple cone and the pale blue outer boundary. In this region the Moon hides only part of the Sun’s bright disk. The uncovered part still supplies direct sunlight.\n\nThe blue boundary spreads outward as the purple cone narrows. That is why a much wider area of Earth experiences a partial eclipse during the passage of a total eclipse.',
    ...geometry,
    related:['umbra','sun','earth']
  }
}
