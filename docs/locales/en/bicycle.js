export const articles = {
  pedals:{
    name:'Pedals',
    subtitle:'Two rotations at once',
    body:'Watch the near pedal as it travels around the large front gear. Its platform stays level in this model, as if a rider were keeping a foot flat on it.\n\nThe platform turns on bearings around a short axle called a spindle. The spindle moves with the crank arm, while the bearings let the rider change the angle of the foot independently.',
    source:'Princeton University · Human Power and Propulsion',
    url:'https://www.princeton.edu/~maelabs/hpt/pro/human_10.htm',
    related:['cranks','chainring']
  },
  cranks:{
    name:'Crank arms',
    subtitle:'Levers on a common axis',
    body:'The two arms point in opposite directions. As one pedal descends, the other rises. Both arms turn about the same axis at the center of the chainring.\n\nImagine pushing straight down on a pedal. A horizontal arm gives that push its longest lever arm. When the pedal is directly above or below the axis, the same downward push produces no turning effect.',
    source:'William & Mary · Cohee, pedal force study',
    url:'https://physics.wm.edu/Seniorthesis/SeniorThesis2008/Cohee.pdf#page=5',
    related:['pedals','chainring']
  },
  chainring:{
    name:'Chainring',
    subtitle:'32 teeth on the driving wheel',
    body:'The large toothed ring turns with the cranks. Its teeth fit into gaps between the chain rollers. Look for the gold mark to see one complete turn.\n\nA full revolution moves the chain forward by 32 roller spacings, one for each tooth. The same length of chain passes the smaller rear sprocket in that time.',
    source:'Exploratorium · Science of Cycling',
    url:'https://annex.exploratorium.edu/cycling/gears3.html',
    related:['cranks','chain','sprocket']
  },
  chain:{
    name:'Chain',
    subtitle:'A flexible loop of rigid links',
    body:'Follow the orange link as it passes the teeth. Its side plates travel in a straight line between the two wheels, then the links pivot at their pins to wrap around each curve.\n\nThe rollers sit between the teeth. The upper run of chain pulls the rear sprocket forward while the lower run carries the links back. The model keeps both runs straight and omits slack.',
    source:'Sheldon Brown · Bicycle chain and sprocket life',
    url:'https://sheldonbrown.com/chain-life/',
    related:['chainring','sprocket']
  },
  sprocket:{
    name:'Rear sprocket',
    subtitle:'16 teeth on the driven wheel',
    body:'Count how many times the gold mark comes around while the crank makes one turn. Both wheels turn in the same direction, but the rear sprocket spins twice as fast.\n\nDivide the 32 teeth on the chainring by the 16 on the sprocket to get a ratio of 2 to 1. A larger rear sprocket would reduce the number of turns for the same pedal motion.',
    source:'Exploratorium · Gear exploration',
    url:'https://annex.exploratorium.edu/cycling/gears3.html',
    related:['chainring','chain']
  }
}
