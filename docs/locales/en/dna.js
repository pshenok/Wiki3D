const nhgri = 'National Human Genome Research Institute'
const glossary = 'https://www.genome.gov/genetics-glossary/'
const biology = 'https://openstax.org/books/biology-2e/pages/3-5-nucleic-acids'
export const articles = {
  backbone:{
    name:'Backbone',subtitle:'Sugar and phosphate',
    body:'Follow either blue strand around the helix. Sugars alternate with phosphate groups along each strand. A base projects inward from each sugar.\n\nThe two backbones run in opposite chemical directions. Their repeating structure stays the same even as the order of the bases changes.',
    source:nhgri,url:glossary+'Phosphate-Backbone',related:['adenine','guanine']
  },
  adenine:{
    name:'Adenine',subtitle:'A · Purine',
    body:'The orange symbol has two joined rings. This is adenine, one of the two larger bases in DNA. The other is guanine.\n\nLook across the pair. The smaller purple base is thymine. Two hydrogen bonds connect it to adenine.',
    source:'OpenStax · Biology 2e, 3.5',url:biology,related:['thymine','bonds','guanine']
  },
  thymine:{
    name:'Thymine',subtitle:'T · Pyrimidine',
    body:'Find the purple ring opposite adenine. A single ring is characteristic of the smaller bases called pyrimidines. Cytosine belongs to the same group.\n\nA typical DNA molecule uses thymine. RNA generally uses another base, uracil, in its place.',
    source:'OpenStax · Biology 2e, 3.5',url:biology,related:['adenine','cytosine']
  },
  guanine:{
    name:'Guanine',subtitle:'G · Purine',
    body:'Guanine is the green, two-ring base. In a standard DNA base pair it faces cytosine. Three gold marks show the hydrogen bonds between them.\n\nCompare this pair with adenine and thymine. Both pairs combine a large base with a small one, which keeps the helix nearly the same width.',
    source:'OpenStax · Biology 2e, 3.5',url:biology,related:['cytosine','adenine','bonds']
  },
  cytosine:{
    name:'Cytosine',subtitle:'C · Pyrimidine',
    body:'The pink ring represents cytosine. It appears in DNA and RNA. In a standard DNA pair its partner is guanine.\n\nA strand’s sequence tells you which bases to expect on the opposite strand. Wherever you see C, look across for G.',
    source:nhgri,url:glossary+'Cytosine',related:['guanine','thymine']
  },
  bonds:{
    name:'Hydrogen bonds',subtitle:'Connections between bases',
    body:'Tilt the pair to see the gold connectors between the rings. Each one stands for a hydrogen bond between the two bases.\n\nCount three between guanine and cytosine. In the adenine and thymine pair you will find two. The symbols show the number of bonds, with individual atoms omitted.',
    source:'OpenStax · Biology 2e, 3.5',url:biology,related:['adenine','guanine','backbone']
  }
}
