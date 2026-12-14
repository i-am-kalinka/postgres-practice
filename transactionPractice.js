/*
node --env-file=.env transactionPractice.js
*/

import pool from  "./db.js";

import { idValid } from "./inputValidation.js";

import express from "express";

const app = express();

app.use( express.json() );

app.post("/inventory/transfers", async (req, res) => {
    const { sourceId: source_id, destinationId: destination_id, quantity } = req.body ?? {};

    if (
        !idValid(source_id) ||
        !idValid(destination_id) ||
        Number(source_id) === Number(destination_id) ||
        !Number.isInteger(quantity) ||
        quantity <= 0
    ) {
        return res.status(400).json({ error: "Inavilid input" });
    }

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
        `, [source_id, quantity]);

        console.log(q1.rows);

        if (q1.rowCount === 0) {
            const q1c = await client.query(`
                SELECT *
                FROM warehouse_inventory
                WHERE warehouse_id = $1
            `, [source_id]);

            if (q1c.rows.length === 0) {
                await client.query("ROLLBACK");

                return res.status(404).json({ error: "Warehouse doesn't exist" });
            }
            await client.query("ROLLBACK");

            return res.status(409).json({ error: "Insufficient stock" });
        }

        const q2 = await client.query(`
            UPDATE warehouse_inventory
            SET stock_quantity = stock_quantity + $2
            WHERE warehouse_id = $1
            RETURNING *
        `, [destination_id, quantity]);

        console.log(q2.rows);

        if (q2.rowCount === 0) {
            await client.query("ROLLBACK");

            return res.status(404).json({ error: "Second operation failed" });
        }

        await client.query(`COMMIT`);

        return res.status(200).json({
            source: q1.rows[0],
            destination: q2.rows[0]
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
