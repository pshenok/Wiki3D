const source='NASA Science · Earth’s Atmosphere'
const url='https://science.nasa.gov/earth/earth-atmosphere/earths-atmosphere-a-multi-layered-cake/'
export const articles={
  troposphere:{
    name:'Troposphere',
    subtitle:'The layer we live in',
    body:'Find the white clouds just above the mountains. Most of our weather takes place here, in the lowest layer of the atmosphere. The air generally gets colder as you climb.\n\nThe top lies about 12 kilometers above the ground on average. It rises higher over the equator than over the poles. The diagram stretches the lower layers to make them visible.',
    source,url,related:['stratosphere','mesosphere']
  },
  stratosphere:{
    name:'Stratosphere',
    subtitle:'A reversal in temperature',
    body:'The balloon marks a region extending up to about 50 kilometers. Unlike in the layer below, temperatures here generally rise with altitude.\n\nOzone in the stratosphere absorbs ultraviolet radiation from the Sun. That absorption heats the air and reduces the amount of harmful ultraviolet radiation reaching the surface.',
    source,url,related:['troposphere','mesosphere']
  },
  mesosphere:{
    name:'Mesosphere',
    subtitle:'A brief streak of light',
    body:'The bright streak stands for a meteor. Many small objects entering the atmosphere from space burn up here, roughly 50 to 80 kilometers above Earth.\n\nAir temperature decreases with height again. The upper edge of the mesosphere is among the coldest places in Earth’s atmosphere.',
    source,url,related:['stratosphere','thermosphere']
  },
  thermosphere:{
    name:'Thermosphere',
    subtitle:'The altitude of auroras',
    body:'The rippling green curtain represents an aurora. These lights occur high above the familiar weather of the troposphere, where the air is extremely thin.\n\nTemperatures climb again in the thermosphere. In this diagram the layer extends from about 80 to 700 kilometers, though the transition heights can change.',
    source,url,related:['mesosphere','exosphere']
  },
  exosphere:{
    name:'Exosphere',
    subtitle:'A gradual fade into space',
    body:'The uppermost band represents the exosphere. Gas particles are so widely separated that they rarely collide. Some can escape Earth altogether.\n\nThe satellite gives a sense of the setting. The outer edge of the diagram is a drawing boundary. The real atmosphere thins gradually into space.',
    source,url,related:['thermosphere','troposphere']
  }
}
