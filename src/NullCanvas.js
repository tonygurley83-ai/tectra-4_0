const NullCanvas = {
  id: null,
  name: "No Canvas",
  version: 2,
  nodes: [],
  elements: [],
  layers: [
    {
      id: "default",
      name: "Default",
      visible: true,
      locked: false
    }
  ],
  currentStage: {
    polys: [],
    holes: [],
    annotations: [],
    renderType: "triangle"
  },
  renderedStage: {
    mesh: {
      type: "triangle",
      nodes: [],
      elements: [],
      outerBoundary: [],
      holes: []
    }
  },
  savedLayers: [],
  grid: {
    size: 40,
    enabled: true,
    visible: true,
    snap: true
  }
};

export default NullCanvas;
