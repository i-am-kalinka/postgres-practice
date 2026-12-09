export function isValid(input) {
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

console.log(isValid("5"));  //true
console.log(isValid("0"));  //false
console.log(isValid("-3"));  //false
console.log(isValid("abc"));  //false
console.log(isValid("2.5"));  //false
console.log(isValid(""));  //false
console.log(isValid("Infinity"));  //false
console.log(isValid("2147483648"));  //false
