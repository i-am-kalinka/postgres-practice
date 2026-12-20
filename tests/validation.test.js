import { test } from "node:test";
import assert from "node:assert/strict";

import { isPositiveInteger } from "../inputValidation.js";


// Arrange
const cases = [
    { input: 10, expected: true },
    { input: 1, expected: true },
    { input: 2147483647, expected: true },
    { input: 2147483648, expected: false },
    { input: 0, expected: false },
    { input: -10, expected: false },
    { input: 2.5, expected: false },
    { input: "10", expected: false },
    { input: true, expected: false },
    { input: null, expected: false },
    { input: undefined, expected: false },
    { input: [10], expected: false }
];

// Seperate test for each case
for (const { input, expected } of cases) {
    test(`validates ${JSON.stringify(input)}`, () => {

        // Act
        const result = isPositiveInteger(input);

    // Assert
    assert.equal(result, expected);
});
}


/*
node --test tests/validation.test.js
*/
