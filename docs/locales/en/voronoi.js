export const articles = {
  "sites": {
    "name": "Sites",
    "subtitle": "Fourteen starting points",
    "body": "Find a pale pin in each colored region. These fixed points, called sites, determine the pattern of the whole map.\n\nImagine measuring straight-line distance across the board to every pin. Points that lie closer to one pin than to any other make up the interior of its region.",
    "source": "MathWorld · Voronoi Diagram",
    "url": "https://mathworld.wolfram.com/VoronoiDiagram.html",
    "related": [
      "cells",
      "nearest"
    ]
  },
  "cells": {
    "name": "Cells",
    "subtitle": "A polygon for each site",
    "body": "Watch the turquoise region change as the sample moves across the board. Every point inside that polygon has the same nearest pin.\n\nComparing the site with each neighbor cuts away a half-plane. The remaining region is convex, so a straight segment joining any two points inside it stays inside. The rectangle trims cells that reach beyond the display.",
    "source": "MathWorld · Voronoi Diagram",
    "url": "https://mathworld.wolfram.com/VoronoiDiagram.html",
    "related": [
      "edges",
      "sites"
    ]
  },
  "edges": {
    "name": "Shared edges",
    "subtitle": "A tie between neighboring sites",
    "body": "Pick an interior border between two tiles. A point anywhere along that border has the same distance to the pale pins on either side.\n\nThe line through the border crosses the segment joining the two sites at its midpoint and at a right angle. Only the portion where no third site is closer belongs to the diagram.",
    "source": "MathWorld · Voronoi Diagram",
    "url": "https://mathworld.wolfram.com/VoronoiDiagram.html",
    "related": [
      "nearest",
      "cells"
    ]
  },
  "nearest": {
    "name": "Nearest site",
    "subtitle": "A moving point tests the map",
    "body": "The gold segment links a moving dot to its closest pin. Try to predict when the ring around that pin will jump to a new one.\n\nA switch happens as the dot crosses a shared edge. At that instant the two shortest distances agree, so the segment can change direction without jumping in length.",
    "source": "MathWorld · Voronoi Diagram",
    "url": "https://mathworld.wolfram.com/VoronoiDiagram.html",
    "related": [
      "sites",
      "edges"
    ]
  }
}
