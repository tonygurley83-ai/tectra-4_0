export default class Layer {
  constructor(name) {
    this.id = crypto.randomUUID();
    this.name = name;

    this.visible = true;
    this.locked = false;

    this.polygons = [];
    this.holes = [];

    this.nodes = [];
    this.elements = [];

    this.text = [];
    this.annotations = [];
  }
}
