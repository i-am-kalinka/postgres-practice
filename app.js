// CommonJS
/*
const express = require("express");
const pool = require("./db");
*/

import express from "express";
import pool from "./db.js";

import { isValid } from "./inputValidation.js";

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
    if ( !isValid(id) ) {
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


app.listen(3000, () => {
    console.log("Server running on port 3000");
});
