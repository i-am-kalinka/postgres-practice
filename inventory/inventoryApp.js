import express from "express";

import { router as inventoryRouter } from "./inventoryRoutes.js";

import { requestLogger } from "../middleware/requestLogger.js";
import { errorHandler } from "../middleware/errorHandler.js";


const app = express();

app.use( express.json() );

app.use(requestLogger);

// Where the router is mounted (Prefix)
app.use("/inventory", inventoryRouter);

// Error-handling middleware
app.use(errorHandler);

export default app;
