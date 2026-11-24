export class Node {
  constructor({
    id = crypto.randomUUID(),
    x = 0,
    y = 0
  } = {}) {
    this.id = id;
    this.x = x;
    this.y = y;
  }

  toJSON() {
    return {
      id: this.id,
      x: this.x,
      y: this.y
    };
  }

  static hydrate(data) {
    return new Node(data);
  }
}
