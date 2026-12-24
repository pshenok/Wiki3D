const reflector={
  source:'UC San Diego · Introduction to Telescopes',
  url:'https://earthguide.ucsd.edu/virtualmuseum/content/introtelescopes.html'
}
const nasa={
  source:'NASA Science · Telescopes 101',
  url:'https://science.nasa.gov/universe/telescopes-101/'
}
export const articles={
  primary:{
    name:'Primary mirror',
    subtitle:'Gathering light from a distant point',
    body:'The blue rays enter from a distant source and reach the large curved mirror at the far end. After reflection, the gold rays draw closer together. If nothing intervened they would meet along the length of the tube.\n\nThe diameter of the main mirror determines how much light the telescope can collect. A larger collecting area helps reveal faint objects.',
    ...nasa,related:['secondary','tube']
  },
  secondary:{
    name:'Secondary mirror',
    subtitle:'Turning the light path',
    body:'The small tilted mirror intercepts the narrowing beam on its way back up the telescope. In this Newtonian design a flat mirror set at 45 degrees turns the central light path through a right angle.\n\nThe rays keep coming together after the turn. Watch them meet near the side of the tube, just before the lenses of the eyepiece.',
    ...reflector,related:['eyepiece','primary']
  },
  eyepiece:{
    name:'Eyepiece',
    subtitle:'Examining the focused image',
    body:'Look for the point where the gold rays cross just below the blue lenses. That is where the mirrors form the image of one distant point. Each neighboring point has its own set of rays.\n\nThe eyepiece acts like a magnifier for this image. Here you can see the simplified path of an on-axis beam emerging from the lenses toward the eye.',
    ...reflector,related:['secondary','tube']
  },
  tube:{
    name:'Tube',
    subtitle:'Why the viewer looks in from the side',
    body:'The tube holds the optical elements in alignment. Its near half has been cut away in the model so that you can trace a beam from the open end to the main mirror.\n\nFollow the returning rays up to the small mirror. Turning the beam sideways places the eyepiece near the opening and lets the observer stand clear of most of the incoming light.',
    ...reflector,related:['primary','eyepiece']
  }
}
