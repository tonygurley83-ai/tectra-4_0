export class TextLabel {
  constructor({
    id = crypto.randomUUID(),
    text = "",
    x = 0,
    y = 0
  } = {}) {
    this.id = id;

    this.text = text;

    this.x = x;
    this.y = y;
  }

  toJSON() {
    return {
      id: this.id,
      text: this.text,
      x: this.x,
      y: this.y
    };
  }

  static hydrate(data) {
    return new TextLabel(data);
  }
}
