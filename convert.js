
"use strict";

// ========================================
// NUMBER SYSTEM MODES
// ========================================

function setFromMode(mode) {
    if (!Object.hasOwn(BASES, mode)) return;

    state.fromMode = mode;

    updateActiveModes();
    updateHexButtons();
    updateButtons();
    updateBits();
}

function setToMode(mode) {
    if (!Object.hasOwn(BASES, mode)) return;

    state.toMode = mode;

    updateActiveModes();
}

// ========================================
// NUMBER VALIDATION
// ========================================

function parseNumber(value, base) {
    return MathCore.parse(value, base);
}

// ========================================
// NUMBER CONVERSION
// ========================================

function convert() {
    try {
        const value = getDisplay();

        const fromBase = BASES[state.fromMode];
        const toBase = BASES[state.toMode];

        if (!fromBase || !toBase) {
            throw new Error("Invalid number system");
        }

        // Parse the input as an exact rational number.
        const number = parseNumber(value, fromBase);

        // Format the same number in the target base.
        const result = MathCore.format(number, toBase);

        addToHistory(
            `${value} (${state.fromMode}) → ${result} (${state.toMode})`,
            result,
            state.toMode
        );

        setDisplay(result);

        // The displayed value now belongs to the target system.
        state.fromMode = state.toMode;

        updateActiveModes();
        updateHexButtons();
        updateButtons();
        updateBits();

    } catch (error) {
        console.error("Conversion error:", error);
        setDisplay("Invalid " + state.fromMode);
    }
}
