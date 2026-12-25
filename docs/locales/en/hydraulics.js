const source={
  source:'OpenStax · University Physics, 14.3',
  url:'https://openstax.org/books/university-physics-volume-1/pages/14-3-pascals-principle-and-hydraulics'
}
export const articles={
  input:{
    name:'Input piston',subtitle:'Applying pressure',
    body:'Imagine pressing the red pad down. Its rod pushes the small yellow piston against the liquid beneath it. Divide the force on the piston by its face area to find the pressure increase.\n\nFollow the yellow pointer beside the cylinder. Press Step to move it one mark at a time. As the piston moves down, it pushes liquid into the connecting tube.',
    ...source,related:['fluid','output']
  },
  fluid:{
    name:'Hydraulic fluid',subtitle:'A connection between the cylinders',
    body:'Watch the bright blue layer shrink on one side and grow on the other. The white arrows show which way the liquid moves. A pressure change in a confined liquid at rest reaches every part of it. This is Pascal’s principle.\n\nThe model treats the liquid as incompressible. The bright layers show the volume available to transfer in one stroke. Together they always contain the same volume, even though their heights change.',
    ...source,related:['input','output']
  },
  output:{
    name:'Output piston',subtitle:'Four times the area',
    body:'The large yellow piston has twice the diameter of the small one. A circle’s area depends on the square of its diameter, so this piston has four times the area.\n\nThe same pressure increase produces four times the force here. Compare the two scales. The marks are equally spaced. As the small piston goes down four spaces, the large one rises just one.',
    ...source,related:['load','input']
  },
  load:{
    name:'Load',subtitle:'Trading distance for force',
    body:'The car rests on a platform attached to the larger piston. Watch the gap between the platform and the cylinder widen as the small piston pushes down. In the return stroke the descending platform pushes liquid back.\n\nAn ideal lift multiplies force without multiplying energy. Four times the force over one quarter of the distance gives the same work. This model neglects friction and the weight of the liquid.',
    ...source,related:['input','output']
  }
}
