export class Polygon {
  constructor({
    id = crypto.randomUUID(),
    name = "Polygon",
    outer = [],
    holes = []
  } = {}) {
    this.id = id;
    this.name = name;

    this.outer = outer;
    this.holes = holes;
  }

  toJSON() {
    return {
      id: this.id,
      name: this.name,
      outer: this.outer,
      holes: this.holes
    };
  }

  static hydrate(data) {
    return new Polygon(data);
  }
}
