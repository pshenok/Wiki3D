const source={source:'Florida Museum · Butterfly Educator’s Guide',url:'https://www.floridamuseum.ufl.edu/wp-content/uploads/sites/16/2017/02/Butterfly-Educators-Guide.pdf#page=4'}
export const articles={
  wings:{
    name:'Wings',subtitle:'Two pairs of scaled surfaces',
    body:'Follow the dark veins out from the body. They support four wings. The pointed upper pair in this view are forewings. The rounder pair below them are hindwings.\n\nTiny scales cover the wing membranes. They form patterns that can help butterflies attract mates, blend into their surroundings or warn predators.',
    ...source,related:['thorax','abdomen']
  },
  antennae:{
    name:'Antennae',subtitle:'Sensing the surroundings',
    body:'Two long antennae rise from the head between the compound eyes. Each one ends in a small club in this model.\n\nAntennae detect odors. These chemical clues can guide a butterfly toward food or help it locate a mate.',
    ...source,related:['proboscis','thorax']
  },
  proboscis:{
    name:'Proboscis',subtitle:'A feeding tube that unrolls',
    body:'Turn the head sideways to see the gold spiral. This long feeding tube fits into a compact coil when the butterfly is resting.\n\nMany butterflies unroll the tube to reach liquid food, including nectar inside a flower.',
    ...source,related:['antennae','thorax']
  },
  thorax:{
    name:'Thorax',subtitle:'Where legs and wings attach',
    body:'Look underneath the middle section of the body. Count three pairs of jointed legs, one pair attached to each segment of the thorax.\n\nThe wings attach here too. Muscles inside the thorax power both walking and flight.',
    ...source,related:['wings','abdomen']
  },
  abdomen:{
    name:'Abdomen',subtitle:'A segmented rear body',
    body:'The abdomen tapers behind the thorax. Its surface is divided into segments, shown here as a row of overlapping bands.\n\nInside this section are much of the digestive system and the reproductive organs. Small openings called spiracles allow air to enter the breathing system.',
    ...source,related:['thorax','wings']
  }
}
