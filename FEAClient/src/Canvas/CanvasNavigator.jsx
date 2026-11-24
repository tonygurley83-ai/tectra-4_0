import React from "react";

export default function CanvasNavigator({

  activeStage,
  activeLayer,

  stages,
  layers,

  onStageChange,
  onLayerChange,
  onAddLayer

}) {

  return (

    <div className="canvas-nav">

      <div className="canvas-nav-stages">

        {stages.map(stage => (

          <button
            key={stage}
            className={
              activeStage === stage
                ? "active"
                : ""
            }
            onClick={() =>
              onStageChange(stage)
            }
          >
            {stage}
          </button>

        ))}

      </div>

      <div className="canvas-nav-layers">

        {layers.map(layer => (

          <button
            key={layer}
            className={
              activeLayer === layer
                ? "active"
                : ""
            }
            onClick={() =>
              onLayerChange(layer)
            }
          >
            {layer}
          </button>

        ))}

        <button
          onClick={onAddLayer}
        >
          +
        </button>

      </div>

    </div>

  );
}
