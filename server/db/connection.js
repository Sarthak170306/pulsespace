const { Pool } = require('pg');
const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const fs = require('fs');
const { postgresSchema, sqliteSchema } = require('./schema');
require('dotenv').config();

let dbType = 'sqlite';
let pgPool = null;
let sqliteDb = null;

// Determine which database to use
if (process.env.DATABASE_URL || process.env.PG_HOST) {
  dbType = 'postgres';
  console.log('🔌 DB Adapter: Detected PostgreSQL environment variables. Using PostgreSQL.');
  pgPool = new Pool({
    connectionString: process.env.DATABASE_URL,
    host: process.env.PG_HOST,
    user: process.env.PG_USER,
    password: process.env.PG_PASSWORD,
    database: process.env.PG_DATABASE,
    port: process.env.PG_PORT || 5432,
    ssl: process.env.DATABASE_URL && !process.env.DATABASE_URL.includes('localhost') ? { rejectUnauthorized: false } : false
  });
} else {
  dbType = 'sqlite';
  console.log('📂 DB Adapter: No PostgreSQL config found. Using SQLite (zero-config local fallback).');
  
  // Ensure db folder exists
  const dbDir = path.join(__dirname, '..', 'data');
  if (!fs.existsSync(dbDir)) {
    fs.mkdirSync(dbDir, { recursive: true });
  }
  
  const dbPath = path.join(dbDir, 'reddit.db');
  sqliteDb = new sqlite3.Database(dbPath);
}

// Unified query function
const query = (text, params = []) => {
  return new Promise((resolve, reject) => {
    if (dbType === 'postgres') {
      pgPool.query(text, params, (err, res) => {
        if (err) return reject(err);
        resolve({ rows: res.rows });
      });
    } else {
      // SQLite: Translate PostgreSQL parameter markers ($1, $2, etc.) to SQLite markers (?)
      const sqliteSql = text.replace(/\$\d+/g, '?');
      
      sqliteDb.all(sqliteSql, params, (err, rows) => {
        if (err) return reject(err);
        resolve({ rows: rows || [] });
      });
    }
  });
};

// Database schema initialization
const initDb = async () => {
  console.log('🔄 Initializing database schema...');

  if (dbType === 'postgres') {
    // For postgres, we can execute the SQL schema directly
    await query(postgresSchema);
    console.log('✅ PostgreSQL Schema Initialized successfully.');
  } else {
    // For SQLite, we execute the commands one by one
    // SQLite's db.exec handles multiple statements at once
    return new Promise((resolve, reject) => {
      sqliteDb.exec(sqliteSchema, (err) => {
        if (err) {
          console.error('❌ SQLite Schema Init Error:', err);
          return reject(err);
        }
        console.log('✅ SQLite Schema Initialized successfully.');
        resolve();
      });
    });
  }
};

module.exports = {
  query,
  initDb,
  getDbType: () => dbType
};
