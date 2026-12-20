import { test } from "node:test";
import assert from "node:assert/strict";
import request from "supertest";

import app from "../inventory/inventoryApp.js";


test("rejects a negative transfer quantity", async () => {
    const response = await request(app)
        .post("/inventory/transfers")
        .send({
            sourceId: 1,
            destinationId: 2,
            quantity: -10
        });

    assert.equal(response.status, 400);
    assert.equal(response.body.error, "Invalid input");
});

test("rejects a fractional transfer quantity", async () => {
    const response = await request(app)
        .post("/inventory/transfers")
        .send({
            sourceId: 1,
            destinationId: 2,
            quantity: 10.5
        });

    assert.equal(response.status, 400);
    assert.equal(response.body.error, "Invalid input");
});

test("rejects a numeric string transfer quantity", async () => {
    const response = await request(app)
        .post("/inventory/transfers")
        .send({
            sourceId: 1,
            destinationId: 2,
            quantity: "10"
        });

    assert.equal(response.status, 400);
    assert.equal(response.body.error, "Invalid input");
});

test("rejects an identical warehouse id", async () => {
    const response = await request(app)
        .post("/inventory/transfers")
        .send({
            sourceId: 2,
            destinationId: 2,
            quantity: 10
        });

    assert.equal(response.status, 400);
    assert.equal(response.body.error, "Invalid input");
});

test("rejects a missing required property", async () => {
    const response = await request(app)
        .post("/inventory/transfers")
        .send({
            sourceId: 1,
            quantity: 10
        });

    assert.equal(response.status, 400);
    assert.equal(response.body.error, "Invalid input");
});

/*
There is no need to manually start the server for this.

node --env-file=.env --test tests/inventory.test.js
*/
