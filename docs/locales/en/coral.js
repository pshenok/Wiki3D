const source={source:'NOAA · Coral Polyp Anatomy',url:'https://cdhc.noaa.gov/coral-biology/coral-biology/'}
export const articles={
  tentacles:{
    name:'Tentacles',subtitle:'Catching food in the water',
    body:'A ring of flexible tentacles surrounds the top of this coral polyp. Each tentacle carries microscopic stinging cells that help the animal capture small drifting organisms.\n\nThe captured food can then move toward the mouth at the center of the ring.',
    ...source,related:['mouth','algae']
  },
  mouth:{
    name:'Mouth',subtitle:'One opening into the body',
    body:'Turn the polyp until you can look down into the opening in the middle of the pink disc. A short muscular passage leads into a digestive cavity.\n\nFood and water enter through this opening. The polyp also expels undigested material through the same opening.',
    ...source,related:['tentacles','skeleton']
  },
  algae:{
    name:'Symbiotic algae',subtitle:'Tiny partners inside coral tissue',
    body:'The green beads represent microscopic algae living inside the polyp’s tissue. Their size and color are exaggerated so you can find them.\n\nIn many shallow reefs, the algae capture energy from sunlight through photosynthesis and share nutrients with their host. This partnership helps explain why light matters to a coral animal.',
    ...source,related:['tentacles','skeleton']
  },
  skeleton:{
    name:'Coral skeleton',subtitle:'Building a reef one polyp at a time',
    body:'The pale ridged cup supports a single stony coral polyp. A wedge has been cut away to show how the animal sits inside.\n\nCoral polyps lay down calcium carbonate. As generations of polyps add new layers, their skeletons help build the solid framework of a reef.',
    source:'NOAA · What Is a Coral Reef Made Of?',url:'https://oceanservice.noaa.gov/facts/coralmadeof.html',related:['algae','mouth']
  }
}
