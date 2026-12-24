const source={source:'Cleveland Clinic · Teeth',url:'https://my.clevelandclinic.org/health/articles/24655-teeth'}
export const articles={
  enamel:{
    name:'Enamel',subtitle:'The outer surface of the crown',
    body:'Turn the molar to see the white cap follow the bumps on its chewing surface. These bumps help crush food.\n\nEnamel covers the crown, the part of the tooth above the gum. It is the hardest substance in the human body. A different tissue covers the roots.',
    ...source,related:['dentin','root']
  },
  dentin:{
    name:'Dentin',subtitle:'The layer beneath the enamel',
    body:'The broad golden layer lies between the white cap and the pink center. Follow it from the crown into the two roots.\n\nDentin is less hard than enamel. Together these layers surround the soft tissue at the center of the tooth.',
    ...source,related:['enamel','pulp']
  },
  pulp:{
    name:'Dental pulp',subtitle:'Living tissue in a hard shell',
    body:'Zoom in on the pink chamber. It narrows into passages through the roots. The colored strands represent nerves and small blood vessels.\n\nThe pulp also contains connective tissue. The model enlarges its vessels so you can follow their course into the tooth.',
    ...source,related:['dentin','root']
  },
  root:{
    name:'Roots',subtitle:'Anchors in the jaw',
    body:'Look below the broad crown to find two tapering roots. The surrounding gum and jaw have been removed to reveal their full length.\n\nA tissue called cementum covers each root. Fibers of the periodontal ligament help secure the tooth in its socket.',
    ...source,related:['pulp','enamel']
  }
}
