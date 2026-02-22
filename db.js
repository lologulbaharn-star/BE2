// db.js
const { Pool } = require("pg");

const pool = new Pool({
  user: "postgres",          
  host: "localhost",
  database: "BE2",           
  password: "DB_PASSWORD", 
  port: 5432,
});

module.exports = pool;