// --- DOM Elements ---
const inputDiv = document.querySelector("#input");
const resultDiv = document.querySelector("#result");
const buttons = document.querySelectorAll(".btn");

// --- Configuration Constants ---
const MAX_LENGTH = 18;
const OPERATORS = ["+", "-", "*", "/", "%"];

// --- State Variables ---
let isEvaluated = false; // Tracks if the user just evaluated a result

// --- Core Helper Functions ---

/**
 * Safely appends or modifies tokens entered by the user
 */
const updateInput = (value) => {
  // If a calculation was just finished, clear or carry over
  if (isEvaluated) {
    if (OPERATORS.includes(value)) {
      inputDiv.textContent = resultDiv.textContent; // Carry over answer
    } else {
      inputDiv.textContent = ""; // fresh entry
    }
    resultDiv.textContent = "";
    isEvaluated = false;
  }

  let currentText = inputDiv.textContent;
  let lastChar = currentText.slice(-1);

  if (currentText.length >= MAX_LENGTH) return;

  // Prevent consecutive operators (replace the old operator with the new one)
  if (OPERATORS.includes(value) && OPERATORS.includes(lastChar)) {
    inputDiv.textContent = currentText.slice(0, -1) + value;
    return;
  }

  // Smart Decimal Handler: Only block if the CURRENT number has a decimal
  if (value === ".") {
    // Get the last modern chunk/number broken up by operators
    const segments = currentText.split(/[\+\-\*\/\(\)%]/);
    const lastSegment = segments[segments.length - 1];
    if (lastSegment.includes(".")) return; // block duplicate period in single number
    if (currentText === "" || ["(", "+", "-", "*", "/"].includes(lastChar)) {
      inputDiv.textContent += "0."; // Auto-append leading zero
      adjustFontSize();
      return;
    }
  }

  // Prevent leading zeros from stacking
  if (currentText === "0" && !OPERATORS.includes(value) && value !== ".") {
    inputDiv.textContent = value;
  } else {
    inputDiv.textContent += value;
  }

  adjustFontSize();
};

const clear = () => {
  inputDiv.textContent = "0";
  resultDiv.textContent = "";
  isEvaluated = false;
  adjustFontSize();
};

const del = () => {
  if (isEvaluated) {
    resultDiv.textContent = "";
    isEvaluated = false;
  }

  let currentText = inputDiv.textContent;
  if (currentText.length > 1) {
    inputDiv.textContent = currentText.slice(0, -1);
  } else {
    inputDiv.textContent = "0";
  }
  adjustFontSize();
};

/**
 * Scales font sizes smoothly downward to avoid text breaking out of the container
 */
const adjustFontSize = () => {
  let size = 32; // Reset base size
  inputDiv.style.fontSize = size + "px";

  // Note: Ensure parent layout wrapper has an explicit max-width or clientWidth assigned
  while (
    inputDiv.scrollWidth > inputDiv.parentElement.clientWidth &&
    size > 16
  ) {
    size -= 2;
    inputDiv.style.fontSize = size + "px";
  }
};

/**
 * Toggles positive/negative signs on the current active value chunk
 */
const toggleSign = () => {
  let currentText = inputDiv.textContent;
  if (currentText === "0" || isEvaluated) return;

  // Regex to identify the last typed number block
  const match = currentText.match(/(-?\d+\.?\d*)$/);
  if (match) {
    const lastNum = match[0];
    const restOfExpression = currentText.slice(0, -lastNum.length);

    if (lastNum.startsWith("-")) {
      inputDiv.textContent = restOfExpression + lastNum.slice(1);
    } else {
      inputDiv.textContent = restOfExpression + "-" + lastNum;
    }
  }
};

const handleParentheses = () => {
  if (isEvaluated) {
    inputDiv.textContent = "0";
    isEvaluated = false;
  }

  const text = inputDiv.textContent;
  const lastChar = text.slice(-1);
  const openCount = (text.match(/\(/g) || []).length;
  const closeCount = (text.match(/\)/g) || []).length;

  if (text === "0" || text === "") {
    inputDiv.textContent = "(";
  } else if (OPERATORS.includes(lastChar) || lastChar === "(") {
    inputDiv.textContent += "(";
  } else if (openCount > closeCount && lastChar !== ")") {
    inputDiv.textContent += ")";
  } else {
    inputDiv.textContent += "*("; // Explicit multiplication syntax inject
  }
  adjustFontSize();
};

// --- Mathematical Expression Parsing (Shunting-Yard Blueprint) ---

const calculate = (expression) => {
  if (!expression || expression === "0") return 0;

  // 1. Sanitize string formulas & formatting translations
  expression = expression.replace(/%/g, "/100");

  // Implicit structural multiplication e.g., 2(3+1) -> 2*(3+1)
  expression = expression.replace(/(\d+)\(/g, "$1*(");
  expression = expression.replace(/\)(\d+)/g, ")*$1");

  // 2. Safely tokenize handling floats and negative prefixes
  let tokens = expression.match(/(?:\d+\.?\d*|\+|\-|\*|\/|\(|\))/g);
  if (!tokens) return 0;

  // Refined token processor addressing unary structural negatives
  let cleanTokens = [];
  for (let i = 0; i < tokens.length; i++) {
    let token = tokens[i];
    if (
      token === "-" &&
      (i === 0 || tokens[i - 1] === "(" || OPERATORS.includes(tokens[i - 1]))
    ) {
      // Look ahead and convert negative numbers explicitly
      cleanTokens.push(Number(token + tokens[i + 1]));
      i++;
    } else {
      cleanTokens.push(isNaN(token) ? token : Number(token));
    }
  }

  let outputQueue = [];
  let operatorStack = [];
  const precedence = { "+": 1, "-": 1, "*": 2, "/": 2 };

  // Shunting-yard conversion to Reverse Polish Notation (RPN)
  for (let token of cleanTokens) {
    if (typeof token === "number") {
      outputQueue.push(token);
    } else if (OPERATORS.includes(token)) {
      while (
        operatorStack.length &&
        operatorStack[operatorStack.length - 1] !== "(" &&
        precedence[operatorStack[operatorStack.length - 1]] >= precedence[token]
      ) {
        outputQueue.push(operatorStack.pop());
      }
      operatorStack.push(token);
    } else if (token === "(") {
      operatorStack.push(token);
    } else if (token === ")") {
      while (
        operatorStack.length &&
        operatorStack[operatorStack.length - 1] !== "("
      ) {
        outputQueue.push(operatorStack.pop());
      }
      operatorStack.pop(); // Remove '('
    }
  }

  while (operatorStack.length) {
    outputQueue.push(operatorStack.pop());
  }

  // 3. RPN Evaluation Stack execution
  let evalStack = [];
  for (let token of outputQueue) {
    if (typeof token === "number") {
      evalStack.push(token);
    } else {
      let b = evalStack.pop();
      let a = evalStack.pop();

      if (a === undefined || b === undefined) return "Error";

      switch (token) {
        case "+":
          evalStack.push(a + b);
          break;
        case "-":
          evalStack.push(a - b);
          break;
        case "*":
          evalStack.push(a * b);
          break;
        case "/":
          evalStack.push(b === 0 ? "Cannot divide by 0" : a / b);
          break;
      }
    }
  }

  let finalRes = evalStack[0];
  // Format decimal precision pollution (e.g., 0.1 + 0.2 = 0.300000004)
  if (typeof finalRes === "number" && !Number.isInteger(finalRes)) {
    return Math.round(finalRes * 1e8) / 1e8;
  }
  return finalRes !== undefined ? finalRes : "Error";
};

// --- Event Binding ---
buttons.forEach((button) => {
  button.addEventListener("click", () => {
    let value = button.innerText.trim();

    switch (value) {
      case "AC":
        clear();
        break;
      case "()":
        handleParentheses();
        break;
      case "+/-":
        toggleSign();
        break;
      case "=":
        try {
          let res = calculate(inputDiv.textContent);
          resultDiv.textContent = res;
          isEvaluated = true;
        } catch (e) {
          resultDiv.textContent = "Error";
        }
        break;
      default:
        updateInput(value);
        break;
    }
  });
});

// Setup explicit initial state conditions
clear();
