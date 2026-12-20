export function idValid(input) {
    const value = Number(input);
    if (
        value <= 0 ||
        !Number.isInteger(value) ||
        value > 2147483647 // PostgreSQL's upper INTEGER range
    ) {
        return false;
    }
    return true;
}

export function isPositiveInteger(value) {
    return (
        Number.isInteger(value) &&
        value > 0 &&
        value <= 2147483647
    );
}

/*
console.log(idValid("5"));  //true
console.log(idValid("0"));  //false
console.log(idValid("-3"));  //false
console.log(idValid("abc"));  //false
console.log(idValid("2.5"));  //false
console.log(idValid(""));  //false
console.log(idValid("Infinity"));  //false
console.log(idValid("2147483648"));  //false
*/

export function priceValid(value) {
    return (
        Number.isFinite(value) &&
        value > 0 &&
        value <= 99999999.99 &&
        Number(value.toFixed(2)) === value
    );
}
/*
console.log(priceValid("5"));  //true
console.log(priceValid("0"));  //false
console.log(priceValid("-3"));  //false
console.log(priceValid("abc"));  //false
console.log(priceValid("2.5"));  //true
console.log(priceValid("2.558"));  //true
console.log(priceValid(""));  //false
console.log(priceValid("Infinity"));  //false
console.log(priceValid("999999990.99"));  //false
*/

function check(input) {
    const n = Number(input);
    if (
    !Number.isFinite(n) ||
    n < 0
    ) {
        return false;
    }
    return true;
}
// console.log( check("-5") );