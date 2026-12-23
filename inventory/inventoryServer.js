import app from "./inventoryApp.js"; 

app.listen(3000, () => {
    console.log("Server running on port 3000");
});

/*
Development
node --env-file=.env inventory/inventoryServer.js

Testing
node --env-file=.env.test --test tests/inventory.test.js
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