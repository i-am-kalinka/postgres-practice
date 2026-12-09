/*
const { Client } = require("pg");

// Create a JavaScript client object with the connection configuration
const client = new Client();

module.exports = client;
*/

const { Pool } = require("pg");

const pool = new Pool();

module.exports = pool;