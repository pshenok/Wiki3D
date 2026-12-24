export const articles = {
  crust: {
    name: 'Crust',
    subtitle: 'The rocky surface',
    body: 'The thin band at the very edge of the cutaway is the crust. Both the continents and the ocean floor are part of this rocky shell.\n\nOceanic crust is typically around 5 km thick. Continental crust averages about 30 km and can be much thicker beneath mountain ranges. We enlarged the band so you can see it.',
    source: 'USGS · Inside the Earth',
    url: 'https://pubs.usgs.gov/gip/dynamic/inside.html',
    related: ['mantle', 'innercore']
  },
  mantle: {
    name: 'Mantle',
    subtitle: 'Rock that slowly flows',
    body: 'The broad red band between the crust and the core represents the mantle. Most of it is solid rock. Over millions of years, the hot rock can gradually change shape and flow.\n\nIn some places a small fraction of that rock melts. Where plates pull apart, the drop in pressure can trigger melting.',
    source: 'USGS · Are the tectonic plates floating on magma?',
    url: 'https://www.usgs.gov/faqs/are-tectonic-plates-floating-magma',
    related: ['crust','outercore']
  },
  outercore: {
    name: 'Outer core',
    subtitle: 'A liquid layer',
    body: 'The outer core wraps around the solid center of Earth. How can we tell this deep layer is liquid? Earthquakes give scientists a way to probe it.\n\nOne type of seismic wave, called an S wave, cannot pass through liquid. Its path stops at the outer core. P waves can travel through this layer, but slow down sharply as they enter it.',
    source: 'USGS · Seismic waves in the outer core',
    url: 'https://www.usgs.gov/faqs/are-tectonic-plates-floating-magma',
    related: ['innercore','mantle']
  },
  innercore: {
    name: 'Inner core',
    subtitle: 'Solid metal at the center',
    body: 'With the surrounding layers peeled away, the small pale sphere at the center comes into view. It represents a solid mass of iron and nickel with a radius of about 1,220 km.\n\nCompare it with the surrounding outer core. Both contain the same two metals, but the metal outside this central sphere is liquid.',
    source: 'NASA Science · Earth facts',
    url: 'https://science.nasa.gov/earth/facts/',
    related: ['outercore','crust']
  }
}
