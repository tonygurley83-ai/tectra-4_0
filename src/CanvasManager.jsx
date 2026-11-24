import React, {
  useEffect,
  useRef,
  useState
} from "react";

import {
  Stage,
  Layer,
  Rect,
  Circle,
  Text,
  Group
} from "react-konva";

import TruncatedOctaGrid
from "./grid/TruncatedOctaGrid";

function CanvasManager({

  canvas,

  activeStage,
  activeLayer,

  selectedNodeId,

  onNodeSelected,
  onCanvasChange,

  tool,

  gridVisible,
  snapEnabled

}) {

  const containerRef = useRef(null);

  const [dimensions, setDimensions] =
    useState({
      width: 1,
      height: 1
    });

  useEffect(() => {

    const container =
      containerRef.current;

    if (!container) {
      return;
    }

    const updateDimensions = () => {

      const {
        width,
        height
      } =
      container.getBoundingClientRect();

      setDimensions({
        width: Math.max(1, width),
        height: Math.max(1, height)
      });

    };

    updateDimensions();

    const observer =
      new ResizeObserver(
        updateDimensions
      );

    observer.observe(container);

    return () =>
      observer.disconnect();

  }, []);

  if (!canvas) {
    return null;
  }

  //------------------------------------
  // Stage Resolution
  //------------------------------------

  const stageKey =
    activeStage?.toLowerCase();

  const stage =
    canvas?.stages?.[stageKey];

  if (!stage) {
    return (
      <div
        style={{
          padding: 20
        }}
      >
        Missing stage:
        {activeStage}
      </div>
    );
  }

  const layer =
    stage.layers?.find(
      l => l.name === activeLayer
    );

  if (!layer) {
    return (
      <div
        style={{
          padding: 20
        }}
      >
        Missing layer:
        {activeLayer}
      </div>
    );
  }

  //------------------------------------
  // Grid
  //------------------------------------

  const gridSize =
    canvas?.grid?.size ?? 40;

  //------------------------------------
  // Utilities
  //------------------------------------

  function snapToGrid(x, y) {

    if (!snapEnabled) {
      return { x, y };
    }

    return {
      x:
        Math.round(
          x / gridSize
        ) * gridSize,

      y:
        Math.round(
          y / gridSize
        ) * gridSize
    };
  }

  //------------------------------------
  // Updates
  //------------------------------------

  function updateCollection(
    collectionName,
    id,
    updates
  ) {

    const nextCanvas =
      structuredClone(canvas);

    const targetLayer =
      nextCanvas.stages[
        stageKey
      ].layers.find(
        l => l.name === activeLayer
      );

    targetLayer[
      collectionName
    ] =
      targetLayer[
        collectionName
      ].map(obj =>
        obj.id === id
          ? {
              ...obj,
              ...updates
            }
          : obj
      );

    onCanvasChange?.(
      nextCanvas
    );
  }

  //------------------------------------
  // Selections
  //------------------------------------

  function selectionProps(id) {

    const selected =
      id === selectedNodeId;

    return {
      stroke:
        selected
          ? "#2563EB"
          : undefined,

      strokeWidth:
        selected
          ? 3
          : 0
    };
  }

  //------------------------------------
  // Geometry Objects
  //------------------------------------

  function renderGeometry() {

    const objects = [

      ...(layer.polygons ?? []),

      ...(layer.holes ?? []),

      ...(layer.annotations ?? [])

    ];

    return objects.map(obj => {

      if (
        obj.type === "circle"
      ) {

        return (
          <Circle
            key={obj.id}
            x={obj.x}
            y={obj.y}
            radius={
              obj.radius ?? 50
            }
            fill={
              obj.fill ??
              "#D97706"
            }
            {...selectionProps(
              obj.id
            )}
            draggable
            onClick={() =>
              onNodeSelected?.(
                obj.id
              )
            }
            onDragEnd={e => {

              const pos =
                snapToGrid(
                  e.target.x(),
                  e.target.y()
                );

              updateCollection(
                "polygons",
                obj.id,
                pos
              );

            }}
          />
        );

      }

      if (
        obj.type === "note"
      ) {

        return (
          <Group
            key={obj.id}
            x={obj.x}
            y={obj.y}
            draggable
            onClick={() =>
              onNodeSelected?.(
                obj.id
              )
            }
          >

            <Rect
              width={
                obj.width ?? 200
              }
              height={
                obj.height ?? 120
              }
              fill="#FEF08A"
              {...selectionProps(
                obj.id
              )}
            />

            <Text
              x={10}
              y={10}
              text={
                obj.text ??
                ""
              }
            />

          </Group>
        );

      }

      return (
        <Rect
          key={obj.id}
          x={obj.x}
          y={obj.y}
          width={
            obj.width ?? 120
          }
          height={
            obj.height ?? 80
          }
          fill={
            obj.fill ??
            "#0F766E"
          }
          draggable
          {...selectionProps(
            obj.id
          )}
          onClick={() =>
            onNodeSelected?.(
              obj.id
            )
          }
        />
      );

    });

  }

  //------------------------------------
  // Mesh Objects
  //------------------------------------

  function renderMesh() {

    const nodes =
      layer.nodes ?? [];

    return nodes.map(
      node => (

        <Circle
          key={node.id}
          x={node.x}
          y={node.y}
          radius={3}
          fill="#111827"
        />

      )
    );

  }

  //------------------------------------
  // Render
  //------------------------------------

  return (

    <div
      ref={containerRef}
      style={{
        width: "100%",
        height: "100%",
        overflow: "hidden",
        background: "#F8FAFC"
      }}
    >

      <Stage
        width={
          dimensions.width
        }
        height={
          dimensions.height
        }
      >

        <Layer>

          <TruncatedOctaGrid
            width={
              dimensions.width
            }
            height={
              dimensions.height
            }
            cellSize={gridSize}
            visible={
              gridVisible
            }
          />

          {
            activeStage ===
            "Geometry"
              ? renderGeometry()
              : renderMesh()
          }

        </Layer>

      </Stage>

    </div>

  );

}

export default CanvasManager;
