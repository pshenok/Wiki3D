const hearing={source:'NIH · How Do We Hear?',url:'https://www.nidcd.nih.gov/health/how-do-we-hear'}
const anatomy={source:'Cleveland Clinic · Ear',url:'https://my.clevelandclinic.org/health/body/24048-ear'}
export const articles={
  pinna:{
    name:'Outer ear',subtitle:'Collecting sound',
    body:'Trace the curved rim down toward the earlobe. The visible part of the outer ear is called the pinna or auricle. Skin covers its ridges of cartilage.\n\nThe folds surround a hollow that leads to the ear canal. Sound entering that passage is still a vibration in air.',
    ...anatomy,related:['canal','eardrum']
  },
  canal:{
    name:'Ear canal',subtitle:'Sound traveling through air',
    body:'Find the yellow ring in the open side of the ear canal. Press Step a few times. Is the ring getting closer to the blue eardrum or farther away?\n\nEach ring marks a passing change in air pressure. The wave travels toward the eardrum and makes it vibrate. The air itself moves back and forth over short distances. The model slows this motion down.',
    ...hearing,related:['pinna','eardrum']
  },
  eardrum:{
    name:'Eardrum',subtitle:'The tympanic membrane',
    body:'Find the blue membrane inside the white rim. Press Step four times. Watch where the first bone touches the membrane. Does the rim move too?\n\nFour more steps bring the center back to its starting point. The rim stays still. This model slows the vibration and makes it much larger so you can see it.\n\nSound waves make this membrane vibrate. A tiny bone attached to it picks up that movement and passes it along a chain in the middle ear.',
    ...hearing,related:['ossicles','canal']
  },
  ossicles:{
    name:'Middle ear bones',subtitle:'Malleus, incus and stapes',
    body:'Find the long handle touching the blue eardrum. In this close-up, the peach bone is the malleus, or hammer. Follow it up to the gold incus, or anvil. Its long arm reaches the purple stapes, or stirrup. Can you see through the opening between its two arms?\n\nPress Step four times. Watch the handle and the flat foot of the stirrup move together.\n\nThe chain transfers vibration to the fluid of the inner ear. The foot of the stapes moves against a small opening called the oval window.',
    source:'Cleveland Clinic · Ossicles',url:'https://my.clevelandclinic.org/health/body/ossicles',related:['cochlea','eardrum']
  },
  cochlea:{
    name:'Cochlea',subtitle:'From vibration to a nerve signal',
    body:'Follow the yellow dot along the pale line. To trace the spiral yourself, pause and press Reset. Press Step 16 times to move from the broad base to the narrow tip. Where does the spiral curl most tightly?\n\nThe dot is a guide. The cochlea is filled with fluid. Vibrations entering its broad end set up a wave along an internal membrane. Sensory hair cells respond as their tiny projections bend.\n\nDifferent regions respond best to different pitches. High pitches peak near the base and low pitches farther into the spiral.',
    ...hearing,related:['nerve','ossicles','balance']
  },
  nerve:{
    name:'Auditory nerve',subtitle:'Messages for the brain',
    body:'Find the yellow bundle coming out from behind the blue spiral. Press Step and watch the bright blue ring. Which way does it travel?\n\nThe ring marks electrical activity in the nerve fibers. The fibers themselves stay in place. After eight steps, the model repeats.\n\nSound first entered the ear as a pressure wave in air. By this stage the auditory nerve carries electrical signals toward the brain, which interprets them as sounds.',
    ...hearing,related:['cochlea','balance']
  },
  balance:{
    name:'Semicircular canals',subtitle:'Sensing head movement',
    body:'Find the three openings. Trace each colored loop back to the round chamber. Now rotate the model until one loop looks like a line. Can you still see through the other two?\n\nEach canal curves in a different plane. Together they help you sense turns in different directions. When your head turns, fluid in the canals moves relative to their walls. Sensory cells detect this motion and signals travel along the vestibular nerve. Switch to the full ear to find the blue spiral nearby. It serves hearing.',
    ...anatomy,related:['cochlea','nerve']
  }
}
