const source={source:'OpenStax · Biology, 30.4',url:'https://openstax.org/books/biology/pages/30-4-leaves'}
export const articles={
  cuticle:{
    name:'Cuticle',subtitle:'A waxy surface',
    body:'The dark green sheet covers a row of pale cells called the upper epidermis. In a real leaf, the cuticle is a thin waxy coating.\n\nThe coating helps reduce water loss. Its thickness varies among plants. The model makes it thick enough to see from the side.',
    ...source,related:['palisade','stomata']
  },
  palisade:{
    name:'Palisade layer',subtitle:'Columns of photosynthetic cells',
    body:'The long green cells stand side by side just under the upper surface. This tightly packed tissue is called palisade mesophyll.\n\nThe darker green bodies represent chloroplasts. Here, light energy helps the plant make sugars using carbon dioxide and water.',
    ...source,related:['spongy','vein']
  },
  spongy:{
    name:'Spongy layer',subtitle:'Room for gas exchange',
    body:'Compare the rounded cells with the closely packed columns above. The loose arrangement leaves air spaces between cells.\n\nThese spaces connect with pores in the leaf surface. Gases such as carbon dioxide can diffuse through them to the cells inside the leaf.',
    ...source,related:['stomata','palisade']
  },
  vein:{
    name:'Leaf vein',subtitle:'Two transport tissues',
    body:'Look at the open ends of the tubes in the middle of the section. The larger blue tubes represent xylem, which carries water and minerals into the leaf.\n\nThe golden tubes represent phloem. Sugars produced in the leaf can travel through this tissue to growing or storage parts of the plant.',
    ...source,related:['palisade','spongy']
  },
  stomata:{
    name:'Stomata',subtitle:'Pores that change width',
    body:'Turn the leaf upside down to see two curved guard cells. The opening between them is a stoma. A leaf usually has many such pores, called stomata.\n\nGuard cells regulate how wide the pore opens. This affects how readily carbon dioxide enters the leaf and water vapor leaves it.',
    ...source,related:['spongy','cuticle']
  }
}
