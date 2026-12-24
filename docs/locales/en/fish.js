const ref={source:'University of Maine · Bony Fish Anatomy',url:'https://zam.umaine.edu/wp-content/uploads/sites/96/2013/09/BonyFishAnatomy.pdf#page=2'}
export const articles={
  gills:{
    name:'Gills',subtitle:'Taking oxygen from water',
    body:'The opening just behind the eye reveals curved red gill arches with rows of fine filaments. The gill cover has been removed on this side.\n\nWater enters through the mouth and passes over the gills. Dissolved oxygen moves into the blood across thin surfaces there.',
    ...ref,related:['fins','bladder']
  },
  fins:{
    name:'Fins',subtitle:'Control in the water',
    body:'Look along the upper edge of the fish for its dorsal fin. The anal fin sits underneath, closer to the tail. These fins help the fish stay stable.\n\nNow turn the model to see the paired fins on the two sides. The pectoral fins just behind the gills help the fish change direction.',
    ...ref,related:['tail','gills']
  },
  tail:{
    name:'Tail fin',subtitle:'A sideways sweep',
    body:'The forked fin at the rear is the caudal fin. Long rays fan out from its base. Turn the model to see it sweep from side to side.\n\nMany fish swim by bending their bodies and moving their tails from side to side. This model isolates the tail motion so you can study it separately.',
    ...ref,related:['fins','bladder']
  },
  bladder:{
    name:'Swim bladder',subtitle:'Adjusting buoyancy',
    body:'The pale sac visible high in the body contains gas. Many bony fish use a swim bladder to control their buoyancy.\n\nChanging the amount of gas changes how dense the fish is overall. At the right balance, the fish can remain at a particular depth with little effort.',
    source:'University of Hawaiʻi · Structure and Function of Fish',url:'https://manoa.hawaii.edu/exploringourfluidearth/biological/fish/structure-and-function-fish',related:['tail','gills']
  }
}
