// FEAClient/src/CanvasRenderEngine.js

const DEFAULT_CURRENT_STAGE = {
  polys: [],
  holes: [],
  renderType: "triangle"
};

const DEFAULT_RENDERED_STAGE = {
  mesh: {
    nodes: [],
    elements: [],
    outerBoundary: [],
    holes: []
  }
};

const DEFAULT_LEGACY_LAYERS = [
  {
    id: "default",
    name: "Default",
    visible: true,
    locked: false,
    order: 0,
    objects: []
  }
];

function normalizeLayer(
  layer,
  index = 0
) {
  return {
    ...layer,

    id:
      layer?.id ??
      `layer-${index}`,

    name:
      layer?.name ??
      `Layer ${index + 1}`,

    visible:
      layer?.visible !== false,

    locked:
      layer?.locked === true,

    order:
      layer?.order ?? index,

    objects:
      Array.isArray(
        layer?.objects
      )
        ? layer.objects.map(
            createRenderableObject
          )
        : []
  };
}

function normalizeMesh(
  mesh = {}
) {
  return {
    ...mesh,

    nodes:
      Array.isArray(
        mesh?.nodes
      )
        ? mesh.nodes
        : [],

    elements:
      Array.isArray(
        mesh?.elements
      )
        ? mesh.elements
        : [],

    outerBoundary:
      Array.isArray(
        mesh?.outerBoundary
      )
        ? mesh.outerBoundary
        : [],

    holes:
      Array.isArray(
        mesh?.holes
      )
        ? mesh.holes
        : []
  };
}

function normalizeCurrentStage(
  currentStage = {}
) {
  return {
    ...currentStage,

    polys:
      Array.isArray(
        currentStage?.polys
      )
        ? currentStage.polys
        : [],

    holes:
      Array.isArray(
        currentStage?.holes
      )
        ? currentStage.holes
        : [],

    // annotations must be preserved — omitting this field caused notes to
    // be stripped every time a canvas was loaded from the database.
    annotations:
      Array.isArray(
        currentStage?.annotations
      )
        ? currentStage.annotations
        : [],

    renderType:
      typeof currentStage
        ?.renderType === "string"
        ? currentStage.renderType
        : "triangle"
  };
}

function normalizeRenderedStage(
  renderedStage = {}
) {
  return {
    ...renderedStage,

    mesh:
      normalizeMesh(
        renderedStage?.mesh
      )
  };
}

function createRenderableObject(
  object
) {
  if (
    !object ||
    typeof object !== "object"
  ) {
    return null;
  }

  return {
    ...object,

    id:
      object.id ?? null,

    type:
      object.type ??
      "unknown",

    visible:
      object.visible !== false,

    locked:
      object.locked === true,

    mesh:
      object.mesh
        ? normalizeMesh(
            object.mesh
          )
        : null
  };
}

function normalizeObjectArray(
  objects
) {
  if (
    !Array.isArray(objects)
  ) {
    return [];
  }

  return objects
    .map(
      createRenderableObject
    )
    .filter(Boolean);
}

function normalizeStage(
  stage,
  index = 0
) {
  const layers =
    Array.isArray(
      stage?.layers
    )
      ? stage.layers
      : [];

  return {
    ...stage,

    id:
      stage?.id ??
      `stage-${index}`,

    name:
      stage?.name ??
      `Stage ${index + 1}`,

    visible:
      stage?.visible !== false,

    order:
      stage?.order ?? index,

    layers:
      layers
        .map(
          normalizeLayer
        )
        .sort(
          (left, right) =>
            left.order -
            right.order
        )
  };
}

function parseCanvasData(
  canvasRecord
) {
  const rawCanvasData =
    canvasRecord?.canvas_data ??
    canvasRecord?.canvasData ??
    canvasRecord ??
    {};

  if (
    typeof rawCanvasData ===
    "string"
  ) {
    try {
      return JSON.parse(
        rawCanvasData
      );
    }
    catch (error) {
      console.error(
        "Failed to parse canvas data",
        error
      );

      return {};
    }
  }

  if (
    rawCanvasData &&
    typeof rawCanvasData ===
      "object" &&
    !Array.isArray(
      rawCanvasData
    )
  ) {
    return rawCanvasData;
  }

  return {};
}

function buildDefaultStages() {
  return [
    {
      id: "geometry",
      name: "Geometry",
      visible: true,
      order: 0,

      layers: [
        {
          id: "default",
          name: "Default",
          visible: true,
          locked: false,
          order: 0,
          objects: []
        },

        {
          id: "holes",
          name: "Holes",
          visible: true,
          locked: false,
          order: 1,
          objects: []
        }
      ]
    },

    {
      id: "mesh",
      name: "Mesh",
      visible: true,
      order: 1,

      layers: [
        {
          id: "rendered",
          name: "Rendered",
          visible: true,
          locked: false,
          order: 0,
          objects: []
        },

        {
          id: "mesh-holes",
          name: "Holes",
          visible: true,
          locked: false,
          order: 1,
          objects: []
        },

        {
          id: "nodes",
          name: "Nodes",
          visible: true,
          locked: false,
          order: 2,
          objects: []
        },

        {
          id: "elements",
          name: "Elements",
          visible: true,
          locked: false,
          order: 3,
          objects: []
        },

        {
          id: "results",
          name: "Results",
          visible: true,
          locked: false,
          order: 4,
          objects: []
        }
      ]
    }
  ];
}

function getStageObjects(
  stages
) {
  return stages.flatMap(
    (stage) =>
      (
        stage?.layers ??
        []
      ).flatMap(
        (layer) =>
          layer?.objects ??
          []
      )
  );
}

function getStageLayers(
  stages
) {
  return stages.flatMap(
    (stage) =>
      stage?.layers ?? []
  );
}

export function renderCanvas(
  project,
  canvasRecord
) {
  const canvasData =
    parseCanvasData(
      canvasRecord
    );

  /*
   * Persisted stages take priority.
   * Defaults are only created when no
   * stage data exists.
   */

  const stages =
    Array.isArray(
      canvasData?.stages
    ) &&
    canvasData.stages.length > 0
      ? canvasData.stages
          .map(
            normalizeStage
          )
          .sort(
            (
              left,
              right
            ) =>
              left.order -
              right.order
          )
      : buildDefaultStages()
          .map(
            normalizeStage
          );

  const stageLayers =
    getStageLayers(
      stages
    );

  const stageObjects =
    getStageObjects(
      stages
    );

  /*
   * Preserve explicit legacy arrays.
   * Only derive them from stages when
   * the stored canvas does not contain
   * those arrays.
   */

  const layers =
    Array.isArray(
      canvasData?.layers
    ) &&
    canvasData.layers.length > 0
      ? canvasData.layers.map(
          normalizeLayer
        )
      : stageLayers.length > 0
      ? stageLayers
      : DEFAULT_LEGACY_LAYERS.map(
          normalizeLayer
        );

  const nodes =
    Array.isArray(
      canvasData?.nodes
    )
      ? normalizeObjectArray(
          canvasData.nodes
        )
      : stageObjects.filter(
          (object) =>
            object?.type !==
            "element"
        );

  const elements =
    Array.isArray(
      canvasData?.elements
    )
      ? normalizeObjectArray(
          canvasData.elements
        )
      : stageObjects.filter(
          (object) =>
            object?.type ===
            "element"
        );

  const currentStage =
    normalizeCurrentStage(
      canvasData?.currentStage ??
      DEFAULT_CURRENT_STAGE
    );

  const renderedStage =
    normalizeRenderedStage(
      canvasData?.renderedStage ??
      DEFAULT_RENDERED_STAGE
    );

  const savedLayers =
    Array.isArray(
      canvasData?.savedLayers
    )
      ? canvasData.savedLayers
      : [];

  return {
    id:
      canvasRecord?.id ??
      canvasData?.id ??
      project?.activeCanvasId ??
      null,

    name:
      canvasRecord?.name ??
      canvasData?.name ??
      "Untitled Canvas",

    version:
      canvasData?.version ??
      2,

    currentVersion:
      canvasRecord
        ?.current_version ??
      canvasData
        ?.currentVersion ??
      null,

    projectId:
      canvasRecord
        ?.project_id ??
      canvasData
        ?.projectId ??
      project?.id ??
      null,

    ownerId:
      canvasRecord
        ?.owner_id ??
      canvasData
        ?.ownerId ??
      null,

    createdBy:
      canvasRecord
        ?.created_by ??
      canvasData
        ?.createdBy ??
      null,

    /*
     * StageTooler model
     */

    currentStage,

    renderedStage,

    savedLayers,

    /*
     * Stage compatibility model
     */

    stages,

    /*
     * Legacy CanvasTooler model
     */

    layers,

    nodes,

    elements,

    grid: {
      enabled: true,
      visible: true,
      snap: true,
      size: 40,

      ...(
        canvasData?.grid ??
        {}
      )
    },

    metadata: {
      createdAt:
        canvasRecord
          ?.created_at ??
        canvasData
          ?.createdAt ??
        null,

      updatedAt:
        canvasRecord
          ?.updated_at ??
        canvasData
          ?.updatedAt ??
        null
    }
  };
}

export default renderCanvas;
