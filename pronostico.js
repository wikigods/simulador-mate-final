import $ from 'jquery';
import { getEstimationTableHtml, setupEstimationTableEvents, updateEstimationResults, setManualDefaults } from './estimationTable.js';

export function initPronostico() {
  const container = $('#pronostico-content');

  const defaultData = `1, 100
2, 120
3, 130
4, 150
5, 170`;

  container.html(`
    <div class="row mb-3">
      <div class="col-md-6">
        <label class="form-label">Datos Históricos (X, Y)</label>
        <p class="text-muted small">Ingrese pares de datos separados por línea (ej: "1, 100").</p>
        <textarea id="p-data" class="form-control" rows="6" placeholder="1, 100&#10;2, 120&#10;3, 130">${defaultData}</textarea>
      </div>
      <div class="col-md-6">
        <label class="form-label">Valor X a Pronosticar</label>
        <input type="number" id="p-target-x" class="form-control mb-3" placeholder="Ej: 4" value="6">
        <button id="p-calculate-btn" class="btn btn-primary w-100">Calcular Regresión Lineal</button>
      </div>
    </div>
    <div id="p-result" class="result-box d-none"></div>
    <div id="p-estimation-container"></div>
  `);

  // Append Estimation Table
  $('#p-estimation-container').html(getEstimationTableHtml('p'));
  setupEstimationTableEvents('p');

  // Pre-calculate realistic manual cost (MSE)
  // Use default data
  const solution = solveRegression(defaultData, 6);
  // Manual estimate = MSE * 1.1
  const manualCostEstimate = solution ? (solution.mse * 1.1).toFixed(2) : '0';

  // Set Manual Defaults for Regression (Calculation takes about 5 mins manually)
  setManualDefaults('p', 5, manualCostEstimate, 0);

  $('#p-calculate-btn').click(calculateRegression);
}

function calculateRegression() {
  const startTime = performance.now();
  const rawData = $('#p-data').val().trim();
  const targetX = parseFloat($('#p-target-x').val());

  if (!rawData) {
    alert("Ingrese datos históricos.");
    return;
  }

  const solution = solveRegression(rawData, targetX);

  if (!solution) {
      // Error handled in solveRegression via alert (or should be)
      // Actually solveRegression returning null implies error.
      // Re-running parser to show alert if needed or assume solveRegression does it?
      // Ideally separate parser.
      // For now, let's keep it simple.
      return;
  }

  // Forecast
  let forecastMsg = '';
  if (!isNaN(targetX)) {
    forecastMsg = `<div class="alert alert-success mt-3">Predicción para X=${targetX}: <strong>${solution.prediction.toFixed(2)}</strong></div>`;
  }

  let resultHtml = `<h5>Resultados de la Regresión</h5>`;
  resultHtml += `<p>Ecuación de la Recta: <strong>Y = ${solution.a.toFixed(4)} + ${solution.b.toFixed(4)}X</strong></p>`;
  resultHtml += `<p>Coeficiente de Determinación ($R^2$): ${solution.r2.toFixed(4)}</p>`;
  resultHtml += forecastMsg;

  $('#p-result').removeClass('d-none').html(resultHtml);

  const endTime = performance.now();
  const durationSec = (endTime - startTime) / 1000;

  // For Forecasting, "Cost" might be the error (MSE) or just N/A.
  // We'll calculate MSE as a cost metric.
  updateEstimationResults('p', durationSec, solution.mse);
}

function solveRegression(rawData, targetX) {
  // Parse Data
  const lines = rawData.split('\n');
  let n = 0;
  let sumX = 0;
  let sumY = 0;
  let sumXY = 0;
  let sumX2 = 0;
  let parsedData = [];

  for (let line of lines) {
    let parts = line.split(',');
    if (parts.length < 2) parts = line.split(/\s+/); // Try space split if comma fails

    if (parts.length >= 2) {
      let x = parseFloat(parts[0]);
      let y = parseFloat(parts[1]);

      if (!isNaN(x) && !isNaN(y)) {
        parsedData.push({x, y});
        sumX += x;
        sumY += y;
        sumXY += (x * y);
        sumX2 += (x * x);
        n++;
      }
    }
  }

  if (n < 2) {
    alert("Se requieren al menos 2 puntos de datos válidos.");
    return null;
  }

  // Calculate Slope (b) and Intercept (a)
  // b = (n*sumXY - sumX*sumY) / (n*sumX2 - sumX^2)
  // a = (sumY - b*sumX) / n

  const denominator = (n * sumX2) - (sumX * sumX);

  if (denominator === 0) {
    alert("Error: No se puede calcular la regresión (denominador cero, varianza X nula).");
    return null;
  }

  const b = ((n * sumXY) - (sumX * sumY)) / denominator;
  const a = (sumY - (b * sumX)) / n;

  const prediction = a + (b * targetX);

  // R-squared (Optional but good for "Academic" suite)
  // SSR / SST
  const meanY = sumY / n;
  let ssTotal = 0;
  let ssRes = 0;
  for (let p of parsedData) {
    let estY = a + (b * p.x);
    ssTotal += Math.pow(p.y - meanY, 2);
    ssRes += Math.pow(p.y - estY, 2);
  }
  const r2 = 1 - (ssRes / ssTotal);
  const mse = ssRes / n;

  return { a, b, prediction, r2, mse };
}
