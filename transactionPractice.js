/*
node --env-file=.env transactionPractice.js
*/

import pool from  "./db.js";

import { idValid as isPositiveInteger } from "./inputValidation.js";

import express from "express";

const app = express();

app.use( express.json() );

app.post("/inventory/transfers", async (req, res) => {
    const { sourceId, destinationId, quantity } = req.body ?? {};

    if (
        !isPositiveInteger(sourceId) ||
        !isPositiveInteger(destinationId) ||
        Number(sourceId) === Number(destinationId) ||
        !isPositiveInteger(quantity)
    ) {
        return res.status(400).json({ error: "Inavilid input" });
    }

    let client;
    try {
        client = await pool.connect();

        await client.query(`BEGIN`);

        const deductionResult = await client.query(`
            UPDATE warehouse_inventory
            SET stock_quantity = stock_quantity - $2
            WHERE warehouse_id = $1
                AND stock_quantity >= $2
            RETURNING *
        `, [sourceId, quantity]);

        console.log(deductionResult.rows);

        if (deductionResult.rowCount === 0) {
            const sourceResult = await client.query(`
                SELECT *
                FROM warehouse_inventory
                WHERE warehouse_id = $1
            `, [sourceId]);

            if (sourceResult.rows.length === 0) {
                await client.query("ROLLBACK");

                return res.status(404).json({ error: "Warehouse doesn't exist" });
            }
            await client.query("ROLLBACK");

            return res.status(409).json({ error: "Insufficient stock" });
        }

        const additionResult = await client.query(`
            UPDATE warehouse_inventory
            SET stock_quantity = stock_quantity + $2
            WHERE warehouse_id = $1
            RETURNING *
        `, [destinationId, quantity]);

        console.log(additionResult.rows);

        if (additionResult.rowCount === 0) {
            await client.query("ROLLBACK");

            return res.status(404).json({ error: "Destination warehouse not found" });
        }

        await client.query(`COMMIT`);

        return res.status(200).json({
            source: deductionResult.rows[0],
            destination: additionResult.rows[0]
        });

    } catch(err) {
        if (client !== undefined) {
            try {
                await client.query(`ROLLBACK`);

                console.error(err.message);

            } catch(rollbackErr) {
                console.error(rollbackErr);

                client.release(true);
                client = undefined;
            }
        }
        return res.status(500).json({ error: "Internal server error" });

    } finally {
        client?.release();
    }
});

app.listen(3000, () => {
    console.log("Server running on port 3000");
});


/*
SELECT
    pid,
    state,
    xact_start,
    query
FROM pg_stat_activity
WHERE datname = current_database()
    AND pid <> pg_backend_pid();
*/


async function concurrencyTest(url, options) {
    const responses = await Promise.all([
        fetch(url, options),
        fetch(url, options)
    ]);

    for (const response of responses) {
        console.log(response.status);
        console.log(await response.json());
    }
}

const testUrl = "http://localhost:3000/inventory/transfers";
const testOptions = {
    method: "POST",
    headers: {
        "Content-Type": "application/json"
    },
    body: JSON.stringify({
        "sourceId": 1,
        "destinationId": 2,
        "quantity": 30
    })
};

concurrencyTest(testUrl, testOptions);
