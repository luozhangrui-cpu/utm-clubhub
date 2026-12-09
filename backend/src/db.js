import mysql from 'mysql2/promise';

// When DB_HOST is set, every module talks to MySQL through this pool.
// When it is empty, db is null and modules fall back to the in-memory demo store.
export const db = process.env.DB_HOST
  ? mysql.createPool({
      host: process.env.DB_HOST,
      port: Number(process.env.DB_PORT || 3306),
      user: process.env.DB_USER,
      password: process.env.DB_PASSWORD,
      database: process.env.DB_NAME || 'utm_clubhub',
      dateStrings: true,
    })
  : null;

export const isDemoMode = db === null;
