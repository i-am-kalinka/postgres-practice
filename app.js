// CommonJS
/*
const express = require("express");
const pool = require("./db");
*/

import express from "express";
import pool from "./db.js";

import { idValid } from "./inputValidation.js";
import { priceValid } from "./inputValidation.js";

const app = express();


// Dynamic price filtering
app.get("/products/search", async (req, res) => {
    const data = req.query.minPrice;  // Query prameter
    if (
        typeof data !== "string" ||
        data.trim() === ""
    ) {
        return res.status(400).json({ error: "Invalid input" });
    }
    const minPrice = Number(data);
    if (
        minPrice < 0 ||
        !Number.isFinite(minPrice)
    ) {
        return res.status(400).json({ error: "Invalid price" });
    }
    try {
        const result = await pool.query(`
            SELECT *
            FROM products_v2
            WHERE price >= $1
            `, [minPrice]);
        const products = result.rows;
        return res.status(200).json(products);
    } catch(err) {
        console.error(err);
        return res.status(500).json({
            error: "Database operation failed"
        });
    }
});

// One specific product
app.get("/products/:id", async (req, res) => {
    const id = Number(req.params.id);  // Path parameter
    if ( !idValid(id) ) {
        return res.status(400).json({ error: "Invalid id" });
    }
    try {
        const result = await pool.query(`
            SELECT *
            FROM products_v2
            WHERE id = $1
        `, [id]);
        if (result.rows.length === 0) {
            return res.status(404).json({ error: "Missing id" });
        }
        const product = result.rows[0];
        return res.status(200).json(product);
    } catch(err) {
        console.error(err);
        return res.status(500).json({
            error: "Database operation failed"
        });
    }
});

// All available products
app.get("/available-products", async (req, res) => {
    try {
        const result = await pool.query(`
            SELECT id, name, price, stock_quantity
            FROM products_v2
            WHERE stock_quantity > 0
            ORDER BY price ASC
        `);
        const availableProducts = result.rows;
        return res.status(200).json(availableProducts);
    } catch(err) {
        console.error(err);
        return res.status(500).json({
            error: "Database operation failed"
        });
    }
});

// All products
app.get("/products", async (req, res) => {
    try {
        const result = await pool.query(`
            SELECT *
            FROM products_v2
        `);
        const allProducts = result.rows;
        return res.status(200).json(allProducts);
    } catch(err) {
        console.error(err);
        return res.status(500).json({ 
            error: "Database operation failed"
        })
    }
});

// Turn incoming HTTP request bodies from JSON into a JavaScript object
app.use( express.json() );

app.post("/products", async (req, res) => {
    // Could have used object destructuring here
    const name = req.body?.name;
    if (
        typeof name !== "string"
    ) {
        return res.status(400).json({
            error: "Invalid name"
        });
    }
    name = name.trim();
    if (name === "") {
        return res.status(400).json({
            error: "Empty name"
        });
    }

    const price = req.body?.price;
    if ( !priceValid(price) ) {
        return res.status(400).json({
            error: "Invalid price"
        });
    }

    const stockQuantity = req.body?.stock_quantity;
    if (
        !Number.isInteger(stockQuantity) ||
        stockQuantity < 0 ||
        stockQuantity > 2147483647
    ) {
        console.log(typeof stockQuantity);
        return res.status(400).json({
            error: "Invalid stock_quantity"
        });
    }

    try {
        const newProduct = await pool.query(`
            INSERT INTO products_v2 (name, price, stock_quantity)
            VALUES ($1, $2, $3) 
            RETURNING *
        `, [name, price, stockQuantity]);

        return res.status(201).json(newProduct.rows[0]);
    } catch(err) {
        console.error(err);
        return res.status(500).json({ error: 
            "Internal Server Error"
        });
    }
});


app.patch("/products/:id", async (req, res) => {
    const id = Number(req.params.id);
    if ( !idValid(id) ) {
        return res.status(400).json({ 
            error: "Invalid id" 
        });
    }
    const price = req.body?.price;
    if ( !priceValid(price) ) {
        return res.status(401).json({
            error: "Invalid price"
        });
    }
    try {
        const result = await pool.query(`
            UPDATE products_v2
            SET price = $1
            WHERE id = $2
            RETURNING *
        `, [price, id]);
        if (result.rows.length === 0) {
            return res.status(404).json({ 
                error: "Missing id" 
            });
        }
        const updatedProduct = result.rows[0];
        return res.status(200).json(updatedProduct);
    } catch(err) {
        console.error(err);
        return res.status(500).json({ error: 
            "Internal Server Error"
        });
    }
});

app.delete("/products/:id", async (req, res) => {
    const id = Number(req.params.id);
    if ( !idValid(id) ) {
        return res.status(400).json({ 
            error: "Invalid id" 
        });
    }
    try {
        const result = await pool.query(`
            DELETE FROM products_v2
            WHERE id = $1
        `, [id]);
        if (result.rowCount === 0) {
            return res.status(404).json({ 
                error: "Nothing was deleted" 
            });
        }
        if (result.rowCount === 1) {
            // 1) Set the response's status code
            // 2) Complete the HTTP response
            return res.status(204).end();
        }
    } catch(err) {
        console.error(err);
        return res.status(500).json({ error: 
            "Internal Server Error"
        });
    }
});


app.post("/constraint_products", async (req, res) => {
    const { sku, name, price, stock_quantity } = req.body ?? {};

    if (
        typeof sku !== "string"
    ) {
        return res.status(400).json({
            error: "Invalid sku"
        });
    }
    sku = sku.trim();
    if (sku === "") {
        return res.status(400).json({
            error: "Empty name"
        });
    }

    if (
        typeof name !== "string"
    ) {
        return res.status(400).json({
            error: "Invalid name"
        });
    }
    name = name.trim();
    if (name === "") {
        return res.status(400).json({
            error: "Empty name"
        });
    }

    if ( 
        !priceValid(price) 
    ) {
        return res.status(400).json({
            error: "Invalid price"
        });
    }

    if (
        !Number.isInteger(stock_quantity) ||
        stock_quantity < 0 ||
        stock_quantity > 2147483647
    ) {
        return res.status(400).json({
            error: "Invalid stock_quantity"
        });
    }

    try {
        const result = await pool.query(`
            INSERT INTO constraint_products (sku, name, price, stock_quantity)
            VALUES ($1, $2, $3, $4)
            RETURNING *    
        `, [sku, name, price, stock_quantity]);

        return res.status(201).json(result.rows[0]);
    } catch(err) {
        if (
            err.code === "23505" &&
            err.constraint === "constraint_products_sku_unique"
        ) {
            return res.status(409).json({
                error: "Product already exists"
            });
        }

        console.error(err);

        return res.status(500).json({
            error: "Internal server error"
        });
    }
});

// node --env-file=.env app.js
app.listen(3000, () => {
    console.log("Server running on port 3000");
});



/*
Challange 178

Use ALTER TABLE on this, to prevent NULL values from being accepted.
A CHECK evaluates to true for a NULL value.

price NUMERIC(10,2) CHECK (price > 0),
stock_quantity INTEGER CHECK (stock_quantity >= 0)
*/
