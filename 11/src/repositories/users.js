const pool = require("../db");

// password se ne vraca
async function findAllUsers() {
  const sql = "SELECT id, name, email FROM users";

  const [rows] = await pool.execute(sql);

  return rows;
}

// password ovde vec mora biti hesiran
async function insertUser(name, email, password) {
  const sql = "INSERT INTO users (name, email, password) VALUES (?, ?, ?)";

  const [result] = await pool.execute(sql, [name, email, password]);

  return result.insertId;
}

// Prepared statement - ? su placeholderi,
// vrednosti se salju odvojeno od SQL-a -> nema SQL injection
async function getUserByEmail(email) {
  const sql = "SELECT id, name, email FROM users WHERE email = ? LIMIT 1";
  const [rows] = await pool.query(sql, [email]);

  return rows[0] || null;
}

module.exports = { findAllUsers, insertUser, getUserByEmail };
