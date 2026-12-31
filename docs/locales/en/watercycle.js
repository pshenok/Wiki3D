export const articles={
  evaporation:{
    name:'Evaporation',subtitle:'Water enters the air',
    body:'Sunlight warms the sea. Some water molecules at the surface escape into the air as water vapor. The pale dots follow just one possible route from the sea toward a cloud.\n\nWater vapor itself is invisible. Air moving across the landscape can carry it far from the water where it began.',
    source:'USGS · The Sun and the Water Cycle',url:'https://www.usgs.gov/water-science-school/science/sun-and-water-cycle',related:['condensation','runoff']
  },
  condensation:{
    name:'Condensation',subtitle:'How a cloud becomes visible',
    body:'As moist air rises it can cool enough for water vapor to turn back into tiny drops. Many droplets together scatter light and make a cloud visible.\n\nThe white forms mark the cloud, while the rising dots trace moisture reaching it. The droplets inside a real cloud are far smaller than the raindrops below.',
    source:'USGS · Condensation and the Water Cycle',url:'https://www.usgs.gov/water-science-school/science/condensation-and-water-cycle',related:['precipitation','evaporation']
  },
  precipitation:{
    name:'Precipitation',subtitle:'Water returns to the ground',
    body:'Droplets in a cloud can collide and combine. Once they grow large enough to fall through the rising air, rain can reach the ground.\n\nThis model shows rain falling onto a hillside. Snow, sleet and hail are also forms of precipitation. Where the water lands affects how quickly it can return to the sea.',
    source:'USGS · Precipitation and the Water Cycle',url:'https://www.usgs.gov/water-science-school/science/precipitation-and-water-cycle',related:['condensation','runoff']
  },
  runoff:{
    name:'Runoff',subtitle:'Following the downhill route',
    body:'Trace the stream through the trees to the sea. Rain that flows over the land can join small streams, then larger rivers. Gravity carries it downhill.\n\nOnly part of the rain takes this visible route. Some soaks into the ground, some collects in pools, and some returns to the air.',
    source:'USGS · Surface Runoff and the Water Cycle',url:'https://www.usgs.gov/water-science-school/science/surface-runoff-and-water-cycle',related:['precipitation','evaporation']
  },
  parcel:{
    name:'Follow the water',subtitle:'One route from sea to stream and back',
    body:'The gold marker stands for a small amount of water, not a giant drop. Use Play to watch it travel, or choose the next stop to pause there. This is one possible route: some rain soaks into the ground instead of flowing into a stream.',
    source:'USGS · Water Cycle',url:'https://www.usgs.gov/water-science-school/water-cycle',related:['evaporation','condensation','precipitation','runoff'],
    guide:{back:'Previous stop',next:'Next stop',return:'Back to the sea',group:'Choose a water-cycle stop and pause',stops:[
      ['1 of 4 · Sea to air','Sunlight warms the sea. Some liquid water leaves its surface as invisible water vapor. The marker lets you follow it.'],
      ['2 of 4 · Inside the cloud','As damp air cools, some vapor condenses into tiny liquid droplets. Together the droplets make the cloud visible.'],
      ['3 of 4 · Rain on the hillside','Liquid drops can join and grow in a cloud. Follow one large enough to fall: it lands on the hillside and runs into the stream.'],
      ['4 of 4 · Down the stream','Liquid water runs down the hillside, joins the winding stream and returns to the sea.']
    ]}
  }
}
