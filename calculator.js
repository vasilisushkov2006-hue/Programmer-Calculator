
"use strict";

// =====================================
// PROGRAMMER CALCULATOR
// Uses MathCore for exact arithmetic
// =====================================

// =====================================
// DISPLAY INPUT
// =====================================

function appendValue(value) {

    const current = getDisplay();

    const errors = [
        "Error",
        "Ошибка",
        "Cannot divide by zero"
    ];

    if (errors.includes(current)) {
        setDisplay(String(value));
        return;
    }

    if (current === "0" && value !== ".") {
        setDisplay(String(value));
        return;
    }

    if (current === "0" && value === ".") {
        setDisplay("0.");
        return;
    }

    setDisplay(current + String(value));
}

function clearDisplay() {
    setDisplay("0");
}

function deleteLast() {

    const current = getDisplay();

    setDisplay(current.slice(0, -1) || "0");
}

// =====================================
// EXPRESSION PARSER
// =====================================

function evaluateExpression(expression) {

    if (
        typeof expression !== "string" ||
        expression.trim() === ""
    ) {
        throw new Error("Empty expression");
    }

    const input = expression
        .replace(/\s+/g, "")
        .toUpperCase();

    const base = BASES[state.fromMode];

    if (!base) {
        throw new Error("Invalid number system");
    }

    let position = 0;

    // =================================
    // NUMBER
    // =================================

    function parseNumber() {

        const start = position;
        let hasDigit = false;
        let hasPoint = false;

        const alphabet = "0123456789ABCDEF";

        while (position < input.length) {

            const character = input[position];

            if (character === ".") {

                if (hasPoint) break;

                hasPoint = true;
                position++;

                continue;
            }

            const digit = alphabet.indexOf(character);

            if (digit < 0 || digit >= base) {
                break;
            }

            hasDigit = true;
            position++;
        }

        if (!hasDigit) {
            throw new Error("Invalid number");
        }

        const number = input.slice(start, position);

        return MathCore.parse(number, base);
    }

    // =================================
    // PRIMARY
    // =================================

    function parsePrimary() {

        let value;

        if (input[position] === "(") {

            position++;

            value = parseExpression();

            if (input[position] !== ")") {
                throw new Error("Missing parenthesis");
            }

            position++;

        } else {

            value = parseNumber();
        }

        // Percentage
        while (input[position] === "%") {

            value = MathCore.percent(value);

            position++;
        }

        return value;
    }

    // =================================
    // UNARY
    // =================================

    function parseUnary() {

        if (input[position] === "+") {

            position++;

            return parseUnary();
        }

        if (input[position] === "-") {

            position++;

            const value = parseUnary();

            return MathCore.subtract(
                MathCore.rational(0n),
                value
            );
        }

        return parsePrimary();
    }

    // =================================
    // MULTIPLICATION / DIVISION
    // =================================

    function parseTerm() {

        let value = parseUnary();

        while (
            input[position] === "*" ||
            input[position] === "/"
        ) {

            const operator = input[position++];

            const right = parseUnary();

            value = operator === "*"
                ? MathCore.multiply(value, right)
                : MathCore.divide(value, right);
        }

        return value;
    }

    // =================================
    // ADDITION / SUBTRACTION
    // =================================

    function parseExpression() {

        let value = parseTerm();

        while (
            input[position] === "+" ||
            input[position] === "-"
        ) {

            const operator = input[position++];

            const right = parseTerm();

            value = operator === "+"
                ? MathCore.add(value, right)
                : MathCore.subtract(value, right);
        }

        return value;
    }

    // =================================
    // FINAL RESULT
    // =================================

    const result = parseExpression();

    if (position !== input.length) {
        throw new Error("Invalid expression");
    }

    return result;
}

// =====================================
// FORMAT RESULT
// =====================================

function formatResult(value) {

    const base = BASES[state.fromMode];

    return MathCore.format(
        value,
        base,
        MathCore.PRECISION
    );
}

// =====================================
// MAIN CALCULATION
// =====================================

function calculate() {

    const expression = getDisplay();

    try {

        const result = evaluateExpression(expression);

        const formatted = formatResult(result);

        addToHistory(
            `${expression} = ${formatted}`,
            formatted,
            state.fromMode
        );

        setDisplay(formatted);

    } catch (error) {

        console.error("Calculation error:", error);

        setDisplay(
            error.message === "Division by zero"
                ? "Cannot divide by zero"
                : "Error"
        );
    }
}

// =====================================
// SQUARE
// =====================================

function square() {

    const expression = getDisplay();

    try {

        const value = evaluateExpression(expression);

        const result = MathCore.multiply(value, value);

        const formatted = formatResult(result);

        addToHistory(
            `${expression}² = ${formatted}`,
            formatted,
            state.fromMode
        );

        setDisplay(formatted);

    } catch (error) {

        console.error("Square error:", error);

        setDisplay("Error");
    }
}

// =====================================
// SQUARE ROOT
// =====================================

function squareRoot() {

    const expression = getDisplay();

    try {

        const value = evaluateExpression(expression);

        const result = MathCore.sqrt(value);

        const formatted = formatResult(result);

        addToHistory(
            `√(${expression}) = ${formatted}`,
            formatted,
            state.fromMode
        );

        setDisplay(formatted);

    } catch (error) {

        console.error("Square root error:", error);

        setDisplay("Error");
    }
}

// =====================================
// LIVE RESULT
// =====================================

function updateLiveResult() {

    if (!liveResult) return;

    try {

        const result = evaluateExpression(getDisplay());

        liveResult.textContent = formatResult(result);

    } catch {

        liveResult.textContent = "";
    }
}
