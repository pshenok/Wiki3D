const development={source:'OpenStax · Biology 2e, 32.2',url:'https://openstax.org/books/biology-2e/pages/32-2-pollination-and-fertilization'}
const growth={source:'North Dakota State University · Soybean Growth',url:'https://www.ndsu.edu/agriculture/extension/publications/soybean-growth-and-management-quick-guide'}
export const articles={
  coat:{
    name:'Seed coat',subtitle:'The protective covering',
    body:'The brown covering around the bean is the seed coat. It surrounds the embryo and its food reserves.\n\nDuring germination the seed absorbs water and the growing root breaks through. The animation separates the coat into two pieces so you can see the seed leaves inside.',
    ...development,related:['cotyledons','root']
  },
  cotyledons:{
    name:'Cotyledons',subtitle:'Two seed leaves',
    body:'The thick yellow-green halves are part of the embryo. In beans these seed leaves store food for early growth.\n\nWatch the pair separate. The thinner green leaves that appear above them belong to the growing shoot. A seed can begin growing before those leaves unfold.',
    ...development,related:['shoot','coat']
  },
  root:{
    name:'First root',subtitle:'The radicle emerges',
    body:'Watch the lower tip of the embryo. The first root, called the radicle, extends downward before the shoot opens its leaves.\n\nSmaller roots grow out from the main root. The model leaves out the soil so you can see how this branching system develops below the seed.',
    ...growth,related:['shoot','coat']
  },
  shoot:{
    name:'Shoot',subtitle:'Lifting the seed leaves',
    body:'The short stem below the seed leaves is the hypocotyl. In a bean seedling it elongates and straightens, lifting the cotyledons.\n\nAbove them, the first true leaves unfold. The sequence repeats in seconds, compressing a process that takes days.',
    ...growth,related:['cotyledons','root']
  }
}
