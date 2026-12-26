const fender={
  source:'Fender · Player II Stratocaster',
  url:'https://www.fender.com/products/player-ii-stratocaster?variant=50385547526425'
}
export const articles={
  strings:{
    name:'Steel strings',subtitle:'Where does a vibration start?',
    body:'Follow the red string from the pale nut to the metal bridge. The larger red line shows the same vibration. The yellow dot marks the middle of the string. Press Step four times for one full vibration. Watch the yellow dot cross the thin gray line. What happens to the two white dots at the ends?\n\nA real string moves too fast to follow. Even with the guitar unplugged, you can hear a faint sound. How does that tiny movement reach a loudspeaker?',
    source:'Yamaha · The electric guitar',
    url:'https://www.yamaha.com/en/musical_instrument_guide/electric_guitar/mechanism/',
    related:['pickups','bridge']
  },
  pickups:{
    name:'Magnetic pickups',subtitle:'From motion to voltage',
    body:'The covers are off in this view. Find the six metal poles in each row, one under each string. Trace the copper wire around all six poles. Can you follow it around the ends of the row? This close-up shows just three turns to make the path easy to see.\n\nThe magnets magnetize part of each steel string. When a string moves, the magnetic field through the coil changes. That creates a changing voltage across the wire. A cable carries the selected signal to an amplifier.',
    source:'Yamaha · What are pickups?',
    url:'https://www.yamaha.com/en/musical_instrument_guide/electric_guitar/mechanism/mechanism002.html',
    related:['controls','strings']
  },
  controls:{
    name:'Pickup selector',subtitle:'Three pickups, five choices',
    body:'Find the white switch beside the three round knobs. Press Play and follow the yellow dot along the blue line to the selected pickup. When the path splits, look for two dots. Press Step to compare switch positions. Which pickups are working together?\n\nStart at the bridge end. The five choices are bridge, bridge and middle, middle alone, middle and neck, then neck alone. The model steps back through them in reverse. The dots trace connections, not the direction of electric current. The real wires are hidden inside the guitar.\n\nThe knob nearest the strings sets the volume. The other two adjust the tone.',
    ...fender,related:['pickups','bridge']
  },
  bridge:{
    name:'Bridge and saddles',subtitle:'Six separate supports',
    body:'Count the small metal saddles across the bridge. Each supports one string. Follow the red string to the point where it rests on its saddle. This is one end of the length that vibrates.\n\nLook just above the bridge. The nearest pickup sits at an angle. One end of its row of poles is closer to the saddles than the other.',
    ...fender,related:['strings','pickups']
  }
}
