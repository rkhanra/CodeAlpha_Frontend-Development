const display = document.getElementById("display");
let currentInput = "";

const operators = "+-*/";

function updateDisplay() {
    display.textContent = currentInput || "0";
}

function calculate() {
    try {
        currentInput = Function('"use strict"; return (' + currentInput + ')')().toString();
    } catch {
        currentInput = "Error";
    }
}

document.querySelectorAll("button").forEach(button => {
    button.addEventListener("click", () => {
        let value = button.textContent;

        if (currentInput === "Error") currentInput = "";

        if (value === "C") {
            currentInput = "";
        } 
        else if (value === "⌫") {
            currentInput = currentInput.slice(0, -1);
        } 
        else if (value === "=") {
            calculate();
        } 
        else {
            // Prevent invalid operator usage
            if (operators.includes(value) && operators.includes(currentInput.slice(-1))) return;

            // Prevent multiple decimals
            if (value === ".") {
                let parts = currentInput.split(/[\+\-\*\/]/);
                if (parts[parts.length - 1].includes(".")) return;
            }

            currentInput += value;
        }

        updateDisplay();
    });
});

// Keyboard Support
document.addEventListener("keydown", (e) => {
    if ((e.key >= "0" && e.key <= "9") || operators.includes(e.key) || e.key === ".") {
        currentInput += e.key;
    } 
    else if (e.key === "Enter") {
        e.preventDefault();
        calculate();
    } 
    else if (e.key === "Backspace") {
        currentInput = currentInput.slice(0, -1);
    } 
    else if (e.key === "Escape") {
        currentInput = "";
    }

    updateDisplay();
});