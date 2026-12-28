const anatomy={source:'NINDS · Brain Basics',url:'https://www.ninds.nih.gov/health-information/public-education/brain-basics/brain-basics-life-and-death-neuron'}
const signaling={source:'OpenStax · How Neurons Communicate',url:'https://openstax.org/books/biology-ap-courses-2e/pages/26-2-how-neurons-communicate'}
export const articles={
  dendrites:{
    name:'Dendrites',subtitle:'Branches that receive messages',
    body:'Start at the fine orange tips around the cell body and trace a branch inward. These branching extensions are dendrites. A single neuron can receive signals from many other cells along them.\n\nAt many synapses, a nearby neuron releases chemical messengers into a tiny gap. Receptors on a dendrite can respond to those messengers.',
    ...anatomy,related:['soma','terminals']
  },
  soma:{
    name:'Cell body',subtitle:'The soma of a neuron',
    body:'The thick region where the dendrites converge is called the soma. The purple area shows the nucleus inside. It contains genetic information that helps direct the cell’s activities.\n\nNotice the difference between the branching dendrites and the single long extension leaving the cell body. That longer extension is the axon.',
    ...anatomy,related:['dendrites','axon']
  },
  axon:{
    name:'Axon',subtitle:'A traveling change in voltage',
    body:'Follow the arrows from the cell body toward the branching tips. Each yellow ring marks a spot where the axon renews an electrical signal called an action potential. No glowing particle travels through the axon.\n\nAn action potential involves a brief change in voltage across the cell membrane. The animation slows the signal and shortens the axon to show its path.',
    ...signaling,related:['myelin','terminals']
  },
  myelin:{
    name:'Myelin',subtitle:'An insulating sheath with gaps',
    body:'Press Step to follow the signal from one gap to the next. Blue segments of myelin wrap the axon. Each small gap exposes a stretch of its membrane called a node of Ranvier.\n\nMyelin reduces current leakage. Current spreads under the insulation, and the action potential is regenerated at successive nodes. This speeds up transmission along the axon.',
    ...signaling,related:['axon','soma']
  },
  terminals:{
    name:'Axon terminals',subtitle:'Where the signal reaches another cell',
    body:'The gold tips mark the ends of branches of the axon. When an action potential reaches one of these terminals, it can trigger the release of chemical messengers called neurotransmitters.\n\nAt a chemical synapse, the messengers cross a tiny gap to act on another cell. Here the model stops at the sending side of that gap.',
    ...signaling,related:['axon','dendrites']
  }
}
