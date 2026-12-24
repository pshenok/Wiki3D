const nasa={
  source:'NASA Science · Comet Facts',
  url:'https://science.nasa.gov/solar-system/comets/facts/'
}
const esa={
  source:'European Space Agency · Structure of a comet',
  url:'https://www.esa.int/media/structure-of-a-comet-en-270391'
}
export const articles={
  nucleus:{
    name:'Nucleus',
    subtitle:'A small, frozen center',
    body:'A comet’s solid center contains ices and dust. Its surface can be rough enough to cast deep shadows. The two lobes here represent one possible shape. The nucleus is enlarged so you can inspect it.\n\nAs the comet approaches the Sun, ice can pass directly into gas. Gas escaping from active patches carries grains of dust away from the surface.',
    ...nasa,related:['coma','dust']
  },
  coma:{
    name:'Coma',
    subtitle:'A temporary atmosphere',
    body:'Look for the haze wrapped around the nucleus. This cloud of escaping gas and dust is the coma. Its bright appearance can make a small solid nucleus hard to spot from a distance.\n\nSunlight heats the surface and releases more gas as the comet approaches the Sun. A coma can grow to hundreds of thousands of kilometers across and supply material to both tails.',
    ...nasa,related:['nucleus','dust','ions']
  },
  dust:{
    name:'Dust tail',
    subtitle:'Sunlight on tiny grains',
    body:'The broad, curved fan represents grains of dust from the coma. The grains scatter sunlight, giving this tail a pale yellow or whitish appearance.\n\nThe pressure of sunlight pushes grains outward. They also carry the orbital motion they had when they left the comet. The result can be a sweeping curve toward the comet’s path.',
    ...esa,related:['ions','coma']
  },
  ions:{
    name:'Ion tail',
    subtitle:'Gas shaped by the solar wind',
    body:'The narrower blue streamer is made of electrically charged gas, or plasma. Carbon monoxide ions can give this tail its blue glow.\n\nThe solar wind sweeps the plasma away from the Sun. Follow the line of the blue tail back through the nucleus to find the direction of the Sun. It lies beyond the left side of the opening view.',
    ...esa,related:['dust','coma']
  }
}
