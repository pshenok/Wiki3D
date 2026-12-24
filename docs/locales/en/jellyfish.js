const ref={source:'Monterey Bay Aquarium · Jellies',url:'https://www.montereybayaquarium.org/animals-the-ocean/animals-a-to-z/jellies'}
export const articles={
  bell:{
    name:'Bell',subtitle:'A pulsing dome',
    body:'Follow the bright rim as the bell contracts and expands. When the bell contracts it pushes water out from beneath the jellyfish, helping move the animal forward.\n\nThe translucent dome lets you see internal structures. The animation keeps the jellyfish in view instead of letting it swim away.',
    ...ref,related:['canals','tentacles']
  },
  canals:{
    name:'Radial canals',subtitle:'A network inside the bell',
    body:'Look down at the bell. Thin channels spread out like spokes from the central region. In this example they meet a circular canal near the rim.\n\nThe channels are part of the digestive system. They distribute nutrients from digested food around the jellyfish.',
    ...ref,related:['arms','bell']
  },
  arms:{
    name:'Oral arms',subtitle:'Guiding food to the mouth',
    body:'The folded pink ribbons hang from the central area beneath the bell. These are the oral arms.\n\nThey help move captured food toward the mouth. Look farther out to find the much thinner tentacles along the edge of the bell.',
    ...ref,related:['tentacles','canals']
  },
  tentacles:{
    name:'Tentacles',subtitle:'Catching small prey',
    body:'Thin strands trail from the rim of the bell. Compare their positions with the thicker oral arms near the center.\n\nMany jellyfish have stinging cells on their tentacles. Tiny structures within the cells can discharge when touched, helping the animal catch prey.',
    ...ref,related:['arms','bell']
  }
}
