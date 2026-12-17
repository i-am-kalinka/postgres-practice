/*
Service => Business Logic & Transaction
    - What should the application do?
*/

import pool from  "../db.js";

import { isPositiveInteger } from "../inputValidation.js";

import { deductStock, findWarehouseById, addStock } from "./inventoryRepository.js";


export async function transferInventory(sourceId, destinationId, quantity) {

    if (
        !isPositiveInteger(sourceId) ||
        !isPositiveInteger(destinationId) ||
        sourceId === destinationId ||
        !isPositiveInteger(quantity)
    ) {
        return { msg: "INVALID_INPUT" };
    }

    let client;
    try {
        client = await pool.connect();

        await client.query(`BEGIN`);

        const deductionResult = await deductStock(client, sourceId, quantity);

        if (deductionResult === null) {
            const source = await findWarehouseById(client, sourceId);

            if (source === null) {
                await client.query("ROLLBACK");

                return { msg: "SOURCE_NOT_FOUND" };
            }
            await client.query("ROLLBACK");

            return { msg: "INSUFFICIENT_STOCK" };
        }

        const additionResult = await addStock(client, destinationId, quantity);

        if (additionResult === null) {
            await client.query("ROLLBACK");

            return { msg: "DESTINATION_NOT_FOUND" };
        }

        await client.query(`COMMIT`);

        return { 
            msg: "SUCCESS",
            data: {
                source: deductionResult,
                destination: additionResult
            }
        };

    } catch(err) {
        if (client !== undefined) {
            try {
                await client.query(`ROLLBACK`);

            } catch(rollbackErr) {
                console.error(rollbackErr);

                client.release(true);
                client = undefined;
            }
        }

        // Pass on the error to the controller
        throw err;

    } finally {
        client?.release();
    }
}
