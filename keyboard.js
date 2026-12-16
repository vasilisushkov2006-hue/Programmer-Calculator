
"use strict";

document.addEventListener("keydown", (event) => {

    // Не перехватываем клавиши, если пользователь работает с полем ввода
    if (
        event.target.tagName === "INPUT" ||
        event.target.tagName === "TEXTAREA" ||
        event.target.tagName === "SELECT"
    ) {
        return;
    }

    const key = event.key;

    // Допустимые цифры для каждой системы
    const allowedDigits = {
        BIN: ["0", "1"],
        OCT: ["0", "1", "2", "3", "4", "5", "6", "7"],
        DEC: ["0", "1", "2", "3", "4", "5", "6", "7", "8", "9"],
        HEX: [
            "0", "1", "2", "3", "4",
            "5", "6", "7", "8", "9",
            "A", "B", "C", "D", "E", "F"
        ]
    };

    // Цифры и HEX-буквы
    const normalizedKey = key.toUpperCase();

    if (allowedDigits[state.fromMode]?.includes(normalizedKey)) {
        appendValue(normalizedKey);
        return;
    }

// Арифметические операторы и разделитель дроби
const operators = ["+", "-", "*", "/", ".", "%", "(", ")"];

    if (operators.includes(key)) {
        appendValue(key);
        return;
    }

    // ENTER — вычислить
    if (key === "Enter") {
        event.preventDefault();
        calculate();
        return;
    }

    // BACKSPACE — удалить символ
    if (key === "Backspace") {
        event.preventDefault();
        deleteLast();
        return;
    }

    // ESCAPE — очистить
    if (key === "Escape") {
        clearDisplay();
        return;
    }
});
