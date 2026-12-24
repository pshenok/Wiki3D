const source='OpenStax · University Physics Vol. 3, 2.4'
const url='https://openstax.org/books/university-physics-volume-3/pages/2-4-thin-lenses'
export const articles={
  object:{
    name:'Object',
    subtitle:'One point on a flame',
    body:'The upright candle is the object. Light spreads out in many directions from each point on it. The diagram traces just three possible rays from near the tip of the flame.\n\nWatch the candle move along the dashed optical axis. Its height stays the same, but its distance from the lens changes. Follow what happens on the other side.',
    source,url,related:['lens','image']
  },
  lens:{
    name:'Convex lens',
    subtitle:'Three ways through the glass',
    body:'The lens is thicker at the center than at its edge. Light refracts at both curved surfaces. In a thin lens drawing, we represent their combined effect as one turn at the middle plane.\n\nThe central red ray passes straight through. The gold ray enters parallel to the axis and leaves through the far focus. The cyan ray passes through the near focus first, then leaves parallel to the axis.',
    source,url,related:['focus','image']
  },
  focus:{
    name:'Focal point',
    subtitle:'A fixed point on the axis',
    body:'Follow the gold ray after it leaves the lens. It passes through the small gold marker on the optical axis. Other rays entering parallel to that axis would meet at the same point in this ideal model.\n\nThe distance from the lens to the marker is the focal length. It stays fixed as the candle moves, while the point where the three colored rays meet shifts.',
    source,url,related:['lens','image']
  },
  image:{
    name:'Real image',
    subtitle:'An upside-down candle',
    body:'All three colored rays meet below the optical axis. They came from a point above it. That crossing explains why the projected image of the flame appears upside down. The translucent candle marks the image location.\n\nWatch the original candle approach the lens. While it stays beyond the focal point, its real image moves farther away and grows. A screen placed there would catch the image.',
    source,url,related:['object','focus']
  }
}
