// --- DOM Elements ---
const inputDiv = document.querySelector("#input");
const resultDiv = document.querySelector("#result");
const buttons = document.querySelectorAll(".btn");

let carentInput = "";
let operators = ["+", "-", "*", "/", "%"];

let updateInput = (value) => {
  let lastChar = carentInput[carentInput.length - 1];
  let isOperator = operators.includes(value);
  let isLastCharOperator = operators.includes(lastChar);

  if (isOperator && carentInput === "") {
    return;
  }
  if (isOperator && isLastCharOperator) {
    return;
  }
  carentInput += value;
  inputDiv.textContent = carentInput;
};

const clear = () => {
  carentInput = "";
  inputDiv.textContent = "0";
  resultDiv.textContent = "0";
};

let del = () => {
  carentInput = carentInput.slice(0, -1);
  inputDiv.textContent = carentInput || "0";
};

let calculate = () => {
  try {
    let finalResult = eval(carentInput);
    resultDiv.textContent = finalResult;
  } catch {
    resultDiv.textContent = "Error";
  }
};

buttons.forEach((button) => {
  button.addEventListener("click", () => {
    let value = button.innerText.trim();
    switch (value) {
      case "AC":
        clear();
        break;
      case "=":
        calculate();
        break;
      default:
        updateInput(value);
    }
  });
});

clear();
