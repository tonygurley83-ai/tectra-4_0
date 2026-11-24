import { GeometryStage } from "./stages/GeometryStage";
import { MeshStage } from "./stages/MeshStage";

export class Canvas {

  constructor() {

    this.id = crypto.randomUUID();

    this.name = "Untitled Canvas";

    this.grid = {
      size: 40,
      enabled: true,
      visible: true,
      snap: true
    };

    this.stages = {
      geometry: new GeometryStage(),
      mesh: new MeshStage()
    };
  }
}
