
"use strict";

// =====================================
// MATH CORE — Programmer Calculator
// =====================================

const MathCore = (() => {

    const PRECISION = 12;

    const BASES = {
        BIN: 2,
        OCT: 8,
        DEC: 10,
        HEX: 16
    };

    const DIGITS = "0123456789ABCDEF";

    // =================================
    // GREATEST COMMON DIVISOR
    // =================================

    function gcd(a, b) {
        a = a < 0n ? -a : a;
        b = b < 0n ? -b : b;

        while (b !== 0n) {
            const remainder = a % b;
            a = b;
            b = remainder;
        }

        return a;
    }

    // =================================
    // CREATE EXACT RATIONAL NUMBER
    // =================================

    function rational(numerator, denominator = 1n) {

        if (denominator === 0n) {
            throw new Error("Division by zero");
        }

        if (denominator < 0n) {
            numerator = -numerator;
            denominator = -denominator;
        }

        const divisor = gcd(numerator, denominator);

        return {
            n: numerator / divisor,
            d: denominator / divisor
        };
    }

    // =================================
    // PARSE NUMBER IN ANY BASE
    // =================================

    function parse(value, base) {

        const input = String(value).trim().toUpperCase();

        if (!Object.values(BASES).includes(base)) {
            throw new Error("Unsupported number system");
        }

        if (!input) {
            throw new Error("Empty number");
        }

        let text = input;
        let sign = 1n;

        if (text.startsWith("-")) {
            sign = -1n;
            text = text.slice(1);
        } else if (text.startsWith("+")) {
            text = text.slice(1);
        }

        if (!text || (text.match(/\./g) || []).length > 1) {
            throw new Error("Invalid number");
        }

        const parts = text.split(".");
        const integerPart = parts[0] || "0";
        const fractionalPart = parts[1] || "";

        const allDigits = integerPart + fractionalPart;

        if (!allDigits) {
            throw new Error("Invalid number");
        }

        let numerator = 0n;

        for (const character of allDigits) {

            const digit = DIGITS.indexOf(character);

            if (digit < 0 || digit >= base) {
                throw new Error("Invalid digit");
            }

            numerator =
                numerator * BigInt(base) + BigInt(digit);
        }

        const denominator =
            BigInt(base) ** BigInt(fractionalPart.length);

        return rational(numerator * sign, denominator);
    }

    // =================================
    // ARITHMETIC
    // =================================

    function add(a, b) {
        return rational(
            a.n * b.d + b.n * a.d,
            a.d * b.d
        );
    }

    function subtract(a, b) {
        return rational(
            a.n * b.d - b.n * a.d,
            a.d * b.d
        );
    }

    function multiply(a, b) {
        return rational(
            a.n * b.n,
            a.d * b.d
        );
    }

    function divide(a, b) {

        if (b.n === 0n) {
            throw new Error("Division by zero");
        }

        return rational(
            a.n * b.d,
            a.d * b.n
        );
    }

    // =================================
    // PERCENT
    // =================================

    function percent(value) {
        return rational(value.n, value.d * 100n);
    }

    // =================================
    // INTEGER SQUARE ROOT
    // =================================

    function integerSqrt(value) {

        if (value < 0n) {
            throw new Error("Negative number");
        }

        if (value < 2n) {
            return value;
        }

        let x = value;
        let y = (x + 1n) / 2n;

        while (y < x) {
            x = y;
            y = (x + value / x) / 2n;
        }

        return x;
    }

    function sqrt(value) {

        if (value.n < 0n || value.d !== 1n) {
            throw new Error("Only integer square roots supported");
        }

        const result = integerSqrt(value.n);

        if (result * result !== value.n) {
            throw new Error("Not a perfect square");
        }

        return rational(result);
    }

    // =================================
    // FORMAT NUMBER IN ANY BASE
    // =================================

    function format(value, base, precision = PRECISION) {

        if (!Object.values(BASES).includes(base)) {
            throw new Error("Unsupported number system");
        }

        const negative = value.n < 0n;
        const numerator = negative ? -value.n : value.n;

        const integerPart = numerator / value.d;
        const remainder = numerator % value.d;

        let integerText = integerPart.toString(base).toUpperCase();

        if (remainder === 0n) {
            return (negative ? "-" : "") + integerText;
        }

        let fractionText = "";
        let currentRemainder = remainder;

        for (let i = 0; i < precision; i++) {

            currentRemainder *= BigInt(base);

            const digit = currentRemainder / value.d;

            currentRemainder %= value.d;

            fractionText += DIGITS[Number(digit)];
        }

        // Round the last displayed digit
        if (currentRemainder * 2n >= value.d) {

            let digits = [...fractionText];
            let index = digits.length - 1;
            let carry = true;

            while (index >= 0 && carry) {

                const digit = DIGITS.indexOf(digits[index]);

                if (digit + 1 >= base) {
                    digits[index] = "0";
                    index--;
                } else {
                    digits[index] = DIGITS[digit + 1];
                    carry = false;
                }
            }

            if (carry) {
                const roundedInteger = integerPart + 1n;
                integerText =
                    roundedInteger.toString(base).toUpperCase();
            }

            fractionText = digits.join("");
        }

        fractionText = fractionText.replace(/0+$/, "");

        const result = fractionText
            ? integerText + "." + fractionText
            : integerText;

        return (negative ? "-" : "") + result;
    }

    // =================================
    // PUBLIC API
    // =================================

    return Object.freeze({
        BASES,
        PRECISION,
        rational,
        parse,
        add,
        subtract,
        multiply,
        divide,
        percent,
        sqrt,
        format
    });

})();
