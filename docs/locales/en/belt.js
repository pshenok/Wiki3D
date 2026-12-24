const ref={
  source:'University of Rochester · Belt and pulley systems',
  url:'https://www.cs.rochester.edu/u/nelson/courses/csc_robocon/robot_manual/joints.html'
}
export const articles={
  driver:{
    name:'Driver',subtitle:'The smaller input pulley',
    body:'The purple pulley is the driver. Its shaft supplies the rotation that sets the belt moving. Friction at the rim transfers force to the belt.\n\nWatch the gold dot on the driver. On every turn the pulley advances the belt by one circumference, assuming the surfaces stay in contact without slipping.',
    ...ref,related:['driven','belt']
  },
  belt:{
    name:'Flat belt',subtitle:'Carrying motion between shafts',
    body:'Follow the gold stripe along the dark loop. It travels in a straight line between the rims and bends smoothly around each pulley. Tension keeps the belt against the curved surfaces.\n\nThe belt carries the same linear speed to both rims. This example has an open loop, so the two pulleys turn in the same direction.',
    ...ref,related:['driver','driven']
  },
  driven:{
    name:'Driven pulley',subtitle:'Two turns for every five',
    body:'The large copper-colored wheel receives power through the belt. Its radius is two and a half times the radius of the small input pulley.\n\nA larger circumference means more belt must pass for one full turn. Count five rotations of the small pulley in the time the large one completes two.',
    source:'DT Online · Modelling pulleys',
    url:'https://wiki.dtonline.org/index.php/Modelling_Pulleys',
    related:['belt','driver']
  }
}
