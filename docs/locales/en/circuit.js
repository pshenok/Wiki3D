const current={
  source:'OpenStax · Physics, 19.1',
  url:'https://openstax.org/books/physics/pages/19-1-ohms-law'
}
export const articles={
  battery:{
    name:'Battery',
    subtitle:'Two different electric potentials',
    body:'Find the plus sign beside the copper-colored cap. The battery maintains a voltage, or difference in electric potential, between this end and the negative terminal.\n\nWhen the switch closes, a complete path connects the terminals through the lamp. As charge flows around this circuit, chemical energy from the battery supplies energy to the lamp.',
    ...current,related:['wires','switch']
  },
  wires:{
    name:'Wires',
    subtitle:'A path for current',
    body:'The yellow dots show the conventional direction of current in the wires. Follow them from the positive end of the battery along the red wire. The blue wire completes the path back to the negative end.\n\nThe mobile charges in a metal wire are electrons. Their negative charge means that their average drift is opposite to the conventional current. The dots show direction at a speed chosen for the display.',
    ...current,related:['battery','lamp']
  },
  switch:{
    name:'Switch',
    subtitle:'One gap stops the whole loop',
    body:'Watch the end of the arm lift away from the contact. This opens the circuit. The battery still maintains a voltage, but the break in the path stops the steady current everywhere in the loop.\n\nWhen the arm lowers, its metal strip connects the two contacts again. Pause the model as it closes and follow the complete route through the lamp.',
    source:'OpenStax · Physics, 19.2',
    url:'https://openstax.org/books/physics/pages/19-2-series-circuits',
    related:['battery','lamp']
  },
  lamp:{
    name:'Lamp',
    subtitle:'Why the filament glows',
    body:'Inside the glass bulb, a fine coil of wire bridges two supports. When current flows, electrical resistance causes the filament to heat up until it glows.\n\nThe lamp releases energy as visible light and heat. When the switch opens the current stops and the filament cools. The model changes the glow immediately to make the two switch states easy to compare.',
    source:'OpenStax · High School Physics Lab Manual',
    url:'https://assets.openstax.org/oscms-prodcms/media/documents/STUDENT_HS_Physics_Lab_Manual_Full.pdf#page=204',
    related:['switch','wires']
  }
}
