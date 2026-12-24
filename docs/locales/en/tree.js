const guide={source:'Arbor Day Foundation · Anatomy of a Tree',url:'https://www.arborday.org/tree-guide/anatomy-tree'}
const handbook={source:'Washington State University · Gardener’s Handbook',url:'https://wpcdn.web.wsu.edu/wp-ecommerce/uploads/sites/2/woocommerce_uploads/EC001_PNW-Gardeners-Handbook-All-chapters-Oct6-jo5zsc.pdf#page=28'}
export const articles={
  bark:{
    name:'Outer bark',subtitle:'A protective surface',
    body:'Turn the trunk around to see its rough outer surface. The ridges in this model represent one pattern of bark. Other trees have smoother surfaces or shed thin layers.\n\nThe outer bark reduces water loss and helps protect the tree from heat, cold and insects.',
    ...guide,related:['phloem','cambium']
  },
  phloem:{
    name:'Phloem',subtitle:'Moving sugars through inner bark',
    body:'Follow the gold markers down the inner bark. They represent one route that sugars made in the leaves can take toward the roots.\n\nPhloem also supplies growing shoots and other tissues that need sugar. Depending on the source and destination, transport can occur in different directions in different tubes.',
    ...handbook,related:['sapwood','cambium']
  },
  cambium:{
    name:'Vascular cambium',subtitle:'How a trunk grows wider',
    body:'Look for the thin lime-green layer between inner bark and wood. Its thickness is exaggerated to make it easier to find.\n\nCells in this layer divide. They add new wood, or xylem, toward the inside and new phloem toward the outside. This increases the diameter of the trunk.',
    ...handbook,related:['phloem','sapwood']
  },
  sapwood:{
    name:'Sapwood',subtitle:'Water moving toward the leaves',
    body:'The pale band of wood near the outside is sapwood. Blue markers show a path for water and dissolved minerals moving upward from the roots.\n\nLook down at the cut surface to see growth rings. In a seasonally growing tree, differences in the wood made at different times of year can reveal annual rings.',
    ...handbook,related:['heartwood','phloem','cambium']
  },
  heartwood:{
    name:'Heartwood',subtitle:'The older core of a trunk',
    body:'The darker rings near the center represent older wood. They formed when the tree was narrower and the outside of the trunk lay closer to the center.\n\nAs layers of newer sapwood take over water transport, older wood can become heartwood. Its cells are dead, but the wood still helps support the tree.',
    ...guide,related:['sapwood','bark']
  }
}
