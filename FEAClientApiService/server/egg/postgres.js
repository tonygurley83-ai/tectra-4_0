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
        canvas_data JSON,
        scope VARCHAR(20) NOT NULL DEFAULT 'personal',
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
    await conn.query(`
      CREATE TABLE IF NOT EXISTS canvas_share_links (
        id CHAR(36) PRIMARY KEY,
        canvas_id CHAR(36) NOT NULL,
        target_user_id CHAR(36),
        permission VARCHAR(20) NOT NULL DEFAULT 'read',
        created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
      )
    `);
    await conn.query(`
      CREATE TABLE IF NOT EXISTS layers (
        id CHAR(36) PRIMARY KEY,
        canvas_id CHAR(36) NOT NULL,
        owner_id CHAR(36) NOT NULL,
        name VARCHAR(255) NOT NULL,
        layer_kind VARCHAR(20) NOT NULL,
        layer_data JSON,
        created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
      )
    `);
    // ── Migrations: add columns that may be missing from tables created before
    //    the column was introduced. We check INFORMATION_SCHEMA first so this
    //    works on MySQL versions that don't support ADD COLUMN IF NOT EXISTS.
    const colMigrations = [
      { table: 'canvases', column: 'canvas_data',      ddl: 'ALTER TABLE canvases ADD COLUMN canvas_data JSON' },
      { table: 'canvases', column: 'scope',            ddl: "ALTER TABLE canvases ADD COLUMN scope VARCHAR(20) NOT NULL DEFAULT 'personal'" },
      { table: 'canvases', column: 'current_version',  ddl: 'ALTER TABLE canvases ADD COLUMN current_version INT NOT NULL DEFAULT 1' },
    ];
    for (const { table, column, ddl } of colMigrations) {
      const [rows] = await conn.query(
        `SELECT 1 FROM INFORMATION_SCHEMA.COLUMNS
         WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = ? AND COLUMN_NAME = ?`,
        [table, column]
      );
      if (!rows.length) {
        await conn.query(ddl);
        console.log(`[DB] Migration: added ${table}.${column}`);
      }
    }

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
