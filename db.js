/*
const { Client } = require("pg");

// Create a JavaScript client object with the connection configuration
const client = new Client();

module.exports = client;
*/


// CommonJS
/*
const { Pool } = require("pg");
const pool = new Pool();
module.exports = pool;
*/

// ESM
import { Pool } from "pg";
const pool = new Pool();
export default pool;
