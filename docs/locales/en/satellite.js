const nasa={
  source:'NASA Space Place · What Is a Satellite?',
  url:'https://spaceplace.nasa.gov/satellite/en/'
}
export const articles={
  earth:{
    name:'Earth',
    subtitle:'A view above the clouds',
    body:'Look at how much of the globe fits into a single view from space. A satellite with a suitable camera can record cloud patterns over large regions, including areas far from weather stations on land.\n\nThe Moon is a natural satellite of Earth. Machines that people place in orbit, like the one in this model, are artificial satellites. Both kinds follow paths shaped by gravity.',
    ...nasa,
    related:['orbit','antenna']
  },
  orbit:{
    name:'Orbit',
    subtitle:'Falling around Earth',
    body:'Gravity pulls the spacecraft toward Earth. At the same time, the craft has sideways speed. For a circular orbit these work together so that the ground curves away beneath the falling spacecraft at just the right rate.\n\nThe blue ring traces that path. Watch the dish turn toward Earth as the craft moves. In a higher circular orbit, a spacecraft would take longer to complete a circuit.',
    source:'European Space Agency · Orbits',
    url:'https://www.esa.int/sl/articles/orbits',
    related:['earth','panels']
  },
  panels:{
    name:'Solar panels',
    subtitle:'Electricity from sunlight',
    body:'The two blue wings are arrays of solar cells. In sunlight, these cells convert part of the incoming light into electrical energy for the spacecraft.\n\nA satellite can also use rechargeable batteries. When it crosses Earth’s shadow, stored energy can keep its equipment running. This view shows the array layout without simulating the changing light.',
    source:'NASA JPL · GRACE-FO, Solar Cell Arrays',
    url:'https://gracefo.jpl.nasa.gov/solar-cells-battery/',
    related:['antenna','orbit']
  },
  antenna:{
    name:'Antenna',
    subtitle:'A link with the ground',
    body:'Find the pale dish on the front of the spacecraft. It represents a directional antenna. Satellites can use antennas to transmit measurements and receive instructions from a station on Earth.\n\nReturn to the overview and watch the orientation of the dish. This spacecraft turns as it travels so that the same side continues to face the planet.',
    ...nasa,
    related:['earth','panels']
  }
}
