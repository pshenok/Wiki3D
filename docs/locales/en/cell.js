const base='https://openstax.org/books/biology-2e/pages/'
const structure=base+'4-3-eukaryotic-cells'
const transport=base+'4-4-the-endomembrane-system-and-proteins'
const cell='OpenStax · Biology 2e, 4.3', protein='OpenStax · Biology 2e, 4.4'
export const articles = {
  nucleus:{
    name:'Nucleus',subtitle:'A compartment for DNA',
    body:'The purple compartment contains most of the cell’s DNA. Its envelope consists of two membranes. Nuclear pores regulate traffic between the nucleus and the surrounding cytoplasm.\n\nThe round structure inside is the nucleolus. This is where the cell assembles the subunits of ribosomes, the structures that build proteins.',
    source:cell,url:structure,related:['reticulum','membrane']
  },
  mitochondrion:{
    name:'Mitochondrion',subtitle:'Cellular respiration',
    body:'Look for the folds inside the orange outline. These folds, called cristae, give the inner membrane a large surface area inside a small space.\n\nProteins in the inner membrane help convert energy from food into ATP, a molecule that powers many cellular processes. This is one reason muscle cells contain many mitochondria.',
    source:cell,url:structure,related:['membrane','nucleus']
  },
  membrane:{
    name:'Cell membrane',subtitle:'A selective boundary',
    body:'The blue rim marks where the model cuts across the cell membrane. Rotate the cell to see the curved surface that encloses its contents.\n\nTwo layers of phospholipid molecules form the membrane. Embedded proteins help particular substances, including charged ions, move across this boundary.',
    source:'OpenStax · Anatomy and Physiology 2e, 3.1',url:'https://openstax.org/books/anatomy-and-physiology-2e/pages/3-1-the-cell-membrane',related:['golgi','mitochondrion']
  },
  reticulum:{
    name:'Rough ER',subtitle:'Rough endoplasmic reticulum',
    body:'Look for rows of tiny dots on the folded sheets near the nucleus. These are ribosomes. They give the rough endoplasmic reticulum its name.\n\nRibosomes attached here make many of the proteins that cells secrete. The proteins enter the ER, fold and can travel to the Golgi apparatus inside small membrane sacs.',
    source:protein,url:transport,related:['nucleus','golgi']
  },
  golgi:{
    name:'Golgi apparatus',subtitle:'Sorting proteins',
    body:'Follow the small sacs approaching the curved green stack. They carry material from the endoplasmic reticulum to the receiving side of the Golgi apparatus.\n\nInside the stack, enzymes can modify proteins by changing the sugars attached to them. Sacs called vesicles carry sorted cargo onward, sometimes all the way to the cell membrane.',
    source:protein,url:transport,related:['reticulum','membrane']
  }
}
