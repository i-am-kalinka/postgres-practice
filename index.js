// const client = require("./db");
const pool = require("./db");

async function main() {
    try {
        // Establishe the actual connection to the PostgreSQL server
        // await client.connect();

        console.log("Connected to PostgreSQL");

        const minPrice = 20;
        const maxPrice = 100;

        // Send an SQL statement and waits for the result
        // It returns a result object containing several properties

        // Automatically obtains an available connection, executes your query
        // and releases the connection back into the pool.
        const result = await pool.query(`
            SELECT name, price
            FROM products_v2
            WHERE price BETWEEN $1 AND $2
            ORDER BY price ASC
        `, [minPrice, maxPrice]);

        const test = await pool.query(`
            SELECT current_database(), current_user;
        `);

        // Access the returned database records as JavaScript objects
        console.log(result.rows);
        console.log(test.rows);

    } catch (error) {
        console.error(error);

    // Execute whether the operations in try succeed or fail
    } finally {

        // Close the database connection
        await pool.end();
    }
}

main();


// Start runtime, load envirnoment variables, execute javascript file
// node --env-file=.env index.js