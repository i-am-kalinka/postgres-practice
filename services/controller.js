/*
node --env-file=.env transactionPractice.js
*/


import express from "express";
import { transferInventory } from "./inventoryService";

const app = express();

app.use( express.json() );


app.post("/inventory/transfers", async (req, res) => {
    const { sourceId, destinationId, quantity } = req.body ?? {};

    const result = await transferInventory(sourceId, destinationId, quantity);

    if (result.msg === "Inavilid input") {
        return res.status(400).json({ error: "Inavilid input" });
    }

    if (result.msg === "Warehouse doesn't exist") {
        return res.status(404).json({ error: "Warehouse doesn't exist" });
    }

    if (result.msg === "Insufficient stock") {
        return res.status(409).json({ error: "Insufficient stock" });
    }

    if (result.msg === "Destination warehouse not found") {
        return res.status(404).json({ error: "Destination warehouse not found" });
    }

    if (result.msg === "Success") {
        return res.status(200).json(result.data);
    }

    if (result.msg === "Internal server error") {
        return res.status(500).json({ error: "Internal server error" });
    }

});

app.listen(3000, () => {
    console.log("Server running on port 3000");
});


/*
import {
    transferInventory
} from "./services/inventoryService.js";

app.post("/inventory/transfers", async (req, res) => {
    const {
        sourceId,
        destinationId,
        quantity
    } = req.body ?? {};

    try {
        const result = await transferInventory(
            sourceId,
            destinationId,
            quantity
        );

        if (result.success) {
            return res.status(200).json(result.data);
        }

        if (result.reason === "INVALID_INPUT") {
            return res.status(400).json({
                error: "Invalid input"
            });
        }

        if (result.reason === "SOURCE_NOT_FOUND") {
            return res.status(404).json({
                error: "Source warehouse not found"
            });
        }

        if (result.reason === "DESTINATION_NOT_FOUND") {
            return res.status(404).json({
                error: "Destination warehouse not found"
            });
        }

        if (result.reason === "INSUFFICIENT_STOCK") {
            return res.status(409).json({
                error: "Insufficient stock"
            });
        }

        throw new Error("Unknown service outcome");

    } catch (err) {
        console.error(err);

        return res.status(500).json({
            error: "Internal server error"
        });
    }
});
*/