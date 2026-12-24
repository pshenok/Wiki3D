const reference={source:'OpenStax · Physics, 9.3',url:'https://openstax.org/books/physics/pages/9-3-simple-machines'}
export const articles={
  fixed:{
    name:'Fixed pulley',subtitle:'Changing the direction of a pull',
    body:'The blue wheel spins on an axle attached to the overhead beam. Pull the free end down and the rope on the opposite side of this wheel travels up.\n\nAn ideal fixed pulley changes the direction of tension while keeping its magnitude the same. The gain in lifting force comes from the way the lower pulley is supported.',
    ...reference,related:['moving','rope']
  },
  moving:{
    name:'Moving pulley',subtitle:'Two supporting runs',
    body:'The red wheel rises and falls with the crate. Follow the rope around its underside. A length of rope pulls up on each side, so two upward tensions support the moving block.\n\nIf the rope and pulleys are ideal, both tensions have the same magnitude. A steady lift then needs a pull equal to half the total moving weight.',
    ...reference,related:['fixed','load']
  },
  rope:{
    name:'Rope',subtitle:'A loop of constant length',
    body:'Start at the tied end on the left. The rope passes under the moving wheel, over the fixed wheel and down to the red grip. The dark bands show how far a particular piece travels.\n\nWhen the lower wheel rises by one unit, each of its two supporting segments shortens by one unit. The grip must move down by two units to take up the difference.',
    ...reference,related:['moving','fixed']
  },
  load:{
    name:'Load',subtitle:'The work of lifting',
    body:'The crate hangs below the axle of the moving pulley. Compare its vertical motion with the red grip across from it. The grip travels twice as far as the crate.\n\nUsing half the force over twice the distance requires the same work in an ideal lift. A real system also needs energy to overcome friction.',
    ...reference,related:['moving','rope']
  }
}
