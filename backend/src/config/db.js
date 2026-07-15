const sqlite3 = require('sqlite3').verbose();
const mysql = require('mysql2/promise');
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '../../.env') });

const dbType = process.env.DB_TYPE || 'sqlite';
let dbInstance = null;
let mysqlPool = null;

if (dbType === 'sqlite') {
  const dbPath = path.join(__dirname, '../../', process.env.DB_FILE || 'dssams.db');
  dbInstance = new sqlite3.Database(dbPath, (err) => {
    if (err) {
      console.error('Failed to connect to SQLite:', err.message);
    } else {
      console.log('Connected to SQLite database at:', dbPath);
    }
  });
} else {
  // MySQL connection pooling
  mysqlPool = mysql.createPool({
    host: process.env.DB_HOST || '127.0.0.1',
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASS || '',
    database: process.env.DB_NAME || 'dssams',
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0
  });
  console.log('Created MySQL Connection Pool.');
}

/**
 * Promise-based query execution helper wrapping both SQLite and MySQL drivers
 */
const query = (sql, params = []) => {
  return new Promise(async (resolve, reject) => {
    if (dbType === 'sqlite') {
      const isSelect = sql.trim().toUpperCase().startsWith('SELECT');
      if (isSelect) {
        dbInstance.all(sql, params, (err, rows) => {
          if (err) {
            reject(err);
          } else {
            resolve(rows);
          }
        });
      } else {
        dbInstance.run(sql, params, function (err) {
          if (err) {
            reject(err);
          } else {
            resolve({ insertId: this.lastID, affectedRows: this.changes });
          }
        });
      }
    } else {
      try {
        const [results] = await mysqlPool.execute(sql, params);
        resolve(results);
      } catch (err) {
        reject(err);
      }
    }
  });
};

module.exports = {
  query,
  dbType
};
