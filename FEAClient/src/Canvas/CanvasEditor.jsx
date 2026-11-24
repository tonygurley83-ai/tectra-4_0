// FEAClient/src/Canvas/CanvasEditor.jsx
//
// Compatibility wrapper for the centralized editor.
// MasterManager owns the toolbar, canvas state, history,
// saving, active stage, and canvas switching.

import React from "react";
import StageTooler from "../../../src/StageTooler";

export default function CanvasEditor({
  canvas,
  onCanvasChange,
  selectedNodeId,
  onNodeSelected,
  tool = "select",
  activeStage = "geometry",
  gridVisible,
  snapEnabled
}) {
  if (!canvas) {
    return null;
  }

  return (
    <div
      style={{
        width: "100%",
        height: "100%",
        minHeight: 0,
        position: "relative",
        overflow: "hidden"
      }}
    >
      <StageTooler
        canvas={canvas}
        onCanvasChange={onCanvasChange}
        selectedNodeId={selectedNodeId}
        onNodeSelected={onNodeSelected}
        tool={tool}
        activeStage={activeStage}
        gridVisible={gridVisible}
        snapEnabled={snapEnabled}
      />
    </div>
  );
}
