// FEAClient/src/CanvasEditor.jsx
// Compatibility wrapper. The unified toolbar is rendered by MasterManager.

import React, { useEffect, useState } from "react";
import StageTooler from "../../src/StageTooler";
import NullCanvas from "../../src/NullCanvas";
import eventBus from "../../src/EventBus";

export default function CanvasEditor({
  canvas: canvasProp,
  onCanvasChange,
  selectedNodeId: selectedNodeIdProp,
  onNodeSelected,
  tool = "select",
  gridVisible,
  snapEnabled
}) {
  const [fallbackCanvas, setFallbackCanvas] = useState(NullCanvas);
  const [fallbackSelectedNodeId, setFallbackSelectedNodeId] = useState(null);

  const canvas = canvasProp ?? fallbackCanvas;
  const selectedNodeId =
    selectedNodeIdProp ?? fallbackSelectedNodeId;

  useEffect(() => {
    if (canvasProp) {
      return undefined;
    }

    const unsubscribeLoaded = eventBus.subscribe(
      "CANVAS_LOADED",
      (message) => {
        if (message?.canvas) {
          setFallbackCanvas(message.canvas);
          setFallbackSelectedNodeId(null);
        }
      }
    );

    const unsubscribeChanged = eventBus.subscribe(
      "CANVAS_CHANGED",
      (message) => {
        if (message?.canvas) {
          setFallbackCanvas(message.canvas);
        }
      }
    );

    return () => {
      unsubscribeLoaded();
      unsubscribeChanged();
    };
  }, [canvasProp]);

  function handleCanvasChange(updatedCanvas) {
    if (onCanvasChange) {
      onCanvasChange(updatedCanvas);
      return;
    }

    setFallbackCanvas(updatedCanvas);

    eventBus.publish({
      type: "CANVAS_CHANGED",
      canvas: updatedCanvas,
      source: "CanvasEditor"
    });
  }

  function handleNodeSelected(nodeId) {
    if (onNodeSelected) {
      onNodeSelected(nodeId);
      return;
    }

    setFallbackSelectedNodeId(nodeId);
  }

  return (
    <div
      style={{
        width: "100%",
        height: "100%",
        minHeight: 0,
        overflow: "hidden"
      }}
    >
      <StageTooler
        canvas={canvas}
        onCanvasChange={handleCanvasChange}
        selectedNodeId={selectedNodeId}
        onNodeSelected={handleNodeSelected}
        tool={tool}
        gridVisible={gridVisible}
        snapEnabled={snapEnabled}
      />
    </div>
  );
}
