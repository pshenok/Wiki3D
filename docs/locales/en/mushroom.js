const overview={source:'Australian National Botanic Gardens · What Is a Fungus?',url:'https://anbg.gov.au/fungi/what-is-fungus.html'}
const dispersal={source:'Australian National Botanic Gardens · Spore Discharge',url:'https://www.anbg.gov.au/fungi/spore-discharge-mushrooms.html'}
export const articles={
  cap:{
    name:'Cap',subtitle:'The top of a fruiting body',
    body:'Look across the colored dome, then turn it over. The broad surface underneath makes room for many spore-bearing gills.\n\nThe cap and stalk are parts of a fruiting body. Much of the fungus lives out of sight as a network of threads. This model combines features of gilled mushrooms.',
    ...overview,related:['gills','stem']
  },
  gills:{
    name:'Gills',subtitle:'Blades beneath the cap',
    body:'The thin blades fan out from the stem toward the rim of the cap. Some reach farther inward than others.\n\nSpores develop on the faces of the gills. When mature, they are discharged into the small gaps between neighboring blades and can fall clear of the cap.',
    ...dispersal,related:['spores','cap']
  },
  stem:{
    name:'Stem',subtitle:'Lifting the cap above the ground',
    body:'The stem, also called the stipe, supports the cap. The skirt around this example is a feature of some mushrooms.\n\nHeight matters for spore dispersal. Raising the gills gives falling spores space to reach moving air before they land.',
    ...dispersal,related:['cap','spores','mycelium']
  },
  mycelium:{
    name:'Mycelium',subtitle:'A network below the surface',
    body:'Follow one pale strand as it branches through the soil. A single fungal thread is a hypha. The branching network is called a mycelium.\n\nThe network grows and feeds in its surroundings. It can persist between appearances of the mushrooms it produces. These strands are enlarged to make them visible.',
    ...overview,related:['stem','spores']
  },
  spores:{
    name:'Spores',subtitle:'From the gills into moving air',
    body:'Watch the gold dots fall between the blades beneath the cap and drift sideways. Real spores are microscopic. The model shows a few enlarged examples.\n\nAir currents can carry the spores away from the mushroom. Under suitable conditions, a spore can germinate and begin a new thread of fungal growth.',
    ...dispersal,related:['gills','mycelium']
  }
}
