const dispersion={
  source:'OpenStax · University Physics Vol. 3, 1.5',
  url:'https://openstax.org/books/university-physics-volume-3/pages/1-5-dispersion'
}

export const articles={
  white:{
    name:'White light',
    subtitle:'Many wavelengths, one beam',
    body:'Trace the white beam to the left face of the prism. Light of many visible wavelengths arrives along the same path. Together these wavelengths can look white.\n\nThe glass redirects each wavelength by a slightly different amount. You can start to see the colors separate even before the beam reaches the opposite face.',
    ...dispersion,
    related:['glass','spectrum']
  },
  glass:{
    name:'Glass prism',
    subtitle:'Two changes of direction',
    body:'Imagine a line perpendicular to the glass where the beam enters. The light slows as it enters the glass, bending toward that line. This change of direction is called refraction.\n\nThe exit face is tilted relative to the first one. As light returns to air it bends away from the perpendicular to this second face. Together, the two turns steer the beam toward the base of the prism.',
    source:'OpenStax · University Physics Vol. 3, 1.3',
    url:'https://openstax.org/books/university-physics-volume-3/pages/1-3-refraction',
    related:['white','spectrum']
  },
  spectrum:{
    name:'Spectrum',
    subtitle:'Color reveals the bend',
    body:'Compare the red and violet edges of the fan. Violet light has a shorter wavelength and experiences a higher refractive index in ordinary clear glass. It bends more sharply toward the base.\n\nThis separation by wavelength is called dispersion. The model samples a continuous spectrum and exaggerates the spread so you can follow individual rays. Try tracing the colors back to the single incoming beam.',
    ...dispersion,
    related:['glass','white']
  }
}
