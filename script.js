const displayEl = document.querySelector(".display");
const buttonsEl = document.querySelector(".buttons");
const safeModeBtn = document.querySelector(".safe-mode");
const safeModeState = safeModeBtn.querySelector(".mode-state");
const scaryOverlay = document.querySelector(".scary-overlay");
const scareAudio = new Audio("assets/scary-sound.mp3");
scareAudio.preload = "auto";
scareAudio.volume = 1.0;

let current = "0";
let previous = null;
let operator = null;
let shouldResetCurrent = false;
let isSafeMode = false;

function updateDisplay() {
    displayEl.textContent = current;
}

function clearAll() {
    current = "0";
    previous = null;
    operator = null;
    shouldResetCurrent = false;
    updateDisplay();
}

function compute () {
    if(operator === null || previous === null) return;

    const a = Number(previous);
    const b = Number(current);

    if (Number.isNaN(a) || Number.isNaN(b)) return;

    let result;

    switch (operator) {
        case "+":
            result = a + b;
            break;
        case "-":
            result = a - b;
            break;
        case "*":
            result = a * b;
            break;
        case "/":
            result = (b === 0) ? "Error" : a / b;
            break;
        default:
            return; 
    }

    current = String(result);
    previous = null;
    operator = null;
    shouldResetCurrent = true;
    updateDisplay();
}

buttonsEl.addEventListener("click", (e) => {
    const btn = e.target.closest("button");
    if (!btn) return;

    const value = btn.dataset.value;

    const action = btn.dataset.action;
    if(action === "clear") {
        clearAll();
        return;
    }

    if (action === "toggle-sign") {
        if (current === "Error") return;

        if (current !== "0") {
            if (current.startsWith("-")) current = current.slice(1);
            else current = "-" + current;
            updateDisplay()
        }
        return;
    }

    const op = btn.dataset.op;
    if (op) {
        if (previous !== null && operator !== null && !shouldResetCurrent) {
            compute();
            previous = current;    
        }
        else {
            previous = current;
        }
        operator = op;
        shouldResetCurrent = true;
        return;
    }

    if (btn.classList.contains("equal")) {
        compute();

        if (!isSafeMode) {
            triggerScary();
        }
        return;
    }

    if (value) {

        if (current === "Error") {
            current = "0";
            shouldResetCurrent = false;
        }

        if (value === ".") {
            if (!current.includes(".")) {
                if (current === "0") current = "0.";
                else current += ".";
                updateDisplay();
            }
            return;
        }

        if (value >= "0" && value <= "9") {
            if (shouldResetCurrent) {
                current = value;
                shouldResetCurrent = false;
            }
            else if (current === "0") {
                current = value;
            } 
            else {
                current += value;
            }

            updateDisplay();
            return;
        }
    }
    
    
    
});

updateDisplay();

window.addEventListener("keydown", (e) => {
    const key = e.key;

    if(key >= "0" && key <= "9") {
        if (current === "Error") current = "0";

        if (shouldResetCurrent) {
            current = key;
            shouldResetCurrent = false;
        }
        else if (current === "0") {
            current = key;
        }
        else {
            current += key;
        }

        updateDisplay();
        return;
    }

    if (key === "." || key === ",") {
        if (current === "Error") current = "0";

        if (!current.includes(".")) {
            if (shouldResetCurrent) {
                current = "0.";
                shouldResetCurrent = false;
            }
            else if (current === "0") {
                current = "0.";
            }
            else {
                current += ".";
            }
            updateDisplay();
        }
        return;
    }

    if (key === "+" || key === "-" || key === "*" || key === "/") {
        e.preventDefault();
        if (current === "Error") return;

        if (previous !== null && operator !== null && !shouldResetCurrent) {
            compute();
            previous = current;
        }
        else {
            previous = current;
        }

        operator = key;
        shouldResetCurrent = true;
        return;
    }

    if (key === "Enter" || key === "=") {
        e.preventDefault();
        compute();

        if (!isSafeMode) {
            triggerScary();
        }
        return;
    }

    if (key === "Escape") {
        clearAll();
        return;
    }
});

safeModeBtn.addEventListener("click", () => {
    isSafeMode = !isSafeMode;
    
    if (isSafeMode) {
        safeModeBtn.classList.add("active");
        safeModeState.textContent = "ON";
    }
    else {
        safeModeBtn.classList.remove("active");
        safeModeState.textContent = "OFF";
    }
});

function triggerScary() {
    if(!scaryOverlay) return;

    scaryOverlay.classList.add("show");

    scareAudio.currentTime = 0;
    scareAudio.play().catch(() => {});

    setTimeout(() => {
        scaryOverlay.classList.remove("show");
    }, 3000);

}