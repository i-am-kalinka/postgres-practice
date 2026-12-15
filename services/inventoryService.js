import pool from  "../db.js";

import { isPositiveInteger } from "../inputValidation";


export async function transferInventory(sourceId, destinationId, quantity) {

    if (
        !isPositiveInteger(sourceId) ||
        !isPositiveInteger(destinationId) ||
        sourceId === destinationId ||
        !isPositiveInteger(quantity)
    ) {
        return { msg: "Inavilid input" };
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

                return { msg: "Warehouse doesn't exist" };
            }
            await client.query("ROLLBACK");

            return { msg: "Insufficient stock" };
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

            return { msg: "Destination warehouse not found" };
        }

        await client.query(`COMMIT`);

        return { 
            msg: "Success",
            data: {
                source: deductionResult.rows[0],
                destination: additionResult.rows[0]
            }
        };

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
        return { msg: "Internal server error" };

    } finally {
        client?.release();
    }
}