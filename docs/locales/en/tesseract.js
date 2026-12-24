export const articles = {
  "vertices": {
    "name": "Sixteen corners",
    "subtitle": "One extra coordinate doubles the count",
    "body": "Track one white corner through a turn. Four edges meet there. Two points may line up on screen as you rotate the view.\n\nEach vertex has coordinates (x, y, z, w). Every coordinate here can be either −1 or +1, giving 2 × 2 × 2 × 2 = 16 distinct choices.",
    "source": "MathWorld · Tesseract",
    "url": "https://mathworld.wolfram.com/Tesseract.html",
    "related": [
      "edges",
      "fourth"
    ]
  },
  "edges": {
    "name": "Edges",
    "subtitle": "Four directions and thirty-two edges",
    "body": "Starting at any white corner, count three pink or three cyan edges and one gold edge. Each path changes just one of the four original coordinates.\n\nCounting four edges at all sixteen corners counts each edge twice. That leaves 32 distinct edges. They have equal lengths in four dimensions, though their projections vary.",
    "source": "MathWorld · Tesseract",
    "url": "https://mathworld.wolfram.com/Tesseract.html",
    "related": [
      "cells",
      "vertices"
    ]
  },
  "cells": {
    "name": "Cubic cells",
    "subtitle": "Eight cubes bound a tesseract",
    "body": "The pink and cyan boxes highlight two opposite cells. Find a face on one and follow its four gold connectors to the corresponding face on the other. Together those faces span another cell.\n\nHolding one coordinate fixed at either end of its range leaves three free coordinates. Four choices of coordinate and two possible ends give eight cubic cells in all.",
    "source": "MathWorld · Tesseract",
    "url": "https://mathworld.wolfram.com/Tesseract.html",
    "related": [
      "fourth",
      "edges"
    ]
  },
  "fourth": {
    "name": "Fourth direction",
    "subtitle": "A rotation in the x–w plane",
    "body": "Gold edges link matching corners of the two colored cubes. Watch one cube grow as the other shrinks, then follow them as they exchange positions.\n\nThe animation rotates the original coordinates in the x–w plane before projecting onto three dimensions. Dragging the model turns the projected object in ordinary 3D space.",
    "source": "MathWorld · Tesseract",
    "url": "https://mathworld.wolfram.com/Tesseract.html",
    "related": [
      "vertices",
      "cells"
    ]
  }
}
