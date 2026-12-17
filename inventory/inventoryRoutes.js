/*
Router => Method & Path Matching
    - Which function should handle this request?
*/

import express from "express";

import { createTransfer } from "./inventoryController.js";

export const router = express.Router();

// Local path(s)

// Access inventoryController
router.post("/transfers", createTransfer);
