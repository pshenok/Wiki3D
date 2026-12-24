const source={
  source:'OpenStax · University Physics, 14.3',
  url:'https://openstax.org/books/university-physics-volume-1/pages/14-3-pascals-principle-and-hydraulics'
}
export const articles={
  input:{
    name:'Input piston',subtitle:'Applying pressure',
    body:'Imagine pressing the red pad down. Its rod pushes the small yellow piston against the liquid beneath it. Divide the force on the piston by its face area to find the pressure increase.\n\nWatch the distance the piston travels against the marks on the cylinder wall. Each downward stroke displaces liquid into the connecting tube.',
    ...source,related:['fluid','output']
  },
  fluid:{
    name:'Hydraulic fluid',subtitle:'A connection between the cylinders',
    body:'Trace the blue liquid down one cylinder, along the tube and up the other side. A pressure change in a confined liquid at rest reaches every part of it. This is Pascal’s principle.\n\nThe pale marks indicate which way liquid moves during a stroke. The animation treats the liquid as incompressible, so the volume leaving one cylinder equals the volume entering the other.',
    ...source,related:['input','output']
  },
  output:{
    name:'Output piston',subtitle:'Four times the area',
    body:'The large yellow piston has twice the diameter of the small one. A circle’s area depends on the square of its diameter, so this piston has four times the area.\n\nThe same pressure increase produces four times the force here. Look closely at the stroke. This piston rises only one quarter as far as the small piston descends.',
    ...source,related:['load','input']
  },
  load:{
    name:'Load',subtitle:'Trading distance for force',
    body:'The car rests on a platform attached to the larger piston. Pressing the small piston down raises the platform. In the return stroke the descending platform pushes liquid back.\n\nAn ideal lift multiplies force without multiplying energy. Four times the force over one quarter of the distance gives the same work. This model neglects friction and the weight of the liquid.',
    ...source,related:['input','output']
  }
}
