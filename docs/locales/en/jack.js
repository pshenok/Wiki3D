const linkage={
  source:'Ohio University · Mechanism Atlas',
  url:'https://people.ohio.edu/williams/html/PDF/MechanismAtlas.pdf#page=19'
}
export const articles={
  screw:{
    name:'Power screw',subtitle:'Turning rotation into travel',
    body:'Watch the threaded shaft as the crank turns. The shaft rotates in the right joint. Its thread engages a nut in the left joint, changing the distance between the two.\n\nHere a single turn changes that distance by one thread spacing. When the joints move closer, the upper and lower corners of the diamond move apart.',
    source:'Union College · Power screws',
    url:'https://rbb.union.edu/courses/mer419/content/data/Lectures/MER419%20L07%20Intro%20Power%20Screws.pdf#page=1',
    related:['pivots','arms']
  },
  arms:{
    name:'Scissor arms',subtitle:'A diamond with fixed sides',
    body:'Each yellow arm keeps the same length between its two hinge pins. The jack changes height because the arms change angle.\n\nAs the arms become steeper, their vertical reach increases while their horizontal reach decreases. The same turn of the screw produces less vertical motion near the top of the stroke.',
    ...linkage,related:['pivots','saddle']
  },
  pivots:{
    name:'Pivots',subtitle:'Hinges between the arms',
    body:'Follow the large metal pin at one end of the screw. The two arms connected there rotate in opposite directions as the jack opens.\n\nThe pin passes through two layers of arms on each side of the screw. The model shows the two side joints moving symmetrically, leaving the top and bottom joints directly above one another.',
    ...linkage,related:['arms','screw']
  },
  saddle:{
    name:'Saddle',subtitle:'The moving support',
    body:'The dark platform above the top hinge is the saddle. Compare it with the much wider base. As the four arms change angle, the saddle rises and falls over the same point.\n\nA downward load on the saddle passes into the paired arms below it. The screw resists the tendency of the side joints to spread apart.',
    source:'Northwestern University · Modern Robotics exercises',
    url:'https://hades.mech.northwestern.edu/images/archive/0/00/20181023232357%21ME449-practice.pdf#page=8',
    related:['arms','screw']
  }
}
