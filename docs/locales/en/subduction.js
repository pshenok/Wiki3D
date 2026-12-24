const plates={
  source:'National Park Service · Plate Tectonics and Volcanoes',
  url:'https://www.nps.gov/subjects/volcanoes/plate-tectonics-and-volcanoes.htm'
}
const magma={
  source:'USGS · Volcanism in a Plate Tectonics Perspective',
  url:'https://pubs.usgs.gov/gip/19/downloads/Appendixes/I_Volcanism%20in%20a%20Plate%20Tectonics%20Perspective.pdf#page=7'
}
export const articles={
  trench:{
    name:'Trench',
    subtitle:'A deep bend in the seafloor',
    body:'Follow the ocean floor toward the land. The descending plate curves down before it meets the edge of the other plate. The resulting deep, narrow depression is a trench.\n\nThis model shows a slice across the boundary. In the ocean, the trench can continue far along the edge of the plates.',
    source:'USGS · Subduction zone',url:'https://apps.usgs.gov/thesaurus/term-simple.php?code=224&thcode=61',
    related:['slab','volcano']
  },
  slab:{
    name:'Slab',
    subtitle:'A plate descends',
    body:'The dark band traces a cold oceanic plate diving beneath another plate. The moving markers show the direction of motion at a greatly increased speed. Geologists call this descending part the slab.\n\nEarthquakes can occur where the two plates meet and within the descending plate itself. Their locations help reveal the shape of the slab underground.',
    ...plates,related:['trench','mantle']
  },
  mantle:{
    name:'Mantle wedge',
    subtitle:'How water helps rock melt',
    body:'The pale dots represent water released from minerals in the descending slab. The water moves into the hot mantle rock above it, in a region called the mantle wedge.\n\nAdding water lowers the temperature at which melting begins. Part of the wedge can then melt while most of the rock stays solid. The orange patch collects this process into one visible region.',
    ...magma,related:['slab','volcano']
  },
  volcano:{
    name:'Volcano',
    subtitle:'Why the vent sits inland',
    body:'Follow the glowing path upward from the mantle. Magma formed above the descending plate can rise through the overlying rock. Some cools and solidifies underground. Some reaches the surface and erupts.\n\nNotice the horizontal distance between the volcano and the trench. Along a long subduction boundary, many volcanoes can form a chain above the slab.',
    ...magma,related:['mantle','trench']
  }
}
