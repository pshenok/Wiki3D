const structure={
  source:'OpenStax · Chemistry: Atoms First 2e, 10.6',
  url:'https://openstax.org/books/chemistry-atoms-first-2e/pages/10-6-lattice-structures-in-crystalline-solids'
}

export const articles={
  sodium:{
    name:'Sodium ion',
    subtitle:'Na⁺ · One positive charge',
    body:'The small blue sphere at the center is a sodium ion. It has one fewer electron than a neutral sodium atom, leaving it with a single positive charge.\n\nCount the green chloride ions around it. Two lie along each of three perpendicular axes. These six neighbors attract the sodium ion from all sides. Turn the cluster to find the pair pointing toward and away from you.',
    ...structure,
    related:['chloride','lattice']
  },
  chloride:{
    name:'Chloride ion',
    subtitle:'Cl⁻ · One negative charge',
    body:'A chloride ion has one more electron than a neutral chlorine atom. In a salt crystal it takes up more space than a sodium ion. Here, green marks chloride and blue marks sodium.\n\nThe six nearest sodium ions surround the central chloride in three opposite pairs. Imagine joining those six outer centers to make a shape with eight triangular faces. This arrangement is called octahedral coordination.',
    ...structure,
    related:['sodium','cell']
  },
  lattice:{
    name:'Ionic lattice',
    subtitle:'A repeating pattern in three directions',
    body:'Pick a row of spheres and follow it across the crystal. The charge alternates at every step. The same thing happens if you turn a corner and follow a perpendicular row.\n\nElectrical attractions hold this extended structure together. The rods help you trace the arrangement. The formula NaCl tells you that the crystal has equal numbers of sodium and chloride ions.',
    source:'Chemguide · Giant ionic structures',
    url:'https://www.chemguide.co.uk/atoms/structures/ionicstruct.html',
    related:['cell','sodium','chloride']
  },
  cell:{
    name:'Unit cell',
    subtitle:'How many ions fit in a cube?',
    body:'Repeat the gold cube in all three directions and you build the rock salt structure. Its green corner ions are shared among eight cubes. Each of the six green face centers is shared by two. That gives one plus three, or four chloride ions per cube.\n\nNow count the blue sodium ions. Each of the twelve edge centers contributes a quarter, and the center contributes one whole ion. Four of each kind gives the one-to-one ratio in NaCl.',
    ...structure,
    related:['lattice','chloride']
  }
}
