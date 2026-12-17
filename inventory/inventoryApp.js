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


app.listen(3000, () => {
    console.log("Server running on port 3000");
});

/*
node --env-file=.env inventory/inventoryApp.js
*/


async function concurrencyTest(url, options) {
    const responses = await Promise.all([
        fetch(url, options),
        fetch(url, options)
    ]);

    for (const response of responses) {
        console.log(response.status);
        console.log(await response.json());
    }
}

const testUrl = "http://localhost:3000/inventory/transfers";
const testOptions = {
    method: "POST",
    headers: {
        "Content-Type": "application/json"
    },
    body: JSON.stringify({
        "sourceId": 1,
        "destinationId": 2,
        "quantity": 30
    })
};

// concurrencyTest(testUrl, testOptions);
