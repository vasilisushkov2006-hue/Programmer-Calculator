
"use strict";

// ========================================
// DOM ELEMENTS
// ========================================

const display = document.getElementById("display");
const liveResult = document.getElementById("liveResult");
const historyContainer = document.getElementById("history");
const hexButtons = document.getElementById("hexButtons");
const bitsContainer = document.getElementById("bits");

// ========================================
// DISPLAY
// ========================================

function setDisplay(value) {
    display.textContent = String(value);
    updateLiveResult();
    updateBits();
}

function getDisplay() {
    return display.textContent.trim();
}

// ========================================
// ACTIVE MODES
// ========================================

function updateActiveModes() {
    document.querySelectorAll(".from-btn").forEach(button => {
        button.classList.toggle(
            "active-mode",
            button.dataset.from === state.fromMode
        );
    });

    document.querySelectorAll(".to-btn").forEach(button => {
        button.classList.toggle(
            "active-mode",
            button.dataset.to === state.toMode
        );
    });
}

// ========================================
// HEX BUTTONS
// ========================================

function updateHexButtons() {
    if (!hexButtons) return;

    const showHex =
        state.fromMode === "HEX" ||
        state.toMode === "HEX";

    hexButtons.style.display = showHex ? "grid" : "none";
}

// ========================================
// INPUT BUTTONS
// ========================================

function updateButtons() {
    const allowedDigits = {
        BIN: /^[01]$/,
        OCT: /^[0-7]$/,
        DEC: /^[0-9]$/,
        HEX: /^[0-9A-F]$/i
    };

    const pattern = allowedDigits[state.fromMode];

    document.querySelectorAll("[data-key]").forEach(button => {
        const key = button.dataset.key;
        const isAllowed = pattern ? pattern.test(key) : false;

        button.classList.toggle("disabled", !isAllowed);
        button.disabled = !isAllowed;
    });
}

// ========================================
// BITS DISPLAY
// ========================================

function updateBits() {
    if (!bitsContainer) return;

    bitsContainer.innerHTML = "";

    const value = getDisplay();
    const base = BASES[state.fromMode];

    let number;

    try {
        if (!value || !base || value === "Error") {
            number = 0n;
        } else {
            number = BigInt(parseInt(value, base));
        }
    } catch {
        number = 0n;
    }

    const binary = (number < 0n ? -number : number)
        .toString(2)
        .slice(-8)
        .padStart(8, "0");

    for (const bit of binary) {
        const element = document.createElement("div");

        element.className = "bit";
        element.textContent = bit;

        if (bit === "1") {
            element.classList.add("active");
        }

        bitsContainer.appendChild(element);
    }
}
