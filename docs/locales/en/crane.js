const diagram={
  source:'Construction Methods and Management · Tower cranes',
  url:'https://www.ocf.berkeley.edu/~chiep/wp-content/uploads/2024/01/CE-166-Construction-Methods-and-Management-Pearson-New-International-Edition-by-Stephens-Nunnally.pdf#page=50'
}
const report={
  source:'NYC Department of Buildings · Crane report',
  url:'https://www.nyc.gov/assets/buildings/pdf/crane_tech_working_group_report.pdf#page=20'
}
export const articles={
  mast:{
    name:'Mast',subtitle:'The stationary tower',
    body:'Follow the four corner posts down to the base. Diagonal braces connect them to form a series of triangles. Together these members carry forces through the open lattice.\n\nCompare the mast with the cab above it. The cab turns with the jib on a circular slewing bearing. The mast and the foundation stay fixed.',
    ...diagram,related:['jib','counterweight']
  },
  jib:{
    name:'Jib',subtitle:'The long working arm',
    body:'The long yellow truss extends horizontally from the top of the mast. The suspended load moves below it. Thin stays climb from the jib to the tower head above the cab.\n\nTurning the jib moves the load around the mast. Moving the trolley along the jib changes the distance from the mast. Together these motions let a crane reach different parts of a site.',
    ...report,related:['mast','trolley']
  },
  counterweight:{
    name:'Counterweight',subtitle:'A turning effect in the opposite direction',
    body:'Look for the gray slabs at the end of the short arm. Their weight produces a turning effect that opposes the effect of the long jib and its load.\n\nThe slabs stay in place as the trolley moves. The same load farther from the mast produces a larger turning effect, so the two sides need not balance exactly.',
    ...diagram,related:['jib','mast']
  },
  trolley:{
    name:'Trolley',subtitle:'Adjusting the reach',
    body:'The red carriage rolls along the lower edges of the jib. The hoisting lines descend from it to the hook block. Watch the gap between the carriage and the cab change as the trolley moves.\n\nThis crane changes its reach with a trolley. Other tower cranes change reach by raising or lowering the angle of the jib.',
    ...diagram,related:['jib','hook']
  },
  hook:{
    name:'Hook block',subtitle:'Lifting the load',
    body:'The hook hangs under the striped block. Slings run from the hook to the blue load. As the hoisting lines shorten, the block and load rise together.\n\nCompare the vertical motion with the horizontal travel of the trolley. The two movements can happen at the same time. Only the hanging portion of the hoisting line is shown.',
    ...report,related:['trolley','counterweight']
  }
}
