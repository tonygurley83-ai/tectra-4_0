// src/StageTooler.jsx

import "./StageTooler.css";
import React, {
  useEffect,
  useRef,
  useState
} from "react";

import {
  Stage,
  Layer,
  Group,
  Line,
  Circle,
  Rect,
  Text
} from "react-konva";

import earcut from "earcut";
import { createDelaunayMesh } from "./delaunay";
import eventBus from "./EventBus";
import TruncatedOctaGrid from "./grid/TruncatedOctaGrid";

let idCounter = 0;

function nextId(prefix) {
  return `${prefix}_${Date.now().toString(36)}_${(idCounter++).toString(36)}`;
}

function normalizeCurrentStage(currentStage) {
  return {
    polys: Array.isArray(currentStage?.polys)
      ? currentStage.polys
      : [],
    holes: Array.isArray(currentStage?.holes)
      ? currentStage.holes
      : [],
    annotations: Array.isArray(currentStage?.annotations)
      ? currentStage.annotations
      : [],
    renderType:
      typeof currentStage?.renderType === "string"
        ? currentStage.renderType
        : "triangle"
  };
}

function normalizeRenderedStage(renderedStage) {
  const mesh = renderedStage?.mesh ?? {};

  return {
    ...renderedStage,
    mesh: {
      ...mesh,
      type:
        typeof mesh.type === "string"
          ? mesh.type
          : "triangle",
      nodes: Array.isArray(mesh.nodes)
        ? mesh.nodes
        : [],
      elements: Array.isArray(mesh.elements)
        ? mesh.elements
        : [],
      outerBoundary: Array.isArray(mesh.outerBoundary)
        ? mesh.outerBoundary
        : [],
      holes: Array.isArray(mesh.holes)
        ? mesh.holes
        : []
    }
  };
}

function clonePoints(points) {
  if (!Array.isArray(points)) {
    return [];
  }

  const cloned = [];

  for (let index = 0; index + 1 < points.length; index += 2) {
    const x = Number(points[index]);
    const y = Number(points[index + 1]);

    if (Number.isFinite(x) && Number.isFinite(y)) {
      cloned.push(x, y);
    }
  }

  return cloned;
}

function removeClosingVertex(points) {
  if (points.length < 4) {
    return points;
  }

  const firstX = points[0];
  const firstY = points[1];
  const lastX = points[points.length - 2];
  const lastY = points[points.length - 1];

  return firstX === lastX && firstY === lastY
    ? points.slice(0, -2)
    : points;
}

function removeDuplicateVertices(points) {
  const cleaned = [];

  for (let index = 0; index < points.length; index += 2) {
    const x = points[index];
    const y = points[index + 1];
    const previousX = cleaned[cleaned.length - 2];
    const previousY = cleaned[cleaned.length - 1];

    if (
      cleaned.length > 0 &&
      x === previousX &&
      y === previousY
    ) {
      continue;
    }

    cleaned.push(x, y);
  }

  return removeClosingVertex(cleaned);
}

function prepareRing(points) {
  const ring = removeDuplicateVertices(clonePoints(points));
  return ring.length >= 6 ? ring : [];
}

function translatePoints(points, dx, dy) {
  const translated = [];

  for (let index = 0; index < points.length; index += 2) {
    translated.push(
      (points[index] ?? 0) + dx,
      (points[index + 1] ?? 0) + dy
    );
  }

  return translated;
}

function pointInPolygon(x, y, points) {
  let inside = false;
  const vertexCount = points.length / 2;

  for (
    let current = 0, previous = vertexCount - 1;
    current < vertexCount;
    previous = current++
  ) {
    const currentX = points[current * 2];
    const currentY = points[current * 2 + 1];
    const previousX = points[previous * 2];
    const previousY = points[previous * 2 + 1];

    const crosses = (currentY > y) !== (previousY > y);

    if (!crosses) {
      continue;
    }

    const denominator = previousY - currentY;
    const intersectionX =
      ((previousX - currentX) * (y - currentY)) /
        (denominator === 0 ? Number.EPSILON : denominator) +
      currentX;

    if (x < intersectionX) {
      inside = !inside;
    }
  }

  return inside;
}

function buildTriangulationInput(polygon, holes) {
  const outerRing = prepareRing(polygon?.points);

  if (outerRing.length < 6) {
    return null;
  }

  const vertices = [...outerRing];
  const holeIndices = [];
  const includedHoles = [];

  for (const hole of holes) {
    const holeRing = prepareRing(hole?.points);

    if (
      holeRing.length < 6 ||
      !pointInPolygon(holeRing[0], holeRing[1], outerRing)
    ) {
      continue;
    }

    holeIndices.push(vertices.length / 2);
    vertices.push(...holeRing);
    includedHoles.push({
      ...hole,
      points: holeRing
    });
  }

  return {
    vertices,
    holeIndices,
    includedHoles,
    outerRing
  };
}

function triangulatePolygon(polygon, holes, polygonIndex) {
  const input = buildTriangulationInput(polygon, holes);

  if (!input) {
    return null;
  }

  const indices = earcut(input.vertices, input.holeIndices, 2);
  const polygonId = polygon?.id ?? `polygon-${polygonIndex}`;

  const nodes = [];

  for (let index = 0; index < input.vertices.length; index += 2) {
    const vertexIndex = index / 2;

    nodes.push({
      id: `${polygonId}-node-${vertexIndex}`,
      polygonId,
      x: input.vertices[index],
      y: input.vertices[index + 1]
    });
  }

  const elements = [];

  for (let index = 0; index < indices.length; index += 3) {
    const firstNode = nodes[indices[index]];
    const secondNode = nodes[indices[index + 1]];
    const thirdNode = nodes[indices[index + 2]];

    if (!firstNode || !secondNode || !thirdNode) {
      continue;
    }

    elements.push({
      id: `${polygonId}-triangle-${index / 3}`,
      type: "triangle",
      polygonId,
      nodeIds: [firstNode.id, secondNode.id, thirdNode.id],
      points: [
        firstNode.x,
        firstNode.y,
        secondNode.x,
        secondNode.y,
        thirdNode.x,
        thirdNode.y
      ]
    });
  }

  return {
    nodes,
    elements,
    outerBoundary: {
      id: `${polygonId}-boundary`,
      polygonId,
      points: [...input.outerRing]
    },
    holes: input.includedHoles.map((hole, holeIndex) => ({
      id: hole.id ?? `${polygonId}-hole-${holeIndex}`,
      polygonId,
      points: [...hole.points]
    }))
  };
}

function createTriangleMesh(currentStage) {
  const polygons = Array.isArray(currentStage?.polys)
    ? currentStage.polys
    : [];
  const holes = Array.isArray(currentStage?.holes)
    ? currentStage.holes
    : [];

  const nodes = [];
  const elements = [];
  const outerBoundary = [];
  const meshHoles = [];

  polygons.forEach((polygon, polygonIndex) => {
    const result = triangulatePolygon(polygon, holes, polygonIndex);

    if (!result) {
      return;
    }

    nodes.push(...result.nodes);
    elements.push(...result.elements);
    outerBoundary.push(result.outerBoundary);
    meshHoles.push(...result.holes);
  });

  return {
    type: "triangle",
    nodes,
    elements,
    outerBoundary,
    holes: meshHoles
  };
}


function createRectanglePoints(start, end) {
  const left = Math.min(start.x, end.x);
  const right = Math.max(start.x, end.x);
  const top = Math.min(start.y, end.y);
  const bottom = Math.max(start.y, end.y);

  if (right === left || bottom === top) {
    return [];
  }

  return [
    left, top,
    right, top,
    right, bottom,
    left, bottom
  ];
}

function createCirclePoints(center, edge, segmentCount = 48) {
  const radius = Math.hypot(
    edge.x - center.x,
    edge.y - center.y
  );

  if (!Number.isFinite(radius) || radius <= 0) {
    return [];
  }

  const points = [];

  for (let index = 0; index < segmentCount; index += 1) {
    const angle = (index / segmentCount) * Math.PI * 2;
    points.push(
      center.x + Math.cos(angle) * radius,
      center.y + Math.sin(angle) * radius
    );
  }

  return points;
}

function StageTooler({
  canvas,
  onCanvasChange,
  selectedNodeId,
  onNodeSelected,
  tool = "select",
  activeStage = "geometry",
  gridVisible: gridVisibleProp,
  snapEnabled: snapEnabledProp
}) {
  const containerRef = useRef(null);
  const stageRef = useRef(null);
  const activePolyRef = useRef([]);
  const activeHoleRef = useRef([]);
  const activePrimitiveRef = useRef(null);
  // Tracks the timestamp of the last accepted click to suppress the second
  // click of a double-click on browsers that don't reliably set event.detail.
  const lastClickTimeRef = useRef(0);

  const [dimensions, setDimensions] = useState({
    width: 1,
    height: 1
  });
  const [activePoly, setActivePoly] = useState([]);
  const [activeHole, setActiveHole] = useState([]);
  const [activePrimitive, setActivePrimitive] = useState(null);
  const [editingAnnotationId, setEditingAnnotationId] = useState(null);

  useEffect(() => {
    const container = containerRef.current;

    if (!container) {
      return undefined;
    }

    const updateDimensions = () => {
      const bounds = container.getBoundingClientRect();

      setDimensions({
        width: Math.max(1, Math.floor(bounds.width)),
        height: Math.max(1, Math.floor(bounds.height))
      });
    };

    updateDimensions();

    const observer = new ResizeObserver(updateDimensions);
    observer.observe(container);

    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (tool !== "poly") {
      activePolyRef.current = [];
      setActivePoly([]);
    }

    if (tool !== "hole") {
      activeHoleRef.current = [];
      setActiveHole([]);
    }

    if (tool !== "rect" && tool !== "circle") {
      activePrimitiveRef.current = null;
      setActivePrimitive(null);
    }

    if (tool !== "select") {
      setEditingAnnotationId(null);
    }
  }, [tool]);

  if (!canvas) {
    return null;
  }

  const grid = canvas.grid ?? {};
  const currentStage = normalizeCurrentStage(canvas.currentStage);
  const renderedStage = normalizeRenderedStage(canvas.renderedStage);

  const gridSize =
    Number.isFinite(grid.size) && grid.size > 0
      ? grid.size
      : 40;

  const gridVisible =
    gridVisibleProp ??
    (grid.enabled !== false && grid.visible !== false);

  const snapEnabled =
    snapEnabledProp ??
    (grid.enabled !== false && grid.snap !== false);

  function snapToGrid(x, y) {
    const row = Math.round(y / gridSize);
    const offset = row % 2 === 0 ? 0 : gridSize / 2;

    return {
      x:
        Math.round((x - offset) / gridSize) * gridSize +
        offset,
      y: row * gridSize
    };
  }

  function getPointer() {
    const pointer = stageRef.current?.getPointerPosition();

    if (!pointer) {
      return null;
    }

    return snapEnabled
      ? snapToGrid(pointer.x, pointer.y)
      : pointer;
  }

  function requestCanvasSave(force = false) {
    eventBus.publish({
      type: "CANVAS_SAVE_REQUEST",
      source: "StageTooler",
      force
    });
  }

  function commitCanvas(updates) {
    onCanvasChange?.({
      ...canvas,
      ...updates
    });
  }

  function commitCurrentStage(stageUpdates) {
    commitCanvas({
      currentStage: {
        ...currentStage,
        ...stageUpdates
      }
    });
  }

  function addDraftVertex(kind, point) {
    const ref = kind === "poly" ? activePolyRef : activeHoleRef;
    const setter = kind === "poly" ? setActivePoly : setActiveHole;
    const nextPoints = [...ref.current, point.x, point.y];

    ref.current = nextPoints;
    setter(nextPoints);
  }

  function addAnnotation(point) {
    const text = window.prompt("Annotation text:", "Note");

    if (text === null) {
      return;
    }

    const annotation = {
      id: nextId("note"),
      type: "note",
      x: point.x,
      y: point.y,
      width: 220,
      height: 120,
      text,
      fill: "#FEF08A"
    };

    commitCurrentStage({
      annotations: [...currentStage.annotations, annotation]
    });

    onNodeSelected?.(annotation.id);
  }

  function finishShape(kind) {
    const isPolygon = kind === "poly";
    const ref = isPolygon ? activePolyRef : activeHoleRef;
    const setter = isPolygon ? setActivePoly : setActiveHole;
    const points = [...ref.current];

    if (points.length < 6) {
      return;
    }

    const shape = {
      id: nextId(kind),
      type: kind,
      points
    };

    if (isPolygon) {
      commitCurrentStage({
        polys: [...currentStage.polys, shape]
      });
    } else {
      commitCurrentStage({
        holes: [...currentStage.holes, shape]
      });
    }

    ref.current = [];
    setter([]);
    onNodeSelected?.(shape.id);
  }

  function commitPrimitive(kind, start, end) {
    const points = kind === "rect"
      ? createRectanglePoints(start, end)
      : createCirclePoints(start, end);

    if (points.length < 6) {
      return;
    }

    const shape = {
      id: nextId(kind),
      type: "poly",
      shapeType: kind,
      points
    };

    commitCurrentStage({
      polys: [...currentStage.polys, shape]
    });

    activePrimitiveRef.current = null;
    setActivePrimitive(null);
    onNodeSelected?.(shape.id);
  }

  function handlePrimitivePoint(kind, point) {
    const draft = activePrimitiveRef.current;

    if (!draft || draft.kind !== kind) {
      const nextDraft = {
        kind,
        start: { ...point },
        end: { ...point }
      };
      activePrimitiveRef.current = nextDraft;
      setActivePrimitive(nextDraft);
      return;
    }

    commitPrimitive(kind, draft.start, point);
  }

  function cancelDraft() {
    activePolyRef.current = [];
    activeHoleRef.current = [];
    activePrimitiveRef.current = null;
    setActivePoly([]);
    setActiveHole([]);
    setActivePrimitive(null);
  }

  function selectObject(event, objectId) {
    event.cancelBubble = true;
    onNodeSelected?.(objectId);
  }

  function moveShape(kind, objectId, dx, dy) {
    if (dx === 0 && dy === 0) {
      return;
    }

    const property = kind === "poly" ? "polys" : "holes";

    commitCurrentStage({
      [property]: currentStage[property].map((object) =>
        object.id === objectId
          ? {
              ...object,
              points: translatePoints(object.points, dx, dy)
            }
          : object
      )
    });
  }

  function updateVertex(kind, objectId, pointIndex, x, y) {
    const property = kind === "poly" ? "polys" : "holes";

    commitCurrentStage({
      [property]: currentStage[property].map((object) => {
        if (object.id !== objectId) {
          return object;
        }

        const points = [...object.points];
        points[pointIndex] = x;
        points[pointIndex + 1] = y;

        return {
          ...object,
          points
        };
      })
    });
  }

  function commitGroupDrag(event, kind, objectId) {
    const group = event.target;
    const dx = group.x();
    const dy = group.y();

    group.position({ x: 0, y: 0 });
    group.getLayer()?.batchDraw();
    moveShape(kind, objectId, dx, dy);
  }

  function deleteSelected() {
    if (!selectedNodeId) {
      return;
    }

    const polys = currentStage.polys.filter(
      (polygon) => polygon.id !== selectedNodeId
    );
    const holes = currentStage.holes.filter(
      (hole) => hole.id !== selectedNodeId
    );
    const annotations = currentStage.annotations.filter(
      (annotation) => annotation.id !== selectedNodeId
    );

    if (
      polys.length === currentStage.polys.length &&
      holes.length === currentStage.holes.length &&
      annotations.length === currentStage.annotations.length
    ) {
      return;
    }

    commitCurrentStage({ polys, holes, annotations });
    onNodeSelected?.(null);
  }

  function clearStage() {
    cancelDraft();
    commitCurrentStage({
      polys: [],
      holes: [],
      annotations: []
    });
    onNodeSelected?.(null);
  }

  function renderMesh() {
    if (currentStage.polys.length === 0) {
      return;
    }

    const mesh = createTriangleMesh(currentStage);

    if (mesh.elements.length === 0) {
      console.warn(
        "Triangulation produced no elements. Check polygon validity."
      );
      return;
    }

    commitCanvas({
      renderedStage: {
        ...renderedStage,
        mesh
      }
    });
  }

  function renderDelaunayMesh() {
    if (currentStage.polys.length === 0) {
      return;
    }

    const mesh = createDelaunayMesh(currentStage);

    if (mesh.elements.length === 0) {
      console.warn(
        "Delaunay triangulation produced no elements. Check polygon validity."
      );
      return;
    }

    commitCanvas({
      renderedStage: {
        ...renderedStage,
        mesh
      }
    });
  }

  function clearRenderedMesh() {
    commitCanvas({
      renderedStage: {
        ...renderedStage,
        mesh: {
          type: "triangle",
          nodes: [],
          elements: [],
          outerBoundary: [],
          holes: []
        }
      }
    });
  }

  function handleStageClick(event) {
    if (activeStage !== "geometry") {
      if (tool === "select") {
        onNodeSelected?.(null);
      }
      return;
    }

    const stage = event.target.getStage();

    if (!stage || event.target !== stage) {
      return;
    }

    if (tool === "select") {
      onNodeSelected?.(null);
      return;
    }

    if (
      tool !== "poly" &&
      tool !== "hole" &&
      tool !== "rect" &&
      tool !== "circle" &&
      tool !== "note"
    ) {
      return;
    }

    // Suppress the second click of a double-click (finish-polygon gesture).
    // Use both event.detail and a 300 ms timestamp window for browser compatibility.
    const now = Date.now();
    if (event.evt?.detail > 1 || now - lastClickTimeRef.current < 300) {
      return;
    }
    lastClickTimeRef.current = now;

    const point = getPointer();

    if (!point) {
      return;
    }

    if (tool === "rect" || tool === "circle") {
      handlePrimitivePoint(tool, point);
      return;
    }

    if (tool === "note") {
      addAnnotation(point);
      return;
    }

    addDraftVertex(tool, point);
  }

  function handleStageDoubleClick(event) {
    const stage = event.target.getStage();

    if (!stage || event.target !== stage) {
      return;
    }

    if (tool === "poly" || tool === "hole") {
      finishShape(tool);
    }
  }

  function handleContextMenu(event) {
    event.evt?.preventDefault();

    if (tool === "poly" || tool === "hole") {
      finishShape(tool);
    }
  }

  useEffect(() => {
    const handleKeyDown = (event) => {
      const target = event.target;
      const isTextInput =
        target instanceof HTMLInputElement ||
        target instanceof HTMLTextAreaElement ||
        target?.isContentEditable;

      if (isTextInput) {
        return;
      }

      if (event.key === "Escape") {
        cancelDraft();
        onNodeSelected?.(null);
      } else if (
        event.key === "Enter" &&
        (tool === "poly" || tool === "hole")
      ) {
        event.preventDefault();
        finishShape(tool);
      } else if (
        tool === "select" &&
        (event.key === "Delete" || event.key === "Backspace")
      ) {
        event.preventDefault();
        deleteSelected();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  });

  useEffect(() => {
    const unsubscribers = [
      eventBus.subscribe("STAGE_FINISH_SHAPE", () => {
        if (tool === "poly" || tool === "hole") {
          finishShape(tool);
        }
      }),

      eventBus.subscribe("STAGE_CANCEL_DRAFT", () => {
        cancelDraft();
      }),

      eventBus.subscribe("STAGE_RENDER_MESH", () => {
        renderMesh();
      }),

      eventBus.subscribe("STAGE_RENDER_DELAUNAY", () => {
        renderDelaunayMesh();
      }),

      eventBus.subscribe("STAGE_CLEAR_RENDER", () => {
        clearRenderedMesh();
      }),

      eventBus.subscribe("STAGE_CLEAR", () => {
        clearStage();
      })
    ];

    return () => {
      unsubscribers.forEach((unsubscribe) => unsubscribe());
    };
  }, [tool, canvas, selectedNodeId]);

  function renderVertexHandles(object, kind) {
    if (tool !== "select" || selectedNodeId !== object.id) {
      return null;
    }

    const handles = [];

    for (let index = 0; index < object.points.length; index += 2) {
      handles.push(
        <Circle
          key={`${object.id}-vertex-${index}`}
          x={object.points[index]}
          y={object.points[index + 1]}
          radius={6}
          fill="#FFFFFF"
          stroke={kind === "poly" ? "#2563EB" : "#DC2626"}
          strokeWidth={2}
          draggable
          onClick={(event) => {
            event.cancelBubble = true;
          }}
          onTap={(event) => {
            event.cancelBubble = true;
          }}
          onDragEnd={(event) => {
            const raw = {
              x: event.target.x(),
              y: event.target.y()
            };
            const position = snapEnabled
              ? snapToGrid(raw.x, raw.y)
              : raw;

            updateVertex(
              kind,
              object.id,
              index,
              position.x,
              position.y
            );
          }}
        />
      );
    }

    return handles;
  }

  function renderShape(object, kind) {
    const selected = selectedNodeId === object.id;
    const isPolygon = kind === "poly";

    return (
      <React.Fragment key={object.id}>
        <Group
          draggable={tool === "select"}
          onClick={(event) => selectObject(event, object.id)}
          onTap={(event) => selectObject(event, object.id)}
          onDragStart={(event) => {
            event.cancelBubble = true;
            onNodeSelected?.(object.id);
          }}
          onDragEnd={(event) =>
            commitGroupDrag(event, kind, object.id)
          }
        >
          <Line
            points={object.points}
            closed
            fill={
              isPolygon
                ? "rgba(37,99,235,0.15)"
                : "rgba(220,38,38,0.12)"
            }
            stroke={
              selected
                ? "#F59E0B"
                : isPolygon
                ? "#2563EB"
                : "#DC2626"
            }
            strokeWidth={selected ? 4 : 2}
            dash={isPolygon ? undefined : [8, 4]}
            lineJoin="round"
            hitStrokeWidth={14}
          />
        </Group>

        {renderVertexHandles(object, kind)}
      </React.Fragment>
    );
  }

  function renderAnnotation(annotation) {
    const selected = selectedNodeId === annotation.id;
    const isEditing = editingAnnotationId === annotation.id;
    const width = annotation.width ?? 220;
    const height = annotation.height ?? 120;

    // While editing, render a transparent placeholder so the HTML overlay is visible
    if (isEditing) {
      return (
        <Group
          key={annotation.id}
          x={annotation.x ?? 0}
          y={annotation.y ?? 0}
        >
          <Rect
            width={width}
            height={height}
            fill="#FEF08A"
            cornerRadius={4}
            stroke="#2563EB"
            strokeWidth={3}
            shadowColor="#000000"
            shadowBlur={4}
            shadowOpacity={0.12}
          />
        </Group>
      );
    }

    return (
      <Group
        key={annotation.id}
        x={annotation.x ?? 0}
        y={annotation.y ?? 0}
        draggable={tool === "select" && activeStage === "geometry"}
        onClick={(event) => selectObject(event, annotation.id)}
        onTap={(event) => selectObject(event, annotation.id)}
        onDblClick={(event) => {
          event.cancelBubble = true;
          if (tool === "select") {
            setEditingAnnotationId(annotation.id);
          }
        }}
        onDragStart={(event) => {
          event.cancelBubble = true;
          onNodeSelected?.(annotation.id);
        }}
        onDragEnd={(event) => {
          const raw = { x: event.target.x(), y: event.target.y() };
          const position = snapEnabled ? snapToGrid(raw.x, raw.y) : raw;

          commitCurrentStage({
            annotations: currentStage.annotations.map((item) =>
              item.id === annotation.id
                ? { ...item, x: position.x, y: position.y }
                : item
            )
          });
        }}
      >
        <Rect
          width={width}
          height={height}
          fill={annotation.fill ?? "#FEF08A"}
          cornerRadius={4}
          stroke={selected ? "#2563EB" : "#CA8A04"}
          strokeWidth={selected ? 3 : 1}
          shadowColor="#000000"
          shadowBlur={4}
          shadowOpacity={0.12}
        />
        <Text
          x={10}
          y={10}
          width={Math.max(0, width - 20)}
          height={Math.max(0, height - 20)}
          text={annotation.text ?? ""}
          fontSize={15}
          fill="#1F2937"
          wrap="word"
          listening={false}
        />
      </Group>
    );
  }

  function renderMeshElements() {
    return renderedStage.mesh.elements.map((element, index) => {
      if (!Array.isArray(element?.points) || element.points.length !== 6) {
        return null;
      }

      return (
        <Line
          key={element.id ?? `triangle-${index}`}
          points={element.points}
          closed
          fill="rgba(5,150,105,0.10)"
          stroke="#059669"
          strokeWidth={1}
          lineJoin="round"
          listening={false}
        />
      );
    });
  }

  function renderMeshNodes() {
    return renderedStage.mesh.nodes.map((node, index) => (
      <Circle
        key={node.id ?? `mesh-node-${index}`}
        x={node.x}
        y={node.y}
        radius={2.5}
        fill="#047857"
        listening={false}
      />
    ));
  }

  function renderDraftVertices(points, color, prefix) {
    const vertices = [];

    for (let index = 0; index < points.length; index += 2) {
      vertices.push(
        <Circle
          key={`${prefix}-${index}`}
          x={points[index]}
          y={points[index + 1]}
          radius={4}
          fill={color}
          listening={false}
        />
      );
    }

    return vertices;
  }

  return (
    <div
      ref={containerRef}
      style={{
        width: "100%",
        height: "100%",
        minHeight: 0,
        position: "relative",
        overflow: "hidden",
        background: "#F8FAFC"
      }}
    >

      <Stage
        ref={stageRef}
        width={dimensions.width}
        height={dimensions.height}
        onClick={handleStageClick}
        onTap={handleStageClick}
        onDblClick={handleStageDoubleClick}
        onContextMenu={handleContextMenu}
        onMouseMove={() => {
          const draft = activePrimitiveRef.current;
          if (!draft) return;
          const point = getPointer();
          if (!point) return;
          const nextDraft = {
            ...draft,
            end: { ...point }
          };
          activePrimitiveRef.current = nextDraft;
          setActivePrimitive(nextDraft);
        }}
      >
        <Layer listening={false}>
          <TruncatedOctaGrid
            width={dimensions.width}
            height={dimensions.height}
            cellSize={gridSize}
            visible={gridVisible}
          />
        </Layer>

        <Layer listening={false} visible={activeStage === "mesh"}>
          {renderMeshElements()}
          {renderMeshNodes()}
        </Layer>

        <Layer visible={activeStage === "geometry"}>
          {currentStage.polys.map((polygon) =>
            renderShape(polygon, "poly")
          )}

          {currentStage.holes.map((hole) =>
            renderShape(hole, "hole")
          )}

          {currentStage.annotations.map(renderAnnotation)}

          {activePrimitive && (
            <Line
              points={
                activePrimitive.kind === "rect"
                  ? createRectanglePoints(
                      activePrimitive.start,
                      activePrimitive.end
                    )
                  : createCirclePoints(
                      activePrimitive.start,
                      activePrimitive.end
                    )
              }
              closed
              fill="rgba(124,58,237,0.10)"
              stroke="#7C3AED"
              strokeWidth={2}
              dash={[6, 4]}
              listening={false}
            />
          )}

          {activePoly.length >= 2 && (
            <Line
              points={activePoly}
              stroke="#2563EB"
              strokeWidth={2}
              lineJoin="round"
              listening={false}
            />
          )}

          {renderDraftVertices(activePoly, "#2563EB", "poly-draft")}

          {activeHole.length >= 2 && (
            <Line
              points={activeHole}
              stroke="#DC2626"
              strokeWidth={2}
              dash={[8, 4]}
              lineJoin="round"
              listening={false}
            />
          )}

          {renderDraftVertices(activeHole, "#DC2626", "hole-draft")}
        </Layer>
      </Stage>

      {/* Editable annotation overlay — rendered as an HTML textarea over the canvas */}
      {editingAnnotationId && (() => {
        const ann = currentStage.annotations.find(
          (a) => a.id === editingAnnotationId
        );
        if (!ann) return null;
        const w = ann.width ?? 220;
        const h = ann.height ?? 120;
        return (
          <textarea
            key={editingAnnotationId}
            autoFocus
            className="annotation-edit-overlay"
            defaultValue={ann.text ?? ""}
            style={{
              left: ann.x ?? 0,
              top: ann.y ?? 0,
              width: w,
              height: h
            }}
            onBlur={(event) => {
              const newText = event.target.value;
              commitCurrentStage({
                annotations: currentStage.annotations.map((item) =>
                  item.id === editingAnnotationId
                    ? { ...item, text: newText }
                    : item
                )
              });
              setEditingAnnotationId(null);
            }}
            onKeyDown={(event) => {
              if (event.key === "Escape") {
                setEditingAnnotationId(null);
              } else if (event.key === "Enter" && (event.ctrlKey || event.metaKey)) {
                event.target.blur();
              }
              // Prevent Delete/Backspace from bubbling to the stage delete handler
              event.stopPropagation();
            }}
          />
        );
      })()}
    </div>
  );
}

export default StageTooler;
