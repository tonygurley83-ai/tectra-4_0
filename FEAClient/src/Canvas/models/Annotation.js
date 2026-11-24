export class Annotation {
  constructor({
    id = crypto.randomUUID(),
    text = "",
    x = 0,
    y = 0,
    target = null
  } = {}) {
    this.id = id;

    this.text = text;

    this.x = x;
    this.y = y;

    this.target = target;
  }

  toJSON() {
    return {
      id: this.id,
      text: this.text,

      x: this.x,
      y: this.y,

      target: this.target
    };
  }

  static hydrate(data) {
    return new Annotation(data);
  }
}
