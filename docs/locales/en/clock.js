export const articles={
  hour:{
    name:'Hour hand',subtitle:'One turn in twelve hours',
    body:'Find the short gold hand. At ten past ten, it has already moved a little beyond the ten o’clock mark. Its movement continues between the hour marks.\n\nThe hour hand turns once for every twelve turns of the minute hand. In this model, two pairs of gears divide the speed by three and then by four.',
    source:'Horopedia · Motion work',url:'https://horopedia.org/motion-work-2/',
    related:['minute','gears']
  },
  minute:{
    name:'Minute hand',subtitle:'One turn in an hour',
    body:'The longer silver hand points toward the minute marks around the rim. It advances through one small division while the red hand completes a full turn.\n\nBoth the minute and hour hands can share the center of the dial because their shafts nest inside one another. The gearing lets the shafts turn independently at different speeds.',
    source:'Horopedia · Minute wheel',url:'https://horopedia.org/minute-wheel-motion-work/',
    related:['hour','second','gears']
  },
  second:{
    name:'Second hand',subtitle:'Sixty divisions per revolution',
    body:'The red hand sweeps past sixty marks in one displayed minute. Time on this dial runs five times faster than real time, so the hand completes a turn every twelve seconds of playback.\n\nThe display uses a smooth sweep to show the ratios clearly. In a mechanical watch the escapement normally lets the train advance in a series of small steps.',
    source:'Horopedia · Counting and transmission',url:'https://horopedia.org/counting-and-transmission-mechanism/',
    related:['minute','balance']
  },
  gears:{
    name:'Gear train',subtitle:'A view through the open back',
    body:'Look for the small central pinion and the larger wheel it drives. Each pair of external gears reverses the direction of rotation. Two pairs give the same direction again.\n\nThis demonstration uses four gear pairs. The first two divide the speed of the seconds shaft by six and then by ten to drive the minute hand. The next two give a further reduction of twelve for the hour hand.',
    source:'Horopedia · Motion work',url:'https://horopedia.org/motion-work-2/',
    related:['minute','hour','balance']
  },
  balance:{
    name:'Balance wheel',subtitle:'A wheel that swings back and forth',
    body:'Follow the red dot on the small gold wheel. As the wheel swings to either side, a fine spiral spring winds and unwinds. Its restoring torque pulls the wheel back toward the middle of its swing.\n\nAn escapement gives the balance small pushes and releases the gear train in steps. This model slows the oscillator separately so you can see it move. The escapement and power source are omitted.',
    source:'Horopedia · Types of escapements',url:'https://horopedia.org/types-of-escapements/',
    related:['gears','second']
  }
}
