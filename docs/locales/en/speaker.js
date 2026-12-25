const motor={
  source:'Georgia State University · HyperPhysics, Loudspeakers',
  url:'https://hyperphysics.phy-astr.gsu.edu/hbase/Audio/spk.html'
}

export const articles={
  cone:{
    name:'Cone',
    subtitle:'A moving diaphragm',
    body:'Look at the large gold surface. The voice coil drives the cone at its narrow end. Its broad face pushes on a much larger area of air than the coil could move by itself.\n\nAs the cone moves forward, nearby air compresses. As it moves back, pressure drops. Repeated pressure changes travel away from the speaker as a sound wave.',
    source:'STMicroelectronics · Loudspeaker characterization and compensation',
    url:'https://www.st.com/resource/en/application_note/an3340-loudspeaker-characterization-and-compensation-stmicroelectronics.pdf#page=5',
    related:['air','suspension','coil']
  },
  coil:{
    name:'Voice coil',
    subtitle:'Electric current becomes motion',
    body:'The copper winding sits on a light cylindrical sleeve. A changing electric current flows around the winding in the field of a permanent magnet. The magnetic force acts along the axis of the cylinder.\n\nReversing the current reverses the force. Watch the winding and its sleeve move together while the surrounding metal stays still. The sleeve carries this motion to the cone.',
    ...motor,
    related:['magnet','cone']
  },
  magnet:{
    name:'Magnet',
    subtitle:'A field across a narrow gap',
    body:'The blue ring represents the permanent magnet. Steel parts guide its field across a circular gap around the central pole. Part of the copper winding sits inside that gap.\n\nThe field stays in place while the current in the coil changes. This allows the same assembly to drive the cone both forward and backward.',
    ...motor,
    related:['coil','suspension']
  },
  suspension:{
    name:'Suspension',
    subtitle:'Flexible connections at both ends',
    body:'Find the turquoise roll around the wide end of the gold cone. This is the surround. Press Step and compare its two edges. Which one follows the cone? Which one stays attached to the fixed frame?\n\nNow look for the purple folds beside the copper winding. This flexible disk is called the spider. It guides the narrow end and keeps the coil centered in its gap. Together these two flexible parts help return the cone to its resting position.',
    source:'PreSonus · A Brief Tutorial on Loudspeakers',
    url:'https://pae-web.presonusmusic.com/downloads/products/pdf/a-brief-tutorial-on-loudspeakers-2020.pdf#page=3',
    related:['cone','coil']
  },
  air:{
    name:'Sound wave',
    subtitle:'Watch a single parcel of air',
    body:'Press Step and watch the center of the gold dot. Can it move past either end of the short gold line? Now follow a crowded band of blue dots as it passes the gold one. The pattern travels even as each parcel of air stays near its starting point.\n\nA crowded band represents a compression. A more open region represents a rarefaction. The motion of the air is parallel to the direction the wave travels, which makes this a longitudinal wave.',
    source:'OpenStax · University Physics Vol. 1, 17.1',
    url:'https://openstax.org/books/university-physics-volume-1/pages/17-1-sound-waves',
    related:['cone','coil']
  }
}
