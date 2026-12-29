const mysql = require('mysql2/promise');

const pool = mysql.createPool({
  host: process.env.DB_HOST,
  port: Number(process.env.DB_PORT || '3306'),
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  waitForConnections: true,
  connectionLimit: 10,
  allowPublicKeyRetrieval: true,
  ssl: false,
});

// Create tables on startup (idempotent)
async function initDb() {
  const conn = await pool.getConnection();
  try {
    await conn.query(`
      CREATE TABLE IF NOT EXISTS users (
        id CHAR(36) PRIMARY KEY,
        email VARCHAR(320) UNIQUE NOT NULL,
        display_name VARCHAR(255) NOT NULL,
        role VARCHAR(50) NOT NULL DEFAULT 'Engineer',
        identity_hash CHAR(64) UNIQUE,
        created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
        last_login DATETIME
      )
    `);
    await conn.query(`
      CREATE TABLE IF NOT EXISTS user_identities (
        id CHAR(36) PRIMARY KEY,
        user_id CHAR(36) NOT NULL,
        provider VARCHAR(50) NOT NULL,
        provider_user_id VARCHAR(255) NOT NULL,
        provider_email VARCHAR(320),
        created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
        CONSTRAINT fk_user FOREIGN KEY (user_id) REFERENCES users(id),
        CONSTRAINT uq_provider_identity UNIQUE (provider, provider_user_id)
      )
    `);
    await conn.query(`
      CREATE TABLE IF NOT EXISTS projects (
        id CHAR(36) PRIMARY KEY,
        name VARCHAR(255) NOT NULL,
        owner_id CHAR(36) NOT NULL,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
      )
    `);
    await conn.query(`
      CREATE TABLE IF NOT EXISTS canvases (
        id CHAR(36) PRIMARY KEY,
        name VARCHAR(255) NOT NULL,
        owner_id CHAR(36) NOT NULL,
        current_version INT NOT NULL DEFAULT 1,
        created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
      )
    `);
    await conn.query(`
      CREATE TABLE IF NOT EXISTS project_canvases (
        project_id CHAR(36) NOT NULL,
        canvas_id CHAR(36) NOT NULL,
        PRIMARY KEY (project_id, canvas_id)
      )
    `);
    console.log('[DB] Tables ready');
  } finally {
    conn.release();
  }
}

initDb().catch(err => console.error('[DB] Init error:', err.message));

// Adapter: expose a query() method compatible with the existing repository code
// pg returns { rows: [...] }; mysql2 returns [rows, fields]
pool.query = async (sql, params) => {
  const [rows] = await pool.execute(sql, params || []);
  return { rows: Array.isArray(rows) ? rows : [rows], rowCount: Array.isArray(rows) ? rows.length : 1 };
};

module.exports = pool;
