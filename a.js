function isValid(input) {
    const value = Number(input);
    if (
        value <= 0 ||
        !Number.isInteger(value) ||
        !Number.isFinite(value) ||
        value > 9999  // How do I know PostgreSQL's INTEGER range?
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
