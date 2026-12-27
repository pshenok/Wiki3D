const vision={source:'National Eye Institute · How the Eyes Work',url:'https://www.nei.nih.gov/eye-health-information/healthy-vision/how-eyes-work'}
export const articles={
  cornea:{
    name:'Cornea',subtitle:'The first bend in the light path',
    body:'Choose Whole model and press Step to follow the three yellow rays from the left. They change direction as they enter the clear dome at the front of the eye. That dome is the cornea.\n\nThe light continues through the pupil to the lens. Both the cornea and the lens help bring the rays together on the retina. The drawing exaggerates their bends so you can follow the path.',
    ...vision,related:['iris','lens']
  },
  iris:{
    name:'Iris',subtitle:'A ring around an opening',
    body:'Look straight at the blue ring. The hole in the middle is the pupil. Light passes through that opening to reach the lens.\n\nThe iris changes the size of the pupil to regulate how much light enters the eye. This model holds the opening at one size.',
    ...vision,related:['cornea','lens']
  },
  lens:{
    name:'Lens',subtitle:'Fine focus for near and far',
    body:'Turn the lens edge-on to see its two curved faces. The small strands around its rim are fibers called zonules. They suspend it from the ciliary body.\n\nTo focus on something nearby, the ciliary muscle contracts and the fibers slacken. The lens becomes rounder, bending the light more strongly.',
    source:'Cleveland Clinic · Eye Lens',url:'https://my.clevelandclinic.org/health/body/eye-lens-crystalline-lens',related:['iris','retina']
  },
  retina:{
    name:'Retina',subtitle:'From light to an electrical signal',
    body:'In the cutaway, the orange lining curves around the back of the eye. This is where the yellow rays meet. The fine branches over its surface represent blood vessels.\n\nPhotoreceptors in the retina respond to light by changing their electrical activity. Signals from the retina pass to the brain through the optic nerve.',
    ...vision,related:['lens','nerve']
  },
  nerve:{
    name:'Optic nerve',subtitle:'A connection to the brain',
    body:'The short gold cable leaves the back of the eye. Its ridges stand for bundles of nerve fibers. The real optic nerve continues far beyond the edge of the model.\n\nThe retina converts light into electrical signals. The optic nerve carries those signals toward the brain, where they help build the picture you see.',
    source:'Cleveland Clinic · Optic Nerve',url:'https://my.clevelandclinic.org/health/body/22261-optic-nerve',related:['retina','sclera']
  },
  sclera:{
    name:'Sclera',subtitle:'The white of the eye',
    body:'Turn the cutaway over to see how far the white outer layer extends around the back of the eyeball. Only part of that layer is visible when you look in a mirror.\n\nThe sclera is strong connective tissue. It helps the eye hold its shape and protects the delicate structures inside.',
    source:'Cleveland Clinic · Sclera',url:'https://my.clevelandclinic.org/health/body/22088-sclera',related:['cornea','retina']
  }
}
