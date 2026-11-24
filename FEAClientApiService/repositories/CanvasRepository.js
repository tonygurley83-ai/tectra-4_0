const db = require(
  "../server/egg/postgres"
);

function getCanvasData(
  data
) {
  const hasCanvasData =
    Object.prototype.hasOwnProperty.call(
      data ?? {},
      "canvasData"
    );

  const hasCanvasDataSnakeCase =
    Object.prototype.hasOwnProperty.call(
      data ?? {},
      "canvas_data"
    );

  if (hasCanvasData) {
    return data.canvasData;
  }

  if (hasCanvasDataSnakeCase) {
    return data.canvas_data;
  }

  return undefined;
}

async function create(
  userId,
  data
) {
  const rawProject =
    data.projectId ??
    data.project_id ??
    null;

  const cleanProjectId =
    typeof rawProject === "object" &&
    rawProject?.id
      ? rawProject.id
      : typeof rawProject === "string" &&
        rawProject.trim() !== ""
      ? rawProject.trim()
      : null;

  const result = await db.query(
    `
    SELECT public.create_canvas(
      $1::uuid,
      $2::varchar,
      $3::jsonb,
      $4::uuid
    ) AS id
    `,
    [
      userId,
      data.name,
      data.canvasData ??
        data.canvas_data ??
        {},
      cleanProjectId
    ]
  );

  return result?.rows?.[0] ?? null;
}

async function findByProject(
  projectId
) {
  const result = await db.query(
    `
    SELECT *
    FROM public.get_canvases_by_project_id_or_owner(
      p_project_id => $1::uuid
    )
    `,
    [projectId]
  );

  return result?.rows ?? [];
}

async function findPersonal(
  userId
) {
  const result = await db.query(
    `
    SELECT *
    FROM public.get_canvases_by_project_id_or_owner(
      p_user_id => $1::uuid,
      p_is_shared => false
    )
    `,
    [userId]
  );

  return result?.rows ?? [];
}

async function findShared(
  userId
) {
  const result = await db.query(
    `
    SELECT *
    FROM public.get_canvases_by_project_id_or_owner(
      p_user_id => $1::uuid,
      p_is_shared => true
    )
    `,
    [userId]
  );

  return result?.rows ?? [];
}

async function findById(
  canvasId
) {
  const result = await db.query(
    `
    SELECT *
    FROM public.get_canvas(
      $1::uuid
    )
    `,
    [canvasId]
  );

  return result?.rows?.[0] ?? null;
}

async function findAccessibleById(
  userId,
  canvasId
) {
  return findById(canvasId);
}

async function update(
  userId,
  canvasId,
  data
) {
  const canvasData =
    getCanvasData(data);

  if (canvasData === undefined) {
    throw new Error(
      "canvasData or canvas_data is required " +
      "to save the canvas"
    );
  }

  const result = await db.query(
    `
    SELECT public.save_canvas(
      $1::uuid,
      $2::uuid,
      $3::jsonb
    ) AS version_number
    `,
    [
      canvasId,
      userId,
      canvasData
    ]
  );

  return result?.rows?.[0] ?? null;
}

async function updateName(
  userId,
  canvasId,
  name
) {
  const cleanName =
    typeof name === "string"
      ? name.trim()
      : "";

  if (!cleanName) {
    throw new Error(
      "Canvas name is required"
    );
  }

  const result = await db.query(
    `
    UPDATE public.canvases
    SET name = $3::varchar
    WHERE id = $1::uuid
      AND owner_id = $2::uuid
    RETURNING *
    `,
    [
      canvasId,
      userId,
      cleanName
    ]
  );

  return result?.rows?.[0] ?? null;
}

async function share(
  canvasId,
  targetUserId,
  permission
) {
  const result = await db.query(
    `
    SELECT public.share_canvas(
      $1::uuid,
      $2::uuid,
      $3
    ) AS shared
    `,
    [
      canvasId,
      targetUserId,
      permission
    ]
  );

  return Boolean(
    result?.rows?.[0]?.shared
  );
}

async function archive(
  canvasId,
  userId
) {
  const result = await db.query(
    `
    SELECT public.archive_canvas(
      $1::uuid,
      $2::uuid
    ) AS archived
    `,
    [
      canvasId,
      userId
    ]
  );

  return Boolean(
    result?.rows?.[0]?.archived
  );
}

async function restore(
  canvasId,
  userId
) {
  const result = await db.query(
    `
    SELECT public.restore_canvas(
      $1::uuid,
      $2::uuid
    ) AS restored
    `,
    [
      canvasId,
      userId
    ]
  );

  return Boolean(
    result?.rows?.[0]?.restored
  );
}

async function remove(
  userId,
  canvasId
) {
  const result = await db.query(
    `
    SELECT public.delete_canvas(
      $1::uuid,
      $2::uuid
    ) AS deleted
    `,
    [
      canvasId,
      userId
    ]
  );

  return Boolean(
    result?.rows?.[0]?.deleted
  );
}

/*
 * Layers
 */

async function getLayers(
  canvasId
) {
  const result = await db.query(
    `
    SELECT *
    FROM public.get_layers(
      $1::uuid
    )
    `,
    [canvasId]
  );

  return result?.rows ?? [];
}

async function createLayer(
  canvasId,
  userId,
  name,
  layerKind,
  layerData
) {
  const result = await db.query(
    `
    SELECT public.create_layer(
      $1::uuid,
      $2::uuid,
      $3::text,
      $4::text,
      $5::jsonb
    ) AS layer_id
    `,
    [
      canvasId,
      userId,
      name,
      layerKind,
      layerData
    ]
  );

  return result?.rows?.[0] ?? null;
}

async function updateLayer(
  layerId,
  layerData
) {
  const result = await db.query(
    `
    SELECT public.update_layer(
      $1::uuid,
      $2::jsonb
    ) AS updated
    `,
    [
      layerId,
      layerData
    ]
  );

  return result?.rows?.[0] ?? null;
}

async function deleteLayer(
  layerId
) {
  const result = await db.query(
    `
    SELECT public.delete_layer(
      $1::uuid
    ) AS deleted
    `,
    [layerId]
  );

  return result?.rows?.[0] ?? null;
}

async function saveCurrentStage(
  canvasId,
  userId,
  name,
  polys,
  holes
) {
  const result = await db.query(
    `
    SELECT public.save_current_stage(
      $1::uuid,
      $2::uuid,
      $3::text,
      $4::jsonb,
      $5::jsonb
    ) AS layer_id
    `,
    [
      canvasId,
      userId,
      name,
      JSON.stringify(polys),
      JSON.stringify(holes)
    ]
  );

  return result?.rows?.[0] ?? null;
}

async function saveRenderedLayer(
  canvasId,
  userId,
  name,
  mesh
) {
  const result = await db.query(
    `
    SELECT public.save_rendered_layer(
      $1::uuid,
      $2::uuid,
      $3::text,
      $4::jsonb
    ) AS layer_id
    `,
    [
      canvasId,
      userId,
      name,
      JSON.stringify(mesh)
    ]
  );

  return result?.rows?.[0] ?? null;
}

async function mergeLayers(
  targetLayerId,
  sourceLayerId
) {
  const result = await db.query(
    `
    SELECT public.merge_layers(
      $1::uuid,
      $2::uuid
    ) AS merged
    `,
    [
      targetLayerId,
      sourceLayerId
    ]
  );

  return result?.rows?.[0] ?? null;
}

async function flattenLayers(
  canvasId
) {
  const result = await db.query(
    `
    SELECT public.flatten_layers(
      $1::uuid
    ) AS layer_id
    `,
    [canvasId]
  );

  return result?.rows?.[0] ?? null;
}

module.exports = {
  create,
  findByProject,
  findPersonal,
  findShared,
  findById,
  findAccessibleById,

  update,
  updateName,

  share,
  archive,
  restore,

  delete: remove,

  getLayers,
  createLayer,
  updateLayer,
  deleteLayer,

  saveCurrentStage,
  saveRenderedLayer,

  mergeLayers,
  flattenLayers
};
