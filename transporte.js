import $ from 'jquery';
import { getEstimationTableHtml, setupEstimationTableEvents, updateEstimationResults, setManualDefaults } from './estimationTable.js';

export function initTransporte() {
  const container = $('#transporte-content');

  // Initial UI
  container.html(`
    <div class="row mb-3">
      <div class="col-md-4">
        <label class="form-label">Número de Plantas (Oferta)</label>
        <input type="number" id="t-plants" class="form-control" value="3" min="1">
      </div>
      <div class="col-md-4">
        <label class="form-label">Número de Clientes (Demanda)</label>
        <input type="number" id="t-clients" class="form-control" value="3" min="1">
      </div>
      <div class="col-md-4 d-flex align-items-end">
        <button id="t-generate-btn" class="btn btn-primary w-100">Generar Matriz</button>
      </div>
    </div>
    <div id="t-matrix-container" class="mb-3 overflow-auto"></div>
    <div id="t-result" class="result-box d-none"></div>
    <div id="t-estimation-container"></div>
  `);

  // Append Estimation Table
  $('#t-estimation-container').html(getEstimationTableHtml('t'));
  setupEstimationTableEvents('t');

  // Event Listener: Generate Matrix
  $('#t-generate-btn').click(function() {
    const plants = parseInt($('#t-plants').val());
    const clients = parseInt($('#t-clients').val());

    if (plants < 1 || clients < 1) {
      alert("Por favor ingrese valores válidos.");
      return;
    }

    let costs = [];
    let supplies = [];
    let demands = [];

    let html = '<table class="table table-bordered text-center matrix-input">';

    // Headers (Clients)
    html += '<thead><tr><th>Origen \\ Destino</th>';
    for (let j = 0; j < clients; j++) {
      html += `<th>Cliente ${j + 1}</th>`;
    }
    html += '<th class="table-info">Oferta</th></tr></thead>';

    // Rows (Plants)
    html += '<tbody>';
    for (let i = 0; i < plants; i++) {
      html += `<tr><th class="align-middle">Planta ${i + 1}</th>`;
      let rowCosts = [];
      for (let j = 0; j < clients; j++) {
        // Prefill with random cost 10-50
        const randCost = Math.floor(Math.random() * 41) + 10;
        rowCosts.push(randCost);
        html += `<td><input type="number" class="form-control form-control-sm t-cost" data-row="${i}" data-col="${j}" value="${randCost}" placeholder="Cost"></td>`;
      }
      costs.push(rowCosts);

      // Supply
      const randSupply = Math.floor(Math.random() * 50) + 20;
      supplies.push(randSupply);
      html += `<td><input type="number" class="form-control form-control-sm t-supply" data-row="${i}" value="${randSupply}" placeholder="Oferta"></td></tr>`;
    }

    // Demand Row
    html += '<tr class="table-info"><th class="align-middle">Demanda</th>';
    for (let j = 0; j < clients; j++) {
      // Demand
      const randDemand = Math.floor(Math.random() * 50) + 20;
      demands.push(randDemand);
      html += `<td><input type="number" class="form-control form-control-sm t-demand" data-col="${j}" value="${randDemand}" placeholder="Demanda"></td>`;
    }
    html += '<td></td></tr></tbody></table>'; // Bottom right corner empty

    html += '<button id="t-calculate-btn" class="btn btn-success mt-2">Calcular Costo Mínimo</button>';

    $('#t-matrix-container').html(html);
    $('#t-result').addClass('d-none').html('');

    // Pre-calculate realistic manual cost
    const solution = solveTransport(costs, supplies, demands);
    // Simulating manual error/inefficiency (5-10% higher)
    const manualCostEstimate = (solution.totalCost * (1 + (Math.random() * 0.05) + 0.05)).toFixed(2);

    // Set Defaults for Manual Estimation
    // Varies little: (N+M)*2.5 min + 5 min base
    const estimatedTime = ((plants + clients) * 2.5 + 5).toFixed(1);
    const estimatedErrors = 1;

    setManualDefaults('t', estimatedTime, manualCostEstimate, estimatedErrors);

    // Bind Calculate Event
    $('#t-calculate-btn').click(calculateTransporte);
  });
}

function calculateTransporte() {
  const startTime = performance.now();
  const plants = parseInt($('#t-plants').val());
  const clients = parseInt($('#t-clients').val());

  // Read Data
  let costs = [];
  let supplies = [];
  let demands = [];

  // Get Costs
  for (let i = 0; i < plants; i++) {
    let row = [];
    for (let j = 0; j < clients; j++) {
      let val = parseFloat($(`.t-cost[data-row="${i}"][data-col="${j}"]`).val()) || 0;
      row.push(val);
    }
    costs.push(row);
  }

  // Get Supply
  for (let i = 0; i < plants; i++) {
    let val = parseFloat($(`.t-supply[data-row="${i}"]`).val()) || 0;
    supplies.push(val);
  }

  // Get Demand
  for (let j = 0; j < clients; j++) {
    let val = parseFloat($(`.t-demand[data-col="${j}"]`).val()) || 0;
    demands.push(val);
  }

  // Solve
  const solution = solveTransport(costs, supplies, demands);

  // Display Results
  let resultHtml = `<h5>Resultados</h5>`;

  if (solution.unbalanced) {
      resultHtml += `<div class="alert alert-warning">Advertencia: El problema no está balanceado. Oferta Total: ${solution.totalSupply}, Demanda Total: ${solution.totalDemand}. (Este algoritmo básico asume balance, pero procederemos).</div>`;
  }

  resultHtml += `<p><strong>Costo Mínimo Total: $${solution.totalCost}</strong></p>`;

  resultHtml += `<h6>Matriz de Asignación:</h6><table class="table table-sm table-bordered">`;
  for (let i = 0; i < plants; i++) {
    resultHtml += `<tr>`;
    for (let j = 0; j < clients; j++) {
      let style = solution.assignments[i][j] > 0 ? 'background-color: #d1e7dd; font-weight:bold;' : '';
      resultHtml += `<td style="${style}">${solution.assignments[i][j]}</td>`;
    }
    resultHtml += `</tr>`;
  }
  resultHtml += `</table>`;

  resultHtml += `<h6>Detalles:</h6><ul>`;
  solution.steps.forEach(step => {
    resultHtml += `<li>${step}</li>`;
  });
  resultHtml += `</ul>`;

  $('#t-result').removeClass('d-none').html(resultHtml);

  const endTime = performance.now();
  const durationSec = (endTime - startTime) / 1000;

  // Update Estimation Table
  updateEstimationResults('t', durationSec, solution.totalCost);
}

function solveTransport(costs, supplies, demands) {
    const plants = costs.length;
    const clients = costs[0].length;

    // Validation: Check if balanced
    const totalSupply = supplies.reduce((a, b) => a + b, 0);
    const totalDemand = demands.reduce((a, b) => a + b, 0);
    const unbalanced = totalSupply !== totalDemand;

    let S = [...supplies];
    let D = [...demands];
    let assignments = Array(plants).fill().map(() => Array(clients).fill(0));
    let totalCost = 0;
    let steps = [];

    // Least Cost Method
    while (true) {
        // Find valid lowest cost cell
        let minCost = Infinity;
        let minR = -1;
        let minC = -1;

        let possible = false;

        for (let i = 0; i < plants; i++) {
            if (S[i] <= 0) continue;
            for (let j = 0; j < clients; j++) {
                if (D[j] <= 0) continue;

                if (costs[i][j] < minCost) {
                    minCost = costs[i][j];
                    minR = i;
                    minC = j;
                    possible = true;
                }
            }
        }

        if (!possible) break;

        // Allocate
        let quantity = Math.min(S[minR], D[minC]);
        assignments[minR][minC] = quantity;
        S[minR] -= quantity;
        D[minC] -= quantity;
        totalCost += quantity * minCost;

        steps.push(`Asignado ${quantity} unidades de Planta ${minR+1} a Cliente ${minC+1} (Costo Unitario: ${minCost})`);
    }

    return {
        totalCost,
        assignments,
        steps,
        unbalanced,
        totalSupply,
        totalDemand
    };
}
