
const result = document.getElementById("result");
const history = document.getElementById("history");
const buttons = document.querySelectorAll(".buttons button");

const calculationHistoryBox =
    document.getElementById("calculationHistory");

let expression = "";
let degreeMode = true;

// Calculation History
let calculationHistory = [];

// DEG / RAD Mode
const angleModeButton = document.getElementById("angleMode");

angleModeButton.addEventListener("click", () => {

    degreeMode = !degreeMode;

    angleModeButton.textContent = degreeMode ? "DEG" : "RAD";

    history.textContent = degreeMode
        ? "Degree Mode"
        : "Radian Mode";

});

// Calculate Function
function calculate() {

    let exp = expression;

    exp = exp.replace(/xʸ/g, "**");

    exp = exp.replace(/×/g, "*")
             .replace(/÷/g, "/")
             .replace(/−/g, "-")
             .replace(/π/g, "Math.PI")
             .replace(/√\(/g, "Math.sqrt(")
             .replace(/sin\(/g, "Math.sin(")
             .replace(/cos\(/g, "Math.cos(")
             .replace(/tan\(/g, "Math.tan(")
             .replace(/log\(/g, "Math.log10(");

    if (degreeMode) {

        exp = exp.replace(
            /Math\.(sin|cos|tan)\(([^()]*)\)/g,
            (match, fn, angle) =>
                `Math.${fn}((${angle}) * Math.PI / 180)`
        );

    }

    return Function('"use strict"; return (' + exp + ')')();

}

// Save Calculation History
function saveHistory(expressionText, answer) {

    calculationHistory.unshift(
        expressionText + " = " + answer
    );

    calculationHistory = calculationHistory.slice(0, 10);

    calculationHistoryBox.innerHTML = "";

    calculationHistory.forEach(item => {

        const historyItem = document.createElement("div");

        historyItem.className = "history-item";

        historyItem.textContent = item;

        calculationHistoryBox.appendChild(historyItem);

    });

}

// Calculator Buttons
buttons.forEach(button => {

    button.addEventListener("click", () => {

        const value = button.textContent;

        if (value === "AC") {

            expression = "";
            result.value = "0";
            history.textContent = "Cleared";

            return;
        }

        if (value === "DEL") {

            expression = expression.slice(0, -1);
            result.value = expression || "0";

            return;
        }

        if (value === "=") {

            try {

                if (!expression.trim()) {
                    return;
                }

                const originalExpression = expression;

                const answer = calculate();

                if (!Number.isFinite(answer)) {
                    throw new Error("Invalid calculation");
                }

                const finalAnswer = Number(answer.toFixed(10));

                saveHistory(originalExpression, finalAnswer);

                result.value = finalAnswer;

                history.textContent = "Calculation Complete";

                expression = String(finalAnswer);

            } catch {

                result.value = "Error";
                expression = "";
                history.textContent = "Invalid Calculation";

            }

            return;
        }

        if (
            value === "sin" ||
            value === "cos" ||
            value === "tan" ||
            value === "log" ||
            value === "√"
        ) {

            const functions = {
                "sin": "sin(",
                "cos": "cos(",
                "tan": "tan(",
                "log": "log(",
                "√": "√("
            };

            expression += functions[value];

        }

        else if (value === "xʸ") {

            expression += "xʸ";

        }

        else {

            expression += value;

        }

        result.value = expression;

    });

});

// Dark / Light Mode
const themeToggle = document.getElementById("themeToggle");

themeToggle.addEventListener("click", () => {

    document.body.classList.toggle("light-mode");

    const lightMode = document.body.classList.contains("light-mode");

    themeToggle.textContent = lightMode ? "🌙" : "☀️";

});

// Keyboard Support
document.addEventListener("keydown", function(event) {

    const key = event.key;

    let buttonValue = null;

    if (/^[0-9]$/.test(key)) {

        buttonValue = key;

    }

    const keyMap = {
        "+": "+",
        "-": "−",
        "*": "×",
        "/": "÷",
        ".": ".",
        "%": "%",
        "(": "(",
        ")": ")",
        "Enter": "=",
        "=": "=",
        "Backspace": "DEL",
        "Escape": "AC",
        "Delete": "AC"
    };

    if (keyMap[key]) {

        buttonValue = keyMap[key];

    }

    if (buttonValue !== null) {

        event.preventDefault();

        const targetButton = Array.from(buttons).find(
            button => button.textContent.trim() === buttonValue
        );

        if (targetButton) {

            targetButton.click();

        }

    }

});
