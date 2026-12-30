const db = require('../server/egg/postgres');
const { v4: uuidv4 } = require('uuid');

// ─── Canvas CRUD ────────────────────────────────────────────────────────────

async function create(userId, data) {
  const id = uuidv4();
  const projectId = data.projectId ?? null;
  const canvasData = data.canvasData ?? {};
  const scope = data.scope ?? 'personal';

  await db.query(
    'INSERT INTO canvases (id, name, owner_id, canvas_data, scope) VALUES (?, ?, ?, ?, ?)',
    [id, data.name, userId, JSON.stringify(canvasData), scope]
  );

  if (projectId) {
    await db.query(
      'INSERT INTO project_canvases (project_id, canvas_id) VALUES (?, ?)',
      [projectId, id]
    );
  }

  const result = await db.query(
    'SELECT * FROM canvases WHERE id = ?',
    [id]
  );
  return result?.rows?.[0] ?? null;
}

async function findByProject(projectId) {
  const result = await db.query(
    `SELECT c.* FROM canvases c
     INNER JOIN project_canvases pc ON pc.canvas_id = c.id
     WHERE pc.project_id = ?
     ORDER BY c.created_at DESC`,
    [projectId]
  );
  return result?.rows ?? [];
}

async function findPersonal(userId) {
  const result = await db.query(
    `SELECT c.* FROM canvases c
     WHERE c.owner_id = ? AND c.scope = 'personal'
     ORDER BY c.created_at DESC`,
    [userId]
  );
  return result?.rows ?? [];
}

async function findShared(userId) {
  // Canvases shared with this user via canvas_share_links
  const result = await db.query(
    `SELECT c.* FROM canvases c
     INNER JOIN canvas_share_links csl ON csl.canvas_id = c.id
     WHERE csl.target_user_id = ?
     ORDER BY c.created_at DESC`,
    [userId]
  );
  return result?.rows ?? [];
}

async function findById(userId, canvasId) {
  // Returns the canvas only if the requesting user owns it or has a share link
  const result = await db.query(
    `SELECT c.* FROM canvases c
     WHERE c.id = ?
       AND (
         c.owner_id = ?
         OR EXISTS (
           SELECT 1 FROM canvas_share_links csl
           WHERE csl.canvas_id = c.id
             AND csl.target_user_id = ?
         )
       )`,
    [canvasId, userId, userId]
  );
  return result?.rows?.[0] ?? null;
}

async function findAccessibleById(userId, canvasId) {
  return findById(userId, canvasId);
}

async function update(userId, canvasId, data) {
  const canvasData = data.canvasData ?? data.canvas_data;
  if (canvasData === undefined) {
    throw new Error('canvasData or canvas_data is required to save the canvas');
  }
  await db.query(
    'UPDATE canvases SET canvas_data = ?, current_version = current_version + 1 WHERE id = ? AND owner_id = ?',
    [JSON.stringify(canvasData), canvasId, userId]
  );
  const result = await db.query(
    'SELECT current_version AS version_number FROM canvases WHERE id = ?',
    [canvasId]
  );
  return result?.rows?.[0] ?? null;
}

async function updateName(userId, canvasId, name) {
  const cleanName = typeof name === 'string' ? name.trim() : '';
  if (!cleanName) throw new Error('Canvas name is required');
  await db.query(
    'UPDATE canvases SET name = ? WHERE id = ? AND owner_id = ?',
    [cleanName, canvasId, userId]
  );
  const result = await db.query(
    'SELECT * FROM canvases WHERE id = ? AND owner_id = ?',
    [canvasId, userId]
  );
  return result?.rows?.[0] ?? null;
}

async function share(canvasId, targetUserId, permission) {
  const id = uuidv4();
  await db.query(
    'INSERT INTO canvas_share_links (id, canvas_id, target_user_id, permission) VALUES (?, ?, ?, ?)',
    [id, canvasId, targetUserId, permission || 'read']
  );
  return true;
}

async function archive(canvasId, userId) {
  // Mark scope as archived
  await db.query(
    "UPDATE canvases SET scope = 'archived' WHERE id = ? AND owner_id = ?",
    [canvasId, userId]
  );
  return true;
}

async function restore(canvasId, userId) {
  await db.query(
    "UPDATE canvases SET scope = 'personal' WHERE id = ? AND owner_id = ?",
    [canvasId, userId]
  );
  return true;
}

async function remove(userId, canvasId) {
  await db.query('DELETE FROM project_canvases WHERE canvas_id = ?', [canvasId]);
  await db.query('DELETE FROM canvas_share_links WHERE canvas_id = ?', [canvasId]);
  await db.query('DELETE FROM layers WHERE canvas_id = ?', [canvasId]);
  const result = await db.query(
    'DELETE FROM canvases WHERE id = ? AND owner_id = ?',
    [canvasId, userId]
  );
  // mysql2 DELETE returns ResultSetHeader in rows[0]; affectedRows is the reliable signal
  const header = result?.rows?.[0];
  return (header?.affectedRows ?? result?.rowCount ?? 0) > 0;
}

// ─── Layers ─────────────────────────────────────────────────────────────────

async function getLayers(userId, canvasId) {
  // Verify the requesting user can access this canvas before returning layers
  const canvas = await findById(userId, canvasId);
  if (!canvas) return null; // caller should treat null as 403/404
  const result = await db.query(
    'SELECT * FROM layers WHERE canvas_id = ? ORDER BY created_at ASC',
    [canvasId]
  );
  return result?.rows ?? [];
}

async function createLayer(canvasId, userId, name, layerKind, layerData) {
  // Verify the requesting user can access this canvas before inserting a layer
  const canvas = await findById(userId, canvasId);
  if (!canvas) return null; // caller should treat null as 403/404
  const id = uuidv4();
  await db.query(
    'INSERT INTO layers (id, canvas_id, owner_id, name, layer_kind, layer_data) VALUES (?, ?, ?, ?, ?, ?)',
    [id, canvasId, userId, name, layerKind, JSON.stringify(layerData ?? {})]
  );
  const result = await db.query('SELECT * FROM layers WHERE id = ?', [id]);
  return result?.rows?.[0] ?? null;
}

async function updateLayer(userId, layerId, layerData) {
  // Verify the requesting user owns the canvas this layer belongs to
  const layerRow = await db.query(
    'SELECT canvas_id FROM layers WHERE id = ?',
    [layerId]
  );
  const layer = layerRow?.rows?.[0];
  if (!layer) return null;
  const canvas = await findById(userId, layer.canvas_id);
  if (!canvas) return null; // caller should treat null as 403/404
  await db.query(
    'UPDATE layers SET layer_data = ? WHERE id = ?',
    [JSON.stringify(layerData ?? {}), layerId]
  );
  const result = await db.query('SELECT * FROM layers WHERE id = ?', [layerId]);
  return result?.rows?.[0] ?? null;
}

async function saveCurrentStage(canvasId, userId, name, polys, holes) {
  // Verify the requesting user can access this canvas
  const canvas = await findById(userId, canvasId);
  if (!canvas) return null; // caller should treat null as 403/404
  // Store current stage as a 'poly' layer
  const id = uuidv4();
  const layerData = { polys, holes, renderType: 'triangle' };
  await db.query(
    'INSERT INTO layers (id, canvas_id, owner_id, name, layer_kind, layer_data) VALUES (?, ?, ?, ?, ?, ?)',
    [id, canvasId, userId, name || 'Stage', 'poly', JSON.stringify(layerData)]
  );
  const result = await db.query('SELECT * FROM layers WHERE id = ?', [id]);
  return result?.rows?.[0] ?? null;
}

async function saveRenderedLayer(canvasId, userId, name, mesh) {
  // Verify the requesting user can access this canvas
  const canvas = await findById(userId, canvasId);
  if (!canvas) return null; // caller should treat null as 403/404
  const id = uuidv4();
  const layerData = { mesh };
  await db.query(
    'INSERT INTO layers (id, canvas_id, owner_id, name, layer_kind, layer_data) VALUES (?, ?, ?, ?, ?, ?)',
    [id, canvasId, userId, name || 'Rendered', 'mesh', JSON.stringify(layerData)]
  );
  const result = await db.query('SELECT * FROM layers WHERE id = ?', [id]);
  return result?.rows?.[0] ?? null;
}

async function deleteLayer(userId, layerId) {
  // Verify the requesting user owns the canvas this layer belongs to
  const layerRow = await db.query(
    'SELECT canvas_id FROM layers WHERE id = ?',
    [layerId]
  );
  const layer = layerRow?.rows?.[0];
  if (!layer) return null;
  const canvas = await findById(userId, layer.canvas_id);
  if (!canvas) return null; // caller should treat null as 403/404
  await db.query('DELETE FROM layers WHERE id = ?', [layerId]);
  return true;
}

async function mergeLayers(userId, targetLayerId, sourceLayerId) {
  // Verify the requesting user owns the canvas both layers belong to
  const [targetRow, sourceRow] = await Promise.all([
    db.query('SELECT canvas_id, layer_data FROM layers WHERE id = ?', [targetLayerId]),
    db.query('SELECT canvas_id, layer_data FROM layers WHERE id = ?', [sourceLayerId]),
  ]);
  const target = targetRow?.rows?.[0];
  const source = sourceRow?.rows?.[0];
  if (!target || !source) return null;
  if (target.canvas_id !== source.canvas_id) return null;
  const canvas = await findById(userId, target.canvas_id);
  if (!canvas) return null; // caller should treat null as 403/404
  // Merge source layer_data into target (shallow merge of top-level keys)
  const targetData = typeof target.layer_data === 'string'
    ? JSON.parse(target.layer_data)
    : (target.layer_data ?? {});
  const sourceData = typeof source.layer_data === 'string'
    ? JSON.parse(source.layer_data)
    : (source.layer_data ?? {});
  const merged = Object.assign({}, targetData, sourceData);
  await db.query(
    'UPDATE layers SET layer_data = ? WHERE id = ?',
    [JSON.stringify(merged), targetLayerId]
  );
  await db.query('DELETE FROM layers WHERE id = ?', [sourceLayerId]);
  const result = await db.query('SELECT * FROM layers WHERE id = ?', [targetLayerId]);
  return result?.rows?.[0] ?? null;
}

async function flattenLayers(userId, canvasId) {
  // Verify the requesting user can access this canvas
  const canvas = await findById(userId, canvasId);
  if (!canvas) return null; // caller should treat null as 403/404
  const layersResult = await db.query(
    'SELECT * FROM layers WHERE canvas_id = ? ORDER BY created_at ASC',
    [canvasId]
  );
  const layers = layersResult?.rows ?? [];
  if (layers.length === 0) return [];
  // Merge all layer_data into the first layer, delete the rest
  const base = layers[0];
  let merged = typeof base.layer_data === 'string'
    ? JSON.parse(base.layer_data)
    : (base.layer_data ?? {});
  for (let i = 1; i < layers.length; i++) {
    const ld = typeof layers[i].layer_data === 'string'
      ? JSON.parse(layers[i].layer_data)
      : (layers[i].layer_data ?? {});
    merged = Object.assign({}, merged, ld);
  }
  await db.query(
    'UPDATE layers SET layer_data = ? WHERE id = ?',
    [JSON.stringify(merged), base.id]
  );
  for (let i = 1; i < layers.length; i++) {
    await db.query('DELETE FROM layers WHERE id = ?', [layers[i].id]);
  }
  const result = await db.query('SELECT * FROM layers WHERE id = ?', [base.id]);
  return result?.rows ?? [];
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
  saveCurrentStage,
  saveRenderedLayer,
  deleteLayer,
  mergeLayers,
  flattenLayers,
};
