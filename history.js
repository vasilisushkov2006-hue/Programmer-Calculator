"use strict";

// ========================================
// HISTORY MANAGER
// ========================================

let historyEntries = [];

const HISTORY_KEY = "history";
const HISTORY_LIMIT = 100;

// ========================================
// NORMALIZE / MIGRATE HISTORY
// ========================================

function createHistoryEntry(data) {
    return {
        expression: String(data.expression ?? ""),
        result: data.result == null ? null : String(data.result),
        mode: Object.hasOwn(BASES, data.mode) ? data.mode : null,
        timestamp: Number.isFinite(data.timestamp)
            ? data.timestamp
            : Date.now()
    };
}

function migrateHistoryEntry(item) {
    if (typeof item === "object" && item !== null) {
        return createHistoryEntry(item);
    }

    if (typeof item !== "string" || !item.trim()) {
        return null;
    }

    const text = item.trim();

    // Conversion entries contain both source and target modes.
    const conversion = text.match(
        /^(.*?)\s+\((BIN|OCT|DEC|HEX)\)\s*→\s*(.*?)\s+\((BIN|OCT|DEC|HEX)\)$/i
    );

    if (conversion) {
        return createHistoryEntry({
            expression: text,
            result: conversion[3].trim(),
            mode: conversion[4].toUpperCase()
        });
    }

    // Older calculation entries store the result after the last "=".
    const separator = text.lastIndexOf("=");
    if (separator !== -1) {
        return createHistoryEntry({
            expression: text,
            result: text.slice(separator + 1).trim()
        });
    }

    // Keep an unrecognized legacy entry visible, but do not make it clickable.
    return createHistoryEntry({
        expression: text,
        result: null
    });
}

function migrateLegacyHistoryMarkup(saved) {
    // DOMParser parses detached markup; it is never inserted into the live page.
    const parsedDocument = new DOMParser().parseFromString(saved, "text/html");

    return Array.from(
        parsedDocument.querySelectorAll(".history-item")
    )
        .map(item => item.textContent.trim())
        .filter(Boolean)
        .map(migrateHistoryEntry)
        .filter(Boolean);
}

// ========================================
// ADD HISTORY ENTRY
// ========================================

function addToHistory(expression, result, mode = state.fromMode) {
    const entry = createHistoryEntry({
        expression,
        result,
        mode
    });

    historyEntries.unshift(entry);
    historyEntries = historyEntries.slice(0, HISTORY_LIMIT);

    renderHistory();
    saveHistory();
}

// ========================================
// RENDER HISTORY
// ========================================

function renderHistory() {
    if (!historyContainer) return;

    historyContainer.replaceChildren();

    historyEntries.forEach((entry, index) => {
        const item = document.createElement("div");
        item.className = "history-item";

        const value = document.createElement("button");
        value.type = "button";
        value.className = "history-value";
        value.textContent = entry.expression;
        value.disabled = entry.result === null;
        value.title = entry.result === null
            ? "This old entry cannot be restored"
            : "Restore result";

        value.addEventListener("click", () => {
            if (entry.result === null) return;

            if (entry.mode && Object.hasOwn(BASES, entry.mode)) {
                state.fromMode = entry.mode;
                updateActiveModes();
                updateHexButtons();
                updateButtons();
            }

            setDisplay(entry.result);
            updateBits();
        });

        const removeButton = document.createElement("button");
        removeButton.type = "button";
        removeButton.className = "history-delete";
        removeButton.textContent = "×";
        removeButton.title = "Delete entry";
        removeButton.setAttribute("aria-label", "Delete entry");

        removeButton.addEventListener("click", () => {
            removeHistoryItem(index);
        });

        item.append(value, removeButton);
        historyContainer.appendChild(item);
    });
}

// ========================================
// DELETE ONE ENTRY
// ========================================

function removeHistoryItem(index) {
    if (!Number.isInteger(index) || index < 0 || index >= historyEntries.length) {
        return;
    }

    historyEntries.splice(index, 1);
    renderHistory();
    saveHistory();
}

// ========================================
// SAVE HISTORY
// ========================================

function saveHistory() {
    try {
        localStorage.setItem(
            HISTORY_KEY,
            JSON.stringify(historyEntries.slice(0, HISTORY_LIMIT))
        );
    } catch (error) {
        console.error("Could not save history:", error);
    }
}

// ========================================
// LOAD HISTORY
// ========================================

function loadHistory() {
    if (!historyContainer) return;

    try {
        const saved = localStorage.getItem(HISTORY_KEY);

        if (!saved) {
            historyEntries = [];
            renderHistory();
            return;
        }

        let parsed;

        try {
            parsed = JSON.parse(saved);
            historyEntries = Array.isArray(parsed)
                ? parsed.map(migrateHistoryEntry).filter(Boolean)
                : [];
        } catch {
            // Compatibility with the previous HTML-string storage format.
            historyEntries = migrateLegacyHistoryMarkup(saved);
        }

        historyEntries = historyEntries.slice(0, HISTORY_LIMIT);
        renderHistory();

        // Persist the normalized structured format.
        saveHistory();
    } catch (error) {
        console.error("Could not load history:", error);
        historyEntries = [];
        renderHistory();
    }
}

// ========================================
// CLEAR ALL HISTORY
// ========================================

function clearHistory() {
    if (!historyEntries.length) return;

    const confirmed = confirm(
        "Are you sure you want to delete all history?"
    );

    if (!confirmed) return;

    historyEntries = [];
    renderHistory();

    try {
        localStorage.removeItem(HISTORY_KEY);
    } catch (error) {
        console.error("Could not clear history:", error);
    }
}
