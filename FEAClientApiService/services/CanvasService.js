const repository =
  require(
    "../repositories/CanvasRepository"
  );

function createDefaultCanvasData() {
  return {
    version: 2,

    currentStage: {
      polys: [],
      holes: [],
      renderType: "triangle"
    },

    renderedStage: {
      mesh: null
    },

    layers: []
  };
}

function normalizeCanvasDataForCreate(
  raw
) {
  const candidate =
    raw?.canvasData ??
    raw?.canvas_data;

  if (
    !candidate ||
    typeof candidate !== "object" ||
    Array.isArray(candidate) ||
    Object.keys(candidate).length === 0
  ) {
    return createDefaultCanvasData();
  }

  return candidate;
}

function getProvidedCanvasData(
  raw
) {
  const hasCanvasData =
    Object.prototype.hasOwnProperty.call(
      raw ?? {},
      "canvasData"
    );

  const hasCanvasDataSnakeCase =
    Object.prototype.hasOwnProperty.call(
      raw ?? {},
      "canvas_data"
    );

  if (
    !hasCanvasData &&
    !hasCanvasDataSnakeCase
  ) {
    return undefined;
  }

  const candidate =
    raw.canvasData ??
    raw.canvas_data;

  if (
    !candidate ||
    typeof candidate !== "object" ||
    Array.isArray(candidate)
  ) {
    throw new Error(
      "canvasData must be a JSON object"
    );
  }

  return candidate;
}

function normalizeProjectId(
  raw
) {
  if (
    !raw ||
    raw === "__personal__" ||
    raw === "__shared__"
  ) {
    return null;
  }

  if (
    typeof raw === "object" &&
    raw?.id
  ) {
    return raw.id;
  }

  const value =
    String(raw).trim();

  return value.length
    ? value
    : null;
}

function getProvidedName(
  raw
) {
  const hasName =
    Object.prototype.hasOwnProperty.call(
      raw ?? {},
      "name"
    );

  if (!hasName) {
    return undefined;
  }

  if (typeof raw.name !== "string") {
    throw new Error(
      "Canvas name must be a string"
    );
  }

  const name =
    raw.name.trim();

  if (!name) {
    throw new Error(
      "Canvas name required"
    );
  }

  return name;
}

async function createCanvas(
  userId,
  data
) {
  if (!userId) {
    throw new Error(
      "User ID required"
    );
  }

  const name =
    getProvidedName(data);

  if (!name) {
    throw new Error(
      "Canvas name required"
    );
  }

  const projectId =
    normalizeProjectId(
      data.projectId ??
      data.project_id
    );

  const scope =
    projectId
      ? "project"
      : data.scope === "shared"
      ? "shared"
      : "personal";

  return repository.create(
    userId,
    {
      projectId,
      name,
      canvasData:
        normalizeCanvasDataForCreate(data),
      scope
    }
  );
}

async function getProjectCanvases(
  userId,
  projectId
) {
  // Verify the requesting user owns the project before listing its canvases
  const db = require('../server/egg/postgres');
  const projectRow = await db.query(
    'SELECT id FROM projects WHERE id = ? AND owner_id = ?',
    [projectId, userId]
  );
  if (!projectRow?.rows?.[0]) return null; // caller treats null as 403/404
  return repository.findByProject(
    projectId
  );
}

async function getPersonalCanvases(
  userId
) {
  return repository.findPersonal(
    userId
  );
}

async function getSharedCanvases(
  userId
) {
  return repository.findShared(
    userId
  );
}

async function getCanvasById(
  userId,
  canvasId
) {
  return repository.findById(
    userId,
    canvasId
  );
}

async function updateCanvas(
  userId,
  canvasId,
  data
) {
  const name =
    getProvidedName(data);

  const canvasData =
    getProvidedCanvasData(data);

  const hasName =
    name !== undefined;

  const hasCanvasData =
    canvasData !== undefined;

  if (!hasName && !hasCanvasData) {
    throw new Error(
      "Provide name or canvasData"
    );
  }

  let canvas = null;
  let saved = null;

  if (hasName) {
    canvas =
      await repository.updateName(
        userId,
        canvasId,
        name
      );
  }

  if (hasCanvasData) {
    saved =
      await repository.update(
        userId,
        canvasId,
        {
          canvasData
        }
      );
  }

  if (hasName && !hasCanvasData)
    return canvas;

  if (!hasName && hasCanvasData)
    return saved;

  return {
    canvas,
    saved
  };
}

async function shareCanvas(
  userId,
  canvasId,
  targetUserId,
  permission
) {
  // Only the canvas owner may share it
  const canvas = await repository.findById(userId, canvasId);
  if (!canvas) return null; // caller should treat null as 403/404
  if (canvas.owner_id !== userId) return null;
  return repository.share(
    canvasId,
    targetUserId,
    permission || "read"
  );
}

async function deleteCanvas(
  userId,
  canvasId
) {
  return repository.delete(
    userId,
    canvasId
  );
}

/*
 * Layers
 */

async function getLayers(
  userId,
  canvasId
) {
  if (!canvasId) {
    throw new Error(
      "Canvas ID required"
    );
  }

  if (!userId) {
    throw new Error(
      "User ID required"
    );
  }

  return repository.getLayers(
    userId,
    canvasId
  );
}

async function createLayer(
  canvasId,
  userId,
  name,
  layerKind,
  layerData
) {
  if (!canvasId) {
    throw new Error(
      "Canvas ID required"
    );
  }

  if (!userId) {
    throw new Error(
      "User ID required"
    );
  }

  if (!name) {
    throw new Error(
      "Layer name required"
    );
  }

  if (
    layerKind !== "poly" &&
    layerKind !== "mesh"
  ) {
    throw new Error(
      "Layer kind must be poly or mesh"
    );
  }

  return repository.createLayer(
    canvasId,
    userId,
    name,
    layerKind,
    layerData || {}
  );
}

async function updateLayer(
  userId,
  layerId,
  layerData
) {
  if (!layerId) {
    throw new Error(
      "Layer ID required"
    );
  }

  if (!userId) {
    throw new Error(
      "User ID required"
    );
  }

  return repository.updateLayer(
    userId,
    layerId,
    layerData || {}
  );
}

async function deleteLayer(
  userId,
  layerId
) {
  if (!layerId) {
    throw new Error(
      "Layer ID required"
    );
  }

  if (!userId) {
    throw new Error(
      "User ID required"
    );
  }

  return repository.deleteLayer(
    userId,
    layerId
  );
}

/*
 * Current Stage
 */

async function saveCurrentStage(
  canvasId,
  userId,
  name,
  polys,
  holes
) {
  if (!canvasId) {
    throw new Error(
      "Canvas ID required"
    );
  }

  if (!userId) {
    throw new Error(
      "User ID required"
    );
  }

  if (!name) {
    throw new Error(
      "Layer name required"
    );
  }

  return repository.saveCurrentStage(
    canvasId,
    userId,
    name,
    polys || [],
    holes || []
  );
}

/*
 * Rendered Stage
 */

async function saveRenderedLayer(
  canvasId,
  userId,
  name,
  mesh
) {
  if (!canvasId) {
    throw new Error(
      "Canvas ID required"
    );
  }

  if (!userId) {
    throw new Error(
      "User ID required"
    );
  }

  if (!name) {
    throw new Error(
      "Layer name required"
    );
  }

  return repository.saveRenderedLayer(
    canvasId,
    userId,
    name,
    mesh || {}
  );
}

/*
 * Layer Operations
 */

async function mergeLayers(
  userId,
  targetLayerId,
  sourceLayerId
) {
  if (!targetLayerId) {
    throw new Error(
      "Target layer required"
    );
  }

  if (!sourceLayerId) {
    throw new Error(
      "Source layer required"
    );
  }

  if (!userId) {
    throw new Error(
      "User ID required"
    );
  }

  return repository.mergeLayers(
    userId,
    targetLayerId,
    sourceLayerId
  );
}

async function flattenLayers(
  userId,
  canvasId
) {
  if (!canvasId) {
    throw new Error(
      "Canvas ID required"
    );
  }

  if (!userId) {
    throw new Error(
      "User ID required"
    );
  }

  return repository.flattenLayers(
    userId,
    canvasId
  );
}

module.exports = {
  createCanvas,
  getProjectCanvases,
  getPersonalCanvases,
  getSharedCanvases,
  getCanvasById,

  updateCanvas,

  shareCanvas,
  deleteCanvas,

  getLayers,
  createLayer,
  updateLayer,
  deleteLayer,

  saveCurrentStage,
  saveRenderedLayer,

  mergeLayers,
  flattenLayers
};
