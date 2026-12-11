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


export function priceValid(input) {
    const value = Number(input);
    if (
        !Number.isFinite(value) ||  // Nan, +Inf, -Inf
        value <= 0
    ) {
        return false;
    }
    const rounded = Math.round(value * 100) / 100;  // 2 decimals
    if (
        rounded > 99999999.99  // NUMERIC(10,2) range
    ) {
        return false;
    }
    return true;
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