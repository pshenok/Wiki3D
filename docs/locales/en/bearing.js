const basic = {
  source:'SKF · Bearing basics',
  url:'https://www.skf.com/ca/en/products/rolling-bearings/principles-of-rolling-bearing-selection/general-bearing-knowledge/bearing-basics'
}
export const articles = {
  inner:{
    name:'Inner ring', subtitle:'The moving race',
    body:'Follow the gold mark on the ring around the central hole. In this example a rotating shaft would fit in that hole and turn the inner ring with it.\n\nA curved track on the outside of the ring guides the balls. This track is called a raceway. The balls roll along it as the shaft turns.',
    ...basic,related:['outer','balls']
  },
  outer:{
    name:'Outer ring', subtitle:'The stationary race',
    body:'Compare the tick marks on the dark blue band with the marks on the inner ring. Here the outer ring stays still, as it would in a fixed housing.\n\nThe balls transmit a load from one ring to the other. A housing around the outer ring would carry the load onward into the machine frame.',
    ...basic,related:['inner','cage']
  },
  balls:{
    name:'Balls',subtitle:'Spin and orbit',
    body:'Watch the turquoise stripe on one ball. Its center travels around the shaft while the stripe turns the other way. Each ball touches a moving surface on the inside and a stationary surface on the outside.\n\nRolling contact lets the rings turn relative to each other with little friction. The motion here assumes ideal rolling. Real bearings also experience some sliding.',
    ...basic,related:['inner','cage']
  },
  cage:{
    name:'Cage',subtitle:'Keeping the balls apart',
    body:'The gold pockets keep neighboring balls separated as they travel around the bearing. Look for a small silver rivet joining the two halves of the cage.\n\nThe cage follows the centers of the balls. In this model it completes a turn more slowly than the inner ring. Watch the gold mark on that ring overtake a rivet.',
    ...basic,related:['balls','outer']
  }
}
