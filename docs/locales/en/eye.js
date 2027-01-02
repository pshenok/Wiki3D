const vision={source:'National Eye Institute · How the Eyes Work',url:'https://www.nei.nih.gov/eye-health-information/healthy-vision/how-eyes-work'}
export const articles={
  cornea:{
    name:'Cornea',subtitle:'The first bend in the light path',
    body:'Choose Whole model and press Step to follow the three yellow rays from the left. They change direction as they enter the clear dome at the front of the eye. That dome is the cornea.\n\nThe light continues through the pupil to the lens. Both the cornea and the lens help bring the rays together on the retina. The drawing exaggerates their bends so you can follow the path.',
    ...vision,related:['iris','lens']
  },
  iris:{
    name:'Iris',subtitle:'A ring around an opening',
    body:'Switch between bright and dim light. Watch the hole in the middle of the blue ring. Which part of the ring stays in place?\n\nThe blue ring is the iris. Its muscles change the size of the opening, called the pupil. Light passes through the pupil to reach the lens. The whole-eye view keeps the opening fixed so you can follow the rays.',
    source:'Cleveland Clinic · Iris',url:'https://my.clevelandclinic.org/health/body/22502-iris',related:['cornea','lens']
  },
  lens:{
    name:'Lens',subtitle:'Fine focus for near and far',
    body:'Switch between Far away and Up close. Watch the two curved faces of the lens. The small strands around its rim are fibers called zonules. They suspend it from the ciliary body.\n\nTo focus on something nearby, the ciliary muscle contracts and the fibers slacken. The lens becomes rounder, bending the light more strongly. The model exaggerates the change so you can see it.',
    source:'Cleveland Clinic · Eye Lens',url:'https://my.clevelandclinic.org/health/body/eye-lens-crystalline-lens',related:['iris','retina']
  },
  retina:{
    name:'Retina',subtitle:'From light to an electrical signal',
    body:'In the cutaway, the orange lining curves around the back of the eye. This is where the yellow rays meet. The fine branches over its surface represent blood vessels.\n\nPhotoreceptors in the retina respond to light by changing their electrical activity. Signals from the retina pass to the brain through the optic nerve.',
    ...vision,related:['lens','nerve']
  },
  nerve:{
    name:'Optic nerve',subtitle:'A connection to the brain',
    body:'Press Step to move the ring.\n\nThe blue-green ring marks an electrical signal moving through bundles of nerve fibers in the optic nerve. The model slows the journey down.\n\nThe retina converts light into electrical signals. The optic nerve carries those signals toward the brain, where they help build the picture you see.',
    source:'Cleveland Clinic · Optic Nerve',url:'https://my.clevelandclinic.org/health/body/22261-optic-nerve',related:['retina','sclera']
  },
  sclera:{
    name:'Sclera',subtitle:'The white of the eye',
    body:'Turn the cutaway over to see how far the white outer layer extends around the back of the eyeball. Only part of that layer is visible when you look in a mirror.\n\nThe sclera is strong connective tissue. It helps the eye hold its shape and protects the delicate structures inside.',
    source:'Cleveland Clinic · Sclera',url:'https://my.clevelandclinic.org/health/body/22088-sclera',related:['cornea','retina']
  }
}
