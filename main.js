class Calculator {
    constructor(previousOperandTextElement, currentOperandTextElement) {
        this.previousOperandTextElement = previousOperandTextElement;
        this.currentOperandTextElement = currentOperandTextElement;
        this.clear();
    }

    clear() {
        this.currentOperand = '0';
        this.previousOperand = '';
        this.operation = undefined;
        this.readyToReset = false;
    }

    delete() {
        if (this.currentOperand === '0' || this.currentOperand === 'Error') {
            this.clear();
            return;
        }
        this.currentOperand = this.currentOperand.toString().slice(0, -1);
        if (this.currentOperand === '') this.currentOperand = '0';
    }

    appendNumber(number) {
        if (this.readyToReset) {
            this.currentOperand = '';
            this.readyToReset = false;
        }
        if (number === '.' && this.currentOperand.includes('.')) return;
        if (this.currentOperand === '0' && number !== '.') {
            this.currentOperand = number.toString();
        } else {
            this.currentOperand = this.currentOperand.toString() + number.toString();
        }
    }

    chooseOperation(operation) {
        if (this.currentOperand === '') return;
        if (this.previousOperand !== '') {
            this.compute();
        }
        this.operation = operation;
        this.previousOperand = this.currentOperand;
        this.currentOperand = '';
    }

    scientificAction(type) {
        const current = parseFloat(this.currentOperand);
        if (isNaN(current) && !['pi', 'e'].includes(type)) return;

        let result;
        switch (type) {
            case 'sin': result = Math.sin(current * Math.PI / 180); break;
            case 'cos': result = Math.cos(current * Math.PI / 180); break;
            case 'tan': result = Math.tan(current * Math.PI / 180); break;
            case 'log': result = Math.log10(current); break;
            case 'ln': result = Math.log(current); break;
            case 'sqrt': result = Math.sqrt(current); break;
            case 'pow2': result = Math.pow(current, 2); break;
            case 'powy':
                this.operation = '^';
                this.previousOperand = this.currentOperand;
                this.currentOperand = '';
                return;
            case 'pi': result = Math.PI; break;
            case 'e': result = Math.E; break;
            case 'inv': result = 1 / current; break;
            case 'abs': result = Math.abs(current); break;
            case 'exp': result = Math.exp(current); break;
            case 'fact':
                result = (function f(n) { return n <= 1 ? 1 : n * f(n - 1) })(current);
                break;
            default: return;
        }

        this.currentOperand = result.toString();
        this.readyToReset = true;
        this.updateDisplay();
    }

    compute() {
        let computation;
        const prev = parseFloat(this.previousOperand);
        const current = parseFloat(this.currentOperand);
        if (isNaN(prev) || isNaN(current)) return;

        switch (this.operation) {
            case '+': computation = prev + current; break;
            case '−': computation = prev - current; break;
            case '×': computation = prev * current; break;
            case '÷':
                if (current === 0) {
                    this.currentOperand = 'Error';
                    return;
                }
                computation = prev / current;
                break;
            case '%': computation = prev % current; break;
            case '^': computation = Math.pow(prev, current); break;
            default: return;
        }
        this.currentOperand = Math.round(computation * 100000000) / 100000000;
        this.operation = undefined;
        this.previousOperand = '';
    }

    getDisplayNumber(number) {
        if (number === 'Error') return 'Error';
        const stringNumber = number.toString();
        if (stringNumber.includes('e')) return stringNumber;
        const integerDigits = parseFloat(stringNumber.split('.')[0]);
        const decimalDigits = stringNumber.split('.')[1];
        let integerDisplay = isNaN(integerDigits) ? '' : integerDigits.toLocaleString('en', { maximumFractionDigits: 0 });
        return decimalDigits != null ? `${integerDisplay}.${decimalDigits}` : integerDisplay;
    }

    updateDisplay() {
        this.currentOperandTextElement.innerText = this.getDisplayNumber(this.currentOperand);
        this.previousOperandTextElement.innerText = this.operation ? `${this.getDisplayNumber(this.previousOperand)} ${this.operation}` : '';
    }
}

/* --- Interaction Logic --- */
const calcBody = document.getElementById('calc-body');
const calcCover = document.getElementById('calc-cover');
const themeToggleBtn = document.getElementById('theme-toggle');
const modeToggleBtn = document.getElementById('mode-toggle');
const coverToggleBtn = document.getElementById('cover-toggle');
const powerBtn = document.getElementById('power-btn');

const numberButtons = document.querySelectorAll('[data-number]');
const operationButtons = document.querySelectorAll('[data-operation]');
const sciButtons = document.querySelectorAll('[data-sci]');
const equalsButton = document.querySelector('[data-equals]');
const deleteButton = document.querySelector('[data-delete]');
const allClearButton = document.querySelector('[data-all-clear]');
const previousOperandTextElement = document.querySelector('[data-previous-operand]');
const currentOperandTextElement = document.querySelector('[data-current-operand]');

const calculator = new Calculator(previousOperandTextElement, currentOperandTextElement);

// Cover Logic
const openCover = () => {
    calcCover.classList.add('open');
    coverToggleBtn.style.display = 'block';
};

const closeCover = () => {
    calcCover.classList.remove('open');
    coverToggleBtn.style.display = 'none';
};

calcCover.addEventListener('click', openCover);
coverToggleBtn.addEventListener('click', closeCover);

// Core Listeners
numberButtons.forEach(button => button.addEventListener('click', () => {
    calculator.appendNumber(button.innerText);
    calculator.updateDisplay();
}));

operationButtons.forEach(button => button.addEventListener('click', () => {
    calculator.chooseOperation(button.innerText);
    calculator.updateDisplay();
}));

sciButtons.forEach(button => button.addEventListener('click', () => {
    calculator.scientificAction(button.dataset.sci);
    calculator.updateDisplay();
}));

equalsButton.addEventListener('click', () => {
    calculator.compute();
    calculator.readyToReset = true;
    calculator.updateDisplay();
});

allClearButton.addEventListener('click', () => {
    calculator.clear();
    calculator.updateDisplay();
});

deleteButton.addEventListener('click', () => {
    calculator.delete();
    calculator.updateDisplay();
});

// UI Control Listeners
themeToggleBtn.addEventListener('click', () => {
    document.body.classList.toggle('light-mode');
    themeToggleBtn.innerText = document.body.classList.contains('light-mode') ? '🌙 Dark' : '☀️ Light';
});

modeToggleBtn.addEventListener('click', () => {
    calcBody.classList.toggle('basic-mode');
    const isBasic = calcBody.classList.contains('basic-mode');
    modeToggleBtn.innerText = isBasic ? '🔄 Basic' : '🔄 Scientific';

    const equalsBtn = document.getElementById('equals-btn');
    if (isBasic) {
        equalsBtn.style.gridRow = "auto";
        equalsBtn.style.height = "var(--btn-size)";
        equalsBtn.style.borderRadius = "50%";
    } else {
        equalsBtn.style.gridRow = "span 2";
        equalsBtn.style.height = "auto";
        equalsBtn.style.borderRadius = "30px";
    }
});

let isPowerOn = true;
powerBtn.addEventListener('click', () => {
    isPowerOn = !isPowerOn;
    if (isPowerOn) {
        calcBody.classList.remove('off');
        powerBtn.innerText = "OFF";
        powerBtn.classList.add('btn-shut');
        calculator.clear();
        calculator.updateDisplay();
    } else {
        calcBody.classList.add('off');
        powerBtn.innerText = "ON";
        powerBtn.classList.remove('btn-shut');
        calculator.clear();
    }
});

// Initialize cover button visibility
coverToggleBtn.style.display = 'block';
