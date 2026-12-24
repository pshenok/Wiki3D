export const articles = {
  crater: {
    name: 'Crater',
    subtitle: 'A bowl at the summit',
    body: 'Look down into the summit. The bowl-shaped depression is the crater. An opening called a vent leads from its floor into the volcano. Some craters contain several vents.\n\nThe bands in the cut face show how a stratovolcano grows. Eruption after eruption leaves layers of lava, ash and other rock fragments on the slopes.',
    source: 'USGS · Principal types of volcanoes',
    url: 'https://pubs.usgs.gov/gip/volc/types.html',
    related: ['conduit','ash']
  },
  conduit: {
    name: 'Conduit',
    subtitle: 'A route to the surface',
    body: 'Trace the glowing channel up from the reservoir to the crater. This passage, called a conduit, carries magma through the surrounding rock.\n\nMagma can also force its way into cracks that branch off the main passage. If one of these cracks reaches the surface, lava can emerge from the side of the mountain.',
    source: 'USGS · Principal types of volcanoes',
    url: 'https://pubs.usgs.gov/gip/volc/types.html',
    related: ['reservoir','crater']
  },
  reservoir: {
    name: 'Magma reservoir',
    subtitle: 'Molten rock underground',
    body: 'The bright region beneath the cone shows where magma collects in the crust. Magma can contain crystals and dissolved gases as well as liquid rock.\n\nThe model shows one shallow pocket so you can follow its connection to the vent. Real volcanoes can store partially molten rock in several regions at different depths.',
    source: 'USGS · About volcanoes',
    url: 'https://www.usgs.gov/programs/vhp/about-volcanoes',
    related: ['conduit','lava']
  },
  lava: {
    name: 'Lava flow',
    subtitle: 'Magma in the open air',
    body: 'Follow the orange streams down the slope. Magma that flows out onto the surface is called lava. The same word also describes the rock left behind when the flow cools and hardens.\n\nA new flow can cover an older one. Look at the bands in the cut face of the cone to see how layers build up over time.',
    source: 'USGS · Lava',
    url: 'https://volcanoes.usgs.gov/vsc/glossary/lava.html',
    related: ['crater','reservoir']
  },
  ash: {
    name: 'Ash plume',
    subtitle: 'Tiny fragments in flight',
    body: 'As magma rises, gas bubbles can expand so rapidly that the magma shatters. The resulting plume carries tiny pieces of rock, minerals and volcanic glass. Fragments up to 2 mm across are called volcanic ash.\n\nThe gray shapes show clouds of particles. Wind can carry the finest grains far from the volcano before they settle.',
    source: 'USGS · Volcanic ash',
    url: 'https://volcanoes.usgs.gov/volcanic_ash/ash.html',
    related: ['crater','lava']
  }
}
