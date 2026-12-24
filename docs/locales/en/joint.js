const ref={
  source:'Association for Advancing Automation · Universal joint engineering',
  url:'https://www.automate.org/motion-control/tech-papers/universal-joint-engineering'
}
export const articles={
  input:{
    name:'Input shaft',subtitle:'A fork on the driving shaft',
    body:'Follow the orange fork, called a yoke, as the input shaft turns. The round caps on its two arms sit opposite one another. They support one pair of pivots on the central cross.\n\nThe shaft turns steadily while its partner points uphill. A universal joint, also called a Cardan joint, transmits rotation between these angled shafts.',
    ...ref,related:['cross','output']
  },
  cross:{
    name:'Cross',subtitle:'Two perpendicular pivot axes',
    body:'The silver centerpiece has four short projections called trunnions. Each opposite pair fits into a different fork. The two pivot axes stay at right angles.\n\nWatch the cross rock inside the orange and blue forks. The pivots let the cross change orientation throughout a turn while keeping both shafts mechanically coupled.',
    ...ref,related:['input','output']
  },
  output:{
    name:'Output shaft',subtitle:'One turn with a changing speed',
    body:'The blue shaft completes one revolution for each turn of the orange shaft. At the angle shown, their instantaneous speeds differ through most of that turn.\n\nFollow the blue fork through a full revolution. It speeds up and slows down twice as the input turns steadily. This speed variation disappears when the two axes line up.',
    source:'SAE International · Action of universal joints',
    url:'https://saemobilus.sae.org/papers/action-application-construction-universal-joints-260040',
    related:['cross','input']
  }
}
