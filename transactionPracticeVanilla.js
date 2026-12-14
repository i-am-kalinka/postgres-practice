/*
node --env-file=.env transactionPracticeVanilla.js
*/

import pool from  "./db.js";

async function main() {
    let client;

    try {
        client = await pool.connect();

        await client.query(`BEGIN`);

        const source_id = 1;
        const destination_id = 2;
        const quantity = 10;

        const q1 = await client.query(`
            UPDATE warehouse_inventory
            SET stock_quantity = stock_quantity - $2
            WHERE warehouse_id = $1
                AND stock_quantity >= $2
            RETURNING *
        `, [source_id, quantity]);

        console.log(q1.rows);

        if (q1.rowCount === 0) {
            const q1c = await client.query(`
                SELECT *
                FROM warehouse_inventory
                WHERE warehouse_id = $1
            `, [source_id]);

            if (q1c.rows.length === 0) {
                throw new Error("Warehouse doesn't exist");
            }
            throw new Error("Insufficient stock");
        }

        const q2 = await client.query(`
            UPDATE warehouse_inventory
            SET stock_quantity = stock_quantity + $2
            WHERE warehouse_id = $1
            RETURNING *
        `, [destination_id, quantity]);

        console.log(q2.rows);

        if (q2.rowCount === 0) {
            throw new Error("Second operation failed");
        }

        await client.query(`COMMIT`);
        console.log("Transaction committed");

    } catch(err) {
        if (client !== undefined) {  // Was a client successfully acquired?
            try {
                await client.query(`ROLLBACK`);
                console.log("Transaction rolled back");

                console.error(err.message);
            } catch(rollbackErr) {

                console.error(rollbackErr);

                client.release(true);  // Discard the connection
                client = undefined;  // Make client not reusable
            }
        }
        console.log(err);

    } finally {
        // Return the connection for reuse
        // Skip if client is undefined
        client?.release();

        await pool.end();
    }
}

main();

/*
SELECT warehouse_id, stock_quantity
FROM warehouse_inventory
ORDER BY warehouse_id;

SELECT SUM(stock_quantity) AS total_stock
FROM warehouse_inventory;
*/


/*
const responses = await Promise.all([
    fetch("http://localhost:3000/products"),
    fetch("http://localhost:3000/products")
]);

for (const response of responses) {
    console.log(response.status);
    console.log(await response.json());
}
*/
