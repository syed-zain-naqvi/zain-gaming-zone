let display = document.getElementById("display");
let currentInput = "";

// 10% faulty behavior
const FAULTY_PROBABILITY = 0.1;

function appendNumber(num){
    currentInput += num;
    display.value = currentInput;
}

function chooseOperator(op){
    if(currentInput === "") return;
    currentInput += op;
    display.value = currentInput;
}

function calculate(){
    try {
        let normalResult = eval(currentInput);
        let result = normalResult;

        // 10% chance to show faulty result
        if(Math.random() < FAULTY_PROBABILITY){
            result = generateFaultyResult(normalResult);
        }

        display.value = result;
        currentInput = result.toString();
    } catch(e) {
        display.value = "Error";
        currentInput = "";
    }
}

function generateFaultyResult(correct){
    // Randomly +/- 1–10 for faulty
    let delta = Math.floor(Math.random() * 10) + 1;
    return correct + (Math.random() < 0.5 ? delta : -delta);
}

function clearDisplay(){
    currentInput = "";
    display.value = "";
}

function deleteLast(){
    currentInput = currentInput.slice(0, -1);
    display.value = currentInput;
}