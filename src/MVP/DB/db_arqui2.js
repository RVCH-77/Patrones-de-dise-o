import mysql from 'mysql2/promise';
import dotenv from 'dotenv';
dotenv.config();

// Conexión secundaria (BD arqui2)
// Usa variables de entorno propias; si no existen, aplica valores por defecto.
const pool = mysql.createPool({
  host: process.env.ARQUI2_DB_HOST || process.env.DB_HOST || 'localhost',
  user: process.env.ARQUI2_DB_USER || process.env.DB_USER || 'root',
  password: process.env.ARQUI2_DB_PASS || process.env.DB_PASS || '',
  database: process.env.ARQUI2_DB_NAME || 'arqui2',
  port: process.env.ARQUI2_DB_PORT ? Number(process.env.ARQUI2_DB_PORT) : (process.env.DB_PORT ? Number(process.env.DB_PORT) : 3306),
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
});

export default pool;