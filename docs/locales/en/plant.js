const reference={source:'OpenStax · Biology 2e, 4.3',url:'https://openstax.org/books/biology-2e/pages/4-3-eukaryotic-cells'}
export const articles={
  wall:{
    name:'Cell wall',subtitle:'A framework of plant fibers',
    body:'The thick green border gives the model its boxy outline. Rotate the cell to see how the wall wraps around its sides.\n\nA major component of the wall is cellulose. Long chains of linked glucose units help form a strong framework that supports and protects the cell.',
    ...reference,related:['membrane','vacuole']
  },
  membrane:{
    name:'Cell membrane',subtitle:'The boundary inside the wall',
    body:'Trace the thin turquoise rim just inside the green cell wall. This flexible boundary is also called the plasma membrane.\n\nA double layer of phospholipids forms its basic structure. The membrane helps regulate which substances enter and leave the cell. In this cutaway its edge is enlarged.',
    ...reference,related:['wall','vacuole']
  },
  vacuole:{
    name:'Central vacuole',subtitle:'How water helps a leaf stay firm',
    body:'The blue compartment takes up much of the middle of this cell. Its fluid contains water and dissolved substances. The moving dots suggest the motion of material in that fluid.\n\nAs water enters a plant cell, the vacuole can expand. The cell contents press against the wall, which resists further expansion. This internal pressure helps keep a plant firm.',
    source:'OpenStax · Biology, 5.2',url:'https://openstax.org/books/biology/pages/5-2-passive-transport',related:['wall','membrane']
  },
  chloroplast:{
    name:'Chloroplast',subtitle:'A place to capture sunlight',
    body:'Look inside one of the green ovals. The small stacks are made of flattened membrane sacs called thylakoids. A single stack is a granum.\n\nIn photosynthesis, the chloroplast uses light energy to help build sugars from carbon dioxide and water. Oxygen is released in the process.',
    ...reference,related:['mitochondrion','nucleus']
  },
  nucleus:{
    name:'Nucleus',subtitle:'Genetic information near the edge',
    body:'Find the purple compartment beside the vacuole. Its envelope surrounds most of the DNA in this cell. The smaller pink body inside is the nucleolus, where parts of ribosomes are assembled.\n\nTwo other structures in this leaf cell also carry DNA. Look for the green chloroplasts and orange mitochondria.',
    ...reference,related:['chloroplast','mitochondrion']
  },
  mitochondrion:{
    name:'Mitochondrion',subtitle:'Cellular respiration in plants',
    body:'The winding yellow line in the orange oval traces folds of the inner membrane. These folds are called cristae.\n\nPlants have mitochondria as well as chloroplasts. During cellular respiration, mitochondria help transfer energy from food molecules into ATP, which the cell can use for work.',
    ...reference,related:['chloroplast','nucleus']
  }
}
