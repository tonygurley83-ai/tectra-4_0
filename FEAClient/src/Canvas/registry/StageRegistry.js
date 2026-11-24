import { GeometryStage }
from "../stages/GeometryStage.js";

import { MeshStage }
from "../stages/MeshStage.js";

export const StageRegistry = {

  create(type, data) {

    let stage;

    switch(type) {

      case "Geometry":
        stage = new GeometryStage();
        break;

      case "Mesh":
        stage = new MeshStage();
        break;

      default:
        throw new Error(
          `Unknown stage: ${type}`
        );
    }

    Object.assign(
      stage,
      data
    );

    return stage;
  }
};
