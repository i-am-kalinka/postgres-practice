/*
Controller => HTTP Communication
    - How do we communicate with the HTTP client?
*/

import { transferInventory } from "./inventoryService.js";

export async function createTransfer(req, res) {
    const { sourceId, destinationId, quantity } = req.body ?? {};

    try {
        // Access inventoryService
        const result = await transferInventory(sourceId, destinationId, quantity);

        if (result.msg === "INVALID_INPUT") {
            return res.status(400).json({ error: "Inavilid input" });
        }

        if (result.msg === "SOURCE_NOT_FOUND") {
            return res.status(404).json({ error: "Source warehouse not found" });
        }

        if (result.msg === "INSUFFICIENT_STOCK") {
            return res.status(409).json({ error: "Insufficient stock" });
        }

        if (result.msg === "DESTINATION_NOT_FOUND") {
            return res.status(404).json({ error: "Destination warehouse not found" });
        }

        if (result.msg === "SUCCESS") {
            return res.status(200).json(result.data);
        }
        
        throw new Error("Unknown service outcome");

    } catch (err) {
        console.error(err);

        return res.status(500).json({
            error: "Internal server error"
        });
    }

}