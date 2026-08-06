const mysql = require("mysql2/promise");
const path = require("path");

require("dotenv").config({
  path: path.resolve(__dirname, "../../.env"),
});

const pool = mysql.createPool({
  host: process.env.DB_HOST,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD || "",
  database: process.env.DB_NAME,
  port: Number(process.env.DB_PORT) || 3306,
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
});

async function probarConexion() {
  try {
    const connection = await pool.getConnection();
    console.log(`Conexion correcta a MySQL: ${process.env.DB_HOST}:${process.env.DB_PORT || 3306}/${process.env.DB_NAME}`);
    connection.release();
    return { conectado: true };
  } catch (error) {
    console.error("Error al conectar con MySQL:", error.message);
    return { conectado: false, error: error.message };
  }
}

module.exports = { pool, probarConexion };
