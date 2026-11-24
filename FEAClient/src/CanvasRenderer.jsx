import React, {
  useEffect
} from "react";

import eventBus
  from "../../src/EventBus";

import {
  renderCanvas
} from "./CanvasRenderEngine";

function CanvasRenderer({
  project,
  canvas
}) {

  useEffect(() => {

    const renderModel =

      renderCanvas(
        project,
        canvas
      );

    eventBus.publish({

      type:
        "CANVAS_UPDATED",

      canvas:
        renderModel

    });

  }, [
    project,
    canvas
  ]);

  return null;

}

export default CanvasRenderer;
