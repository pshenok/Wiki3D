const chords={
  source:'Florida DOT · Bridge anatomy',
  url:'https://www.fdot.gov/docs/default-source/maintenance/STR/BI/Reference-Manual/BMRM-Chapter-3.pdf#page=23'
}
export const articles={
  top:{
    name:'Top chord',subtitle:'Compression above the train',
    body:'Look above the railcar. The yellow strip marks part of the upper beam, called the top chord. The blue arrows point toward each other. The rest of the bridge pushes in on this section from both ends.\n\nThis squeeze is called compression. A long beam under compression can buckle sideways. Rotate the bridge to see the X-shaped braces that help hold the two sides in line.',
    ...chords,related:['bottom','web']
  },
  bottom:{
    name:'Bottom chord',subtitle:'Tension beside the track',
    body:'Look beside the wheels. The yellow strip marks part of the bottom chord. Here the blue arrows point away from each other. The rest of the bridge pulls on both ends of this section.\n\nThis pull is called tension. Switch to Top chord and compare the arrows. The squeeze at the top and the pull at the bottom work together to resist bending.',
    ...chords,related:['top','web']
  },
  web:{
    name:'Web members',subtitle:'A pattern of triangles',
    body:'Start at the highest blue dot. Follow the sloping yellow beam down toward the middle of the bridge. Then follow the bottom edge and go straight up to complete a triangle.\n\nThese vertical and diagonal beams form the web. On this Pratt truss the main diagonals slope down toward the center from both sides. Advance four steps from reset to see the pattern as the railcar moves away.',
    source:'Baylor University · Truss bridges',
    url:'https://web.ecs.baylor.edu/faculty/grady/_29_Trusses.pdf#page=9',
    related:['top','bottom','deck']
  },
  deck:{
    name:'Track deck',subtitle:'From the rails to the trusses',
    body:'Look up from under the track. Two blue beams called stringers run along the rails. The yellow floor beams run across the track underneath them. Follow one to the joints on either side.\n\nThe wheels press down on the rails. The wooden ties spread that load to the stringers. The floor beams pass it to the two side trusses, which carry it to the end supports.',
    ...chords,related:['bottom','web']
  }
}
