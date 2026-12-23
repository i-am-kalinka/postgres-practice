import { test, before, after, beforeEach } from "node:test";
import assert from "node:assert/strict";
import request from "supertest";

import app from "../inventory/inventoryApp.js";
import pool from "../db.js";


async function getInventory() {
    const result = await pool.query(`
        SELECT warehouse_id, stock_quantity
        FROM warehouse_inventory
        ORDER BY warehouse_id
    `);

    return result.rows;
}

async function assertNoOpenTransactions() {
    const result = await pool.query(`
        SELECT pid, state
        FROM pg_stat_activity
        WHERE datname = current_database()
            AND state LIKE 'idle in transaction%'
    `);

    // While equal() just compares objects,
    // deepEqual() compares the contents and structure.
    assert.deepEqual(result.rows, []);
}


// Verify test database identity
before(async () => {
    const result = await pool.query(`
        SELECT current_database() AS name
    `);

    assert.equal(
        result.rows[0].name,
        "practice_test_db",
        "Refusing to run against a non-test database"
    );
});

// Reset test fixtures
beforeEach(async () => {
    await pool.query(`
        TRUNCATE TABLE warehouse_inventory
    `);

    await pool.query(`
        INSERT INTO warehouse_inventory (
            warehouse_id,
            warehouse_name,
            stock_quantity
        )
        VALUES
            (1, 'Warehouse A', 40),
            (2, 'Warehouse B', 100)
    `);
});


test("valid transfer", async () => {
    const response = await request(app)
        .post("/inventory/transfers")
        .send({
            sourceId: 1,
            destinationId: 2,
            quantity: 10
        });

    assert.equal(response.status, 200);

    assert.deepEqual(response.body, {
        source: {
            warehouse_id: 1,
            warehouse_name: "Warehouse A",
            stock_quantity: 30
        },
        destination: {
            warehouse_id: 2,
            warehouse_name: "Warehouse B",
            stock_quantity: 110
        }
    });

    assert.deepEqual(await getInventory(), [
        { warehouse_id: 1, stock_quantity: 30 },
        { warehouse_id: 2, stock_quantity: 110 }
    ]);
});

test("insufficient stock", async () => {
    const response = await request(app)
        .post("/inventory/transfers")
        .send({
            sourceId: 1,
            destinationId: 2,
            quantity: 50
        });

    assert.equal(response.status, 409);
    assert.equal(response.body.error, "Insufficient stock");
    assert.deepEqual(await getInventory(), [
        { warehouse_id: 1, stock_quantity: 40 },
        { warehouse_id: 2, stock_quantity: 100 }
    ]);
});

test("nonexisting destination", async () => {
    const response = await request(app)
        .post("/inventory/transfers")
        .send({
            sourceId: 1,
            destinationId: 999,
            quantity: 10
        });

    assert.equal(response.status, 404);
    assert.equal(response.body.error, "Destination warehouse not found");
    assert.deepEqual(await getInventory(), [
        { warehouse_id: 1, stock_quantity: 40 },
        { warehouse_id: 2, stock_quantity: 100 }
    ]);
});


test("concurrency including partial conflict", async () => {
    const payload = {
        sourceId: 1,
        destinationId: 2,
        quantity: 30
    };

    const request_1 = request(app)
        .post("/inventory/transfers")
        .send(payload);

    const request_2 = request(app)
        .post("/inventory/transfers")
        .send(payload);

    const responses = await Promise.all([request_1, request_2]);

    const statuses = responses
        .map(response => response.status)
        .sort((a, b) => a - b);  // Comparator function

    assert.deepEqual(statuses, [200, 409]);

    const rejectedResponse = responses.find(response => response.status === 409);
    assert.equal(rejectedResponse.body.error, "Insufficient stock");

    const successfulResponse = responses.find(response => response.status === 200);
    assert.equal(successfulResponse.body.source.stock_quantity, 10);
    assert.equal(successfulResponse.body.destination.stock_quantity, 130);

    await assertNoOpenTransactions();
});


// Close the test process's connection pool
after(async () => {
    await pool.end();
});


/*
npm run test:db
*/
