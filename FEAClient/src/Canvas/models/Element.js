export class Element {
  constructor({
    id = crypto.randomUUID(),
    type = "triangle",
    nodeIds = []
  } = {}) {
    this.id = id;
    this.type = type;

    this.nodeIds = nodeIds;
  }

  toJSON() {
    return {
      id: this.id,
      type: this.type,
      nodeIds: this.nodeIds
    };
  }

  static hydrate(data) {
    return new Element(data);
  }
}
