const inside={
  source:'NASA Marshall · The Solar Interior',
  url:'https://solarscience.msfc.nasa.gov/interior.shtml'
}
const outside={
  source:'NASA Science · Sun Facts',
  url:'https://science.nasa.gov/sun/facts/'
}

export const articles={
  core:{
    name:'Core',
    subtitle:'Where the Sun gets its energy',
    body:'In the bright central region, hydrogen nuclei fuse through a chain of reactions to form helium. These reactions release the energy that powers the Sun.\n\nAt the very center, the temperature reaches roughly 15 million degrees Celsius. Most of the fusion takes place within the inner quarter of the Sun’s radius.',
    ...inside,related:['radiation','photosphere']
  },
  radiation:{
    name:'Radiative zone',
    subtitle:'A slow route out',
    body:'Follow one of the small points crossing the gold region. The point changes direction many times as it moves away from the core. It represents energy working its way through dense plasma.\n\nIn this region, photons repeatedly interact with matter, so energy travels only a short distance between encounters. The radiative zone stretches from about a quarter to seven tenths of the way from the center to the surface.',
    ...inside,related:['core','convection']
  },
  convection:{
    name:'Convection zone',
    subtitle:'Rising and sinking plasma',
    body:'Watch a bright dot travel around a loop. Hot plasma rises toward the visible surface. As it gives up energy, it cools, becomes denser and sinks again. The moving material transports energy outward.\n\nThis circulating region extends roughly 200,000 kilometers below the visible surface. Real flows vary in size and shape. The model uses evenly spaced loops so you can trace the motion.',
    ...inside,related:['radiation','photosphere']
  },
  photosphere:{
    name:'Photosphere',
    subtitle:'The source of most visible sunlight',
    body:'This mottled sphere represents the photosphere. Most of the visible sunlight that reaches Earth comes from this layer. The bright disk looks solid from far away, but its surface is gas.\n\nThe photosphere is about 400 kilometers thick and has a temperature around 5,500 degrees Celsius. Above it lie several more regions of the solar atmosphere, including the corona.',
    ...outside,related:['convection','corona']
  },
  corona:{
    name:'Corona',
    subtitle:'The Sun’s outer atmosphere',
    body:'Trace the fine arches above the bright disk. Hot plasma can outline loops in the Sun’s magnetic field. These structures are part of the corona, a very thin outer atmosphere.\n\nThis gas can reach temperatures of a million degrees or more. During a total solar eclipse the Moon covers the bright photosphere, revealing the much fainter corona around it.',
    source:'NASA · The corona during an eclipse',
    url:'https://science.nasa.gov/wp-content/uploads/2024/02/part-2-nasa-science-and-eclipses.pdf#page=10',
    related:['photosphere','core']
  }
}
