import Layer from "./Layer";

export default class Stage {
  constructor(name) {
    this.name = name;
    this.visible = true;
    this.layers = [];
  }

  createLayer(name) {
    const layer = new Layer(name);

    this.layers.push(layer);

    return layer;
  }

  getLayer(name) {
    return this.layers.find(
      layer => layer.name === name
    );
  }

  removeLayer(name) {

    const systemLayers = [
      "Default",
      "Rendered",
      "Holes"
    ];

    if (systemLayers.includes(name)) {
      return;
    }

    this.layers = this.layers.filter(
      layer => layer.name !== name
    );
  }
}
