import { Node } from "./Node.js";
import { Element } from "./Element.js";

export class Mesh {
  constructor({
    id = crypto.randomUUID(),
    name = "Mesh",
    nodes = [],
    elements = []
  } = {}) {
    this.id = id;
    this.name = name;

    this.nodes = nodes.map(
      node => node instanceof Node
        ? node
        : new Node(node)
    );

    this.elements = elements.map(
      element => element instanceof Element
        ? element
        : new Element(element)
    );
  }

  toJSON() {
    return {
      id: this.id,
      name: this.name,

      nodes: this.nodes.map(
        node => node.toJSON()
      ),

      elements: this.elements.map(
        element => element.toJSON()
      )
    };
  }

  static hydrate(data) {
    return new Mesh(data);
  }
}
