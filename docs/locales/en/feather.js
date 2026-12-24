const source={source:'Cornell Lab of Ornithology · How Feathers Are Built',url:'https://academy.allaboutbirds.org/features/all-about-feathers/how-feathers-are-built.php'}
export const articles={
  shaft:{
    name:'Shaft',subtitle:'A central support',
    body:'Follow the pale central support from its thick base toward the fine tip. The bare lower section is called the calamus. The region carrying branches is the rachis.\n\nThe branching structures on either side attach to this shaft. Turn the model edge-on to see its slight curve.',
    ...source,related:['vane','barbs']
  },
  vane:{
    name:'Vane',subtitle:'Many branches, one surface',
    body:'From a distance the colored part of the feather looks like a continuous surface. Zoom in to see narrow branches running outward from the shaft.\n\nTiny structures on adjacent branches interlock, joining them into a vane. A bird can restore links between separated branches when it preens.',
    ...source,related:['barbs','shaft']
  },
  barbs:{
    name:'Barbs',subtitle:'A closer look at the branches',
    body:'A barb is one branch extending from the shaft. This close view isolates a small patch on one side of the feather. The fine strands branching from the barbs represent enlarged barbules.\n\nWithin the firm part of the vane, microscopic hooks on some barbules catch neighboring barbules. This holds the surface together.',
    ...source,related:['vane','down']
  },
  down:{
    name:'Downy base',subtitle:'Trapping a layer of air',
    body:'Near the base, the pale branches separate into loose, wispy strands. Compare them with the orderly rows farther along the shaft.\n\nThis softer structure traps air close to the bird’s body and slows heat loss. A contour feather can have both a smooth outer portion and a downy base.',
    ...source,related:['barbs','shaft']
  }
}
