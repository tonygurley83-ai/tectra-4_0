const db = require('../server/egg/postgres');

async function create(userId, name, projectId) {
  await db.query(
    'INSERT INTO projects (id, name, owner_id) VALUES (?, ?, ?)',
    [projectId, name, userId]
  );
  const result = await db.query(
    'SELECT * FROM projects WHERE id = ?',
    [projectId]
  );
  return result?.rows?.[0] ?? null;
}

async function findAll(userId) {
  const result = await db.query(
    'SELECT * FROM projects WHERE owner_id = ? ORDER BY created_at DESC',
    [userId]
  );
  return result?.rows ?? [];
}

async function findById(userId, projectId) {
  const result = await db.query(
    'SELECT * FROM projects WHERE id = ? AND owner_id = ?',
    [projectId, userId]
  );
  return result?.rows?.[0] ?? null;
}

async function update(userId, projectId, data) {
  await db.query(
    'UPDATE projects SET name = ? WHERE id = ? AND owner_id = ?',
    [data.name, projectId, userId]
  );
  const result = await db.query(
    'SELECT * FROM projects WHERE id = ? AND owner_id = ?',
    [projectId, userId]
  );
  return result?.rows?.[0] ?? null;
}

async function remove(userId, projectId) {
  const result = await db.query(
    'DELETE FROM projects WHERE id = ? AND owner_id = ?',
    [projectId, userId]
  );
  return (result?.rows?.[0]?.affectedRows ?? 0) > 0 ||
    (result?.rowCount ?? 0) > 0;
}

module.exports = {
  create,
  findAll,
  findById,
  update,
  delete: remove,
};
