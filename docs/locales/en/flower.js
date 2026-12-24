const botany='OpenStax · Biology 2e, 32.1'
const structure='https://openstax.org/books/biology-2e/pages/32-1-reproductive-development-and-structure'
const lily='https://extension.msstate.edu/publications/la-hybrid-lilies-lilium-longiflorum-x-lilium-asiatic-for-the-farmer-florist'
export const articles = {
  tepal:{
    name:'Tepal',subtitle:'A lily’s floral covering',
    body:'Look down into the flower and count the six pink segments. Three form the outer circle and three sit just inside it.\n\nMany flowers have green sepals outside a circle of colorful petals. In lilies the two sets look so similar that botanists call each segment a tepal.',
    source:'Mississippi State University Extension',url:lily,related:['anther','filament']
  },
  anther:{
    name:'Anther',subtitle:'Where pollen develops',
    body:'Follow one of the slender stalks to its orange tip. This is an anther. In a young lily anther, pollen develops inside four small sacs.\n\nThe sacs split when the pollen matures. What looks like a dusting of powder consists of many separate pollen grains.',
    source:botany,url:structure,related:['filament','stigma']
  },
  filament:{
    name:'Filament',subtitle:'Support for the anther',
    body:'The pale stalk below an anther is its filament. Together, the filament and anther form one stamen. This lily has six.\n\nTrace a filament downward to see where the stamens form a circle around the central floral structures.',
    source:botany,url:structure,related:['anther','style']
  },
  stigma:{
    name:'Stigma',subtitle:'Where pollen lands',
    body:'The three rounded lobes at the top of the central stalk make up the stigma. Its sticky surface catches pollen.\n\nWhen a compatible pollen grain lands here, it can germinate. A pollen tube then grows through the style toward the ovary.',
    source:'Mississippi State University Extension',url:lily,related:['anther','style','ovary']
  },
  style:{
    name:'Style',subtitle:'A route to the ovary',
    body:'Follow the green stalk down from the stigma. This is the style. Rotate the flower to see how it rises above the surrounding stamens.\n\nA pollen tube grows through this tissue as it carries sperm cells toward an ovule in the ovary.',
    source:botany,url:structure,related:['stigma','ovary','filament']
  },
  ovary:{
    name:'Ovary',subtitle:'The base of the pistil',
    body:'The style broadens into a green ovary near the base of the flower. Inside, the ovary protects the ovules. Each ovule contains a tiny embryo sac with an egg cell.\n\nAfter fertilization, an ovule can develop into a seed and the ovary into a fruit.',
    source:'OpenStax · Biology 2e, 32.2',url:'https://openstax.org/books/biology-2e/pages/32-2-pollination-and-fertilization',related:['style','stigma']
  }
}
