const chords={
  source:'Florida DOT · Bridge anatomy',
  url:'https://www.fdot.gov/docs/default-source/maintenance/STR/BI/Reference-Manual/BMRM-Chapter-3.pdf#page=23'
}
export const articles={
  top:{
    name:'Top chord',subtitle:'Compression above the train',
    body:'Find the two long members high above the track. In this simply supported span, the weight of the bridge and train puts the top chords in compression.\n\nLong compressed members can buckle sideways. The cross braces above the train help keep the two sides of the bridge aligned.',
    ...chords,related:['bottom','web']
  },
  bottom:{
    name:'Bottom chord',subtitle:'Tension beside the track',
    body:'The bottom chord runs between the end supports of each truss. Follow it along the outside of the track. The verticals and diagonals meet it at a row of joint plates.\n\nAs gravity tends to bend this span downward, the upper chords squeeze together along their length and the lower chords carry tension. Their separation helps the truss resist bending.',
    ...chords,related:['top','web']
  },
  web:{
    name:'Web members',subtitle:'A pattern of triangles',
    body:'Start at a joint on the upper chord. Follow a diagonal down toward the middle of the span. This inward slope of the main diagonals is characteristic of a Pratt truss.\n\nVertical and diagonal members connect the two chords. Together they form triangles that help transfer forces across the span as the railcar changes position.',
    source:'Baylor University · Truss bridges',
    url:'https://web.ecs.baylor.edu/faculty/grady/_29_Trusses.pdf#page=9',
    related:['top','bottom','deck']
  },
  deck:{
    name:'Track deck',subtitle:'From the rails to the trusses',
    body:'Look under the rails. The dark green beams that follow the track are stringers. Shorter floor beams cross the bridge below them and reach the joints at the sides.\n\nThe wheels press on the rails. Their load travels through the ties, stringers and floor beams into both side trusses, then onward to the end supports.',
    ...chords,related:['bottom','web']
  }
}
