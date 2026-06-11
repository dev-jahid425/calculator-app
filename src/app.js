const inputDiv = document.querySelector("#input");
const resultDiv = document.querySelector("#result");
const buttons = document.querySelectorAll(".btn");

let max_length = 15;
let operators = ["+", "-", "*", "/"];

const updateInput = (value) => {
  let last_char = inputDiv.textContent.slice(-1);

  if (inputDiv.textContent.length >= max_length) {
    return;
  } else if (operators.includes(value) && operators.includes(last_char)) {
    return;
  } else if (value === "." && inputDiv.textContent.includes(".")) {
    return;
  } else {
    inputDiv.textContent += value;
    adjustFontSize();
  }
};

const clear = () => {
  inputDiv.textContent = "";
  resultDiv.textContent = "";
  adjustFontSize();
};
const del = () => {
  inputDiv.textContent = inputDiv.textContent.slice(0, -1);
  adjustFontSize();
};
const adjustFontSize = () => {
  let size = 32; // Initial font size
  inputDiv.style.fontSize = size + "px";
  while (inputDiv.scrollWidth > inputDiv.clientWidth && size > 10) {
    size -= 1;
    inputDiv.style.fontSize = size + "px";
  }
};

function calculate(expression) {
  //1: handle percentage (% → /100)
  expression = expression.replace(/(\d+)%/g, "($1/100)");

  //2: handle negative numbers at start or after "("
  expression = expression.replace(/(^|[\(\+\-\*\/])\-(\d+)/g, "$1(0-$2)");

  // 3: tokenize
  let tokens = expression.match(/(\d+\.?\d*|\+|\-|\*|\/|\(|\))/g);
  if (!tokens) return 0;

  let output = [];
  let operators = [];

  let precedence = {
    "+": 1,
    "-": 1,
    "*": 2,
    "/": 2,
  };

  for (let token of tokens) {
    if (!isNaN(token)) {
      output.push(token);
    } else if (["+", "-", "*", "/"].includes(token)) {
      while (
        operators.length &&
        operators[operators.length - 1] !== "(" &&
        precedence[operators[operators.length - 1]] >= precedence[token]
      ) {
        output.push(operators.pop());
      }

      operators.push(token);
    } else if (token === "(") {
      operators.push(token);
    } else if (token === ")") {
      while (operators.length && operators[operators.length - 1] !== "(") {
        output.push(operators.pop());
      }
      operators.pop();
    }
  }

  while (operators.length) {
    output.push(operators.pop());
  }

  let stack = [];

  for (let token of output) {
    if (!isNaN(token)) {
      stack.push(Number(token));
    } else {
      let b = stack.pop();
      let a = stack.pop();

      switch (token) {
        case "+":
          stack.push(a + b);
          break;
        case "-":
          stack.push(a - b);
          break;
        case "*":
          stack.push(a * b);
          break;
        case "/":
          stack.push(a / b);
          break;
      }
    }
  }

  return stack[0];
}

buttons.forEach((button) => {
  button.addEventListener("click", () => {
    let value = button.innerText;
    if (value === "AC") {
      clear();
    } else if (value === "del") {
      del();
    } else if (value === "=") {
      try {
        let res = calculate(inputDiv.textContent);
        resultDiv.textContent = res;
      } catch (e) {
        resultDiv.textContent = "Error";
      }
    } else {
      updateInput(value);
    }
  });
});
