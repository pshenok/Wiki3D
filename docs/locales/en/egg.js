const shell={source:'University of Illinois Extension · Egg Structure',url:'https://extension.illinois.edu/eggs-structure'}
const layers={source:'University of Richmond · Eggs',url:'https://blog.richmond.edu/chemistryofcooking/files/2021/04/20S-13.1-eggs.pdf#page=1'}
export const articles={
  shell:{
    name:'Eggshell',subtitle:'A shell with tiny pores',
    body:'Turn the egg around to see its curved brown exterior. The cut edge shows the shell and two thin membranes beneath it. Their thickness is exaggerated.\n\nThe shell is rich in calcium carbonate. Thousands of microscopic pores allow gases to pass through it.',
    ...layers,related:['air','albumen']
  },
  air:{
    name:'Air cell',subtitle:'A pocket at the broad end',
    body:'The blue crescent marks a small space between membranes at the wider end of the egg. It contains air.\n\nWhen a newly laid egg cools, its contents contract and the membranes separate in this region. The pocket can grow as moisture escapes through pores in the shell.',
    ...shell,related:['shell','albumen']
  },
  albumen:{
    name:'Albumen',subtitle:'The egg white',
    body:'The pale layers surround the yolk and extend to the membranes under the shell. The inner and outer bands suggest differences in the thickness of the egg white.\n\nAlbumen is roughly nine tenths water. Much of the rest consists of proteins.',
    ...layers,related:['chalaza','yolk']
  },
  yolk:{
    name:'Yolk',subtitle:'A store of nutrients',
    body:'The orange sphere holds nutrient reserves for a developing chick. A thin membrane keeps the yolk together and separates it from the egg white.\n\nLook for a small pale spot on its surface. This is the germinal disc, where development can begin in a fertilized egg.',
    ...shell,related:['chalaza','albumen']
  },
  chalaza:{
    name:'Chalazae',subtitle:'Twisted supports for the yolk',
    body:'Two pale cords extend from opposite sides of the yolk. Each twisted cord is called a chalaza. Together they are the chalazae.\n\nThey help keep the yolk near the middle of the egg white. Rotate the model to see the strands winding around each other.',
    ...shell,related:['yolk','albumen']
  }
}
