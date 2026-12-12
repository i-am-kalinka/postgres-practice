/*
node --env-file=.env transactionPractice.js
*/

import pool from  "./db.js";

async function main() {
    let client;

    try {
        client = await pool.connect();

        await client.query(`BEGIN`);

        const q1 = await client.query(`
            UPDATE warehouse_inventory
            SET stock_quantity = stock_quantity - $2
            WHERE warehouse_id = $1
                AND stock_quantity >= $2
            RETURNING *
        `, [1, 10]);

        console.log(q1.rows);

        if (q1.rowCount === 0) {
            throw new Error("First operation failed");
        }

        const q2 = await client.query(`
            UPDATE warehouse_inventory
            SET stock_quantity = stock_quantity + $2
            WHERE warehouse_id = $1
            RETURNING *
        `, [2, 10]);

        console.log(q2.rows);

        if (q2.rowCount === 0) {
            throw new Error("Second operation failed");
        }

        await client.query(`COMMIT`);
    } catch(err) {
        if (client !== undefined) {  //Was a client successfully acquired?
            try {
                await client.query(`ROLLBACK`);

                console.error(err.message);
            } catch(rollbackErr) {

                console.error(rollbackErr);

                client.release(true);  //Discard the connection
            }
        }
        console.log(err);

    } finally {
        client?.release();  //Return the connection for reuse

        await pool.end();
    }
}
main();
