const basic={source:'American Society for Engineering Education · Arch bridges',
  url:'https://peer.asee.org/learning-advanced-mathematics-through-engineering-design-resource-exchange.pdf#page=5'}
const detail={source:'PennDOT · Stone arch bridge anatomy',
  url:'https://www.pa.gov/content/dam/copapwp-pagov/en/penndot/documents/programs-and-doing-business/cultural-resources/documents/1-04092018-soi-training-rehab.pdf#page=33'}
export const articles={
  keystone:{
    name:'Keystone',subtitle:'Closing the arch',
    body:'The highlighted wedge at the crown is the keystone. It is wider at the top than at the bottom, just like its neighbors. In the close view it slides forward to reveal its shape.\n\nDuring construction a temporary frame called centering supports the stones. Once the ring is complete, the wedges can press against each other and carry the load. The sliding motion here is an exploded view.',
    source:'De Anza College · Roman arch construction',
    url:'https://dadev.deanza.edu/faculty/karmiyael/artsoneb/documents/Rome.pdf#page=9',
    related:['stones','abutments']
  },
  stones:{
    name:'Arch stones',subtitle:'Wedges in compression',
    body:'Follow a joint from the inside curve of the arch toward the outside. The gaps follow radial lines, allowing the wedge-shaped stones, or voussoirs, to fit around a semicircle.\n\nStone handles compression well. Each wedge presses on its neighbors, transferring the load around the curve to the supports. The blocks in this model extend across the full width of the opening.',
    ...detail,related:['keystone','abutments']
  },
  abutments:{
    name:'Abutments',subtitle:'Resisting the outward push',
    body:'The curved ring starts on broad stone supports on either side of the river. These abutments carry the vertical weight and resist the sideways thrust of the arch.\n\nTrace the load from the center toward either bank. Both ends of the arch tend to push outward. The supports and the ground behind them help keep the opening from spreading.',
    ...basic,related:['stones','deck']
  },
  deck:{
    name:'Deck',subtitle:'A level crossing over a curve',
    body:'The road stays almost level while the arch below it rises toward the center. The masonry between the opening and the road is deepest near the banks.\n\nThe side walls above the curved ring are called spandrel walls. In a filled arch they retain material between the walls. Loads from the road reach the masonry arch below.',
    ...detail,related:['stones','abutments']
  }
}
