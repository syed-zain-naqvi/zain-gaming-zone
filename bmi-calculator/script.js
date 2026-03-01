const weightInput = document.getElementById('weight');
const heightInput = document.getElementById('height');
const calculateBtn = document.getElementById('calculateBtn');
const bmiValue = document.getElementById('bmiValue');
const bmiCategory = document.getElementById('bmiCategory');

function calculateBMI() {
  const weight = parseFloat(weightInput.value);
  const heightCm = parseFloat(heightInput.value);
  if(!weight || !heightCm) {
    bmiValue.textContent = 'Enter valid values';
    bmiCategory.textContent = '';
    return;
  }
  const heightM = heightCm / 100;
  const bmi = weight / (heightM * heightM);
  bmiValue.textContent = bmi.toFixed(1);

  let category = '';
  if(bmi < 18.5) category = 'Underweight';
  else if(bmi < 25) category = 'Normal weight';
  else if(bmi < 30) category = 'Overweight';
  else category = 'Obese';
  bmiCategory.textContent = category;
}

calculateBtn.addEventListener('click', calculateBMI);