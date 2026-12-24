const drawing={
  source:'University of Chicago · Double-action steam engine',
  url:'https://geosci.uchicago.edu/~moyer/GEOS24705/2018/Slides/GEOS24705_Lecture6.pdf#page=24'
}
const mechanism={
  source:'UC Davis · Engineering Fundamentals',
  url:'https://faculty.engineering.ucdavis.edu/erickson/wp-content/uploads/sites/58/2014/02/Engineering-Fundamentals-thermo.pdf#page=46'
}
export const articles={
  cylinder:{
    name:'Cylinder',subtitle:'Two working spaces',
    body:'The cutaway shows a chamber on each side of a metal piston. The orange color marks the side connected to the steam supply. Blue marks the side open to the exhaust.\n\nAs the valve changes position, the two spaces exchange roles. This double-acting design can produce a power stroke in each direction. The boiler that supplies the steam is outside the model.',
    ...drawing,related:['valve','piston']
  },
  piston:{
    name:'Piston',subtitle:'Turning pressure into a push',
    body:'The silver disc separates the two ends of the cylinder. Higher steam pressure on one side pushes the piston toward the lower-pressure side. The dark rings help seal the gap around its rim.\n\nWatch the straight piston rod move with the disc. At the other end it meets a sliding block called a crosshead, which keeps the rod moving along the cylinder axis.',
    ...drawing,related:['rod','cylinder']
  },
  rod:{
    name:'Connecting rod',subtitle:'From a straight path to a circle',
    body:'Follow the large silver bar between two pins. The pin at the sliding block travels horizontally. The other pin traces a circle around the flywheel shaft.\n\nThe rod tilts as the crank turns, keeping the two pins a fixed distance apart. The straight guides at the crosshead take the sideways force caused by this tilt.',
    ...mechanism,related:['piston','flywheel']
  },
  flywheel:{
    name:'Flywheel',subtitle:'Carrying the crank past dead center',
    body:'Twice in each turn, the connecting rod points straight through the axis of the shaft. At that instant its push cannot turn the crank. These positions are called dead centers.\n\nThe rotating wheel stores energy. Its heavy rim helps the shaft carry on through each dead center. The model holds the speed constant to make the motion easier to follow.',
    source:'Cornell University · Kinematics of Machines',
    url:'https://ecommons.cornell.edu/server/api/core/bitstreams/ff57df21-3337-4151-a551-72a45292c49d/content#page=10',
    related:['rod','cylinder']
  },
  valve:{
    name:'Slide valve',subtitle:'Alternating supply and exhaust',
    body:'The gold slide moves across three ports. The two outer ports lead to opposite ends of the cylinder. The middle port carries exhaust away.\n\nWhen the slide moves to the right, steam can enter the left port while the hollow under the slide connects the right port to the exhaust. The connections reverse on the return stroke. The valve linkage and timing are simplified.',
    ...drawing,related:['cylinder','piston']
  }
}
