import $ from 'jquery';
import { getEstimationTableHtml, setupEstimationTableEvents, updateEstimationResults, setManualDefaults } from './estimationTable.js';

export function initRutas() {
  const container = $('#rutas-content');

  container.html(`
    <div class="row mb-3">
      <div class="col-md-4">
        <label class="form-label">Número de Nodos</label>
        <input type="number" id="r-nodes" class="form-control" value="4" min="2">
      </div>
      <div class="col-md-4 d-flex align-items-end">
        <button id="r-generate-btn" class="btn btn-primary w-100">Generar Matriz de Distancias</button>
      </div>
    </div>
    <div id="r-matrix-container" class="mb-3 overflow-auto"></div>
    <div id="r-result" class="result-box d-none"></div>
    <div id="r-estimation-container"></div>
  `);

  // Append Estimation Table
  $('#r-estimation-container').html(getEstimationTableHtml('r'));
  setupEstimationTableEvents('r');

  $('#r-generate-btn').click(function() {
    const n = parseInt($('#r-nodes').val());
    if (n < 2) {
      alert("Ingrese al menos 2 nodos.");
      return;
    }

    let dist = [];
    let html = '<p class="text-muted small">Ingrese las distancias entre nodos. Use "INF" o deje vacío para infinito (sin conexión directa). 0 para el mismo nodo.</p>';
    html += '<table class="table table-bordered text-center matrix-input"><thead><tr><th>Origen \\ Destino</th>';
    for (let j = 0; j < n; j++) {
      html += `<th>${j + 1}</th>`;
    }
    html += '</tr></thead><tbody>';

    for (let i = 0; i < n; i++) {
      html += `<tr><th class="align-middle">${i + 1}</th>`;
      let row = [];
      for (let j = 0; j < n; j++) {
        let val = (i === j) ? 0 : Infinity;
        let displayVal = (i === j) ? 0 : '';
        // Randomly assign infinity or a value
        if (i !== j) {
           // 70% chance of connection
           if (Math.random() > 0.3) {
             val = Math.floor(Math.random() * 20) + 1;
             displayVal = val;
           }
        }
        row.push(val);

        let placeholder = (i === j) ? '-' : 'INF';
        html += `<td><input type="text" class="form-control form-control-sm r-dist" data-row="${i}" data-col="${j}" value="${displayVal}" placeholder="${placeholder}"></td>`;
      }
      dist.push(row);
      html += `</tr>`;
    }
    html += '</tbody></table>';
    html += '<button id="r-calculate-btn" class="btn btn-success mt-2">Calcular Rutas Mínimas (Floyd-Warshall)</button>';

    $('#r-matrix-container').html(html);
    $('#r-result').addClass('d-none').html('');

    // Pre-calculate realistic manual cost (Sum of all shortest paths)
    const result = solveFloydWarshall(dist);
    const manualCostEstimate = (result.sumDist * 1.1).toFixed(2);

    // Manual Defaults
    // Floyd-Warshall O(N^3). For N=4, 64 steps. Manually takes ~10-15 mins.
    // N*4 is linear, but acceptable proxy for small N.
    const estimatedTime = (n * 4).toFixed(1);
    setManualDefaults('r', estimatedTime, manualCostEstimate, 1);

    $('#r-calculate-btn').click(calculateFloydWarshall);
  });
}

function calculateFloydWarshall() {
  const startTime = performance.now();
  const n = parseInt($('#r-nodes').val());
  let dist = [];
  const INF = Infinity;

  // Initialize Matrix
  for (let i = 0; i < n; i++) {
    let row = [];
    for (let j = 0; j < n; j++) {
      let valStr = $(`.r-dist[data-row="${i}"][data-col="${j}"]`).val().trim();
      let val;
      if (i === j) {
        val = 0;
      } else if (valStr === '' || valStr.toUpperCase() === 'INF') {
        val = INF;
      } else {
        val = parseFloat(valStr);
        if (isNaN(val)) val = INF;
      }
      row.push(val);
    }
    dist.push(row);
  }

  // Floyd-Warshall Algorithm
  const result = solveFloydWarshall(dist);

  // Display Result
  let resultHtml = `<h5>Matriz de Distancias Mínimas</h5>`;
  resultHtml += '<table class="table table-bordered text-center table-sm">';
  resultHtml += '<thead><tr><th></th>';
  for (let j = 0; j < n; j++) {
    resultHtml += `<th>${j + 1}</th>`;
  }
  resultHtml += '</tr></thead><tbody>';

  for (let i = 0; i < n; i++) {
    resultHtml += `<tr><th>${i + 1}</th>`;
    for (let j = 0; j < n; j++) {
      let val = result.dist[i][j] === INF ? 'INF' : result.dist[i][j];
      resultHtml += `<td>${val}</td>`;
    }
    resultHtml += `</tr>`;
  }
  resultHtml += '</tbody></table>';

  $('#r-result').removeClass('d-none').html(resultHtml);

  const endTime = performance.now();
  const durationSec = (endTime - startTime) / 1000;

  updateEstimationResults('r', durationSec, result.sumDist);
}

function solveFloydWarshall(inputDist) {
    const n = inputDist.length;
    // Deep copy
    let dist = inputDist.map(row => [...row]);
    const INF = Infinity;

     // Floyd-Warshall Algorithm
    for (let k = 0; k < n; k++) {
        for (let i = 0; i < n; i++) {
            for (let j = 0; j < n; j++) {
                if (dist[i][k] + dist[k][j] < dist[i][j]) {
                    dist[i][j] = dist[i][k] + dist[k][j];
                }
            }
        }
    }

    let sumDist = 0;
    for(let i=0; i<n; i++) {
        for(let j=0; j<n; j++) {
            if(dist[i][j] !== INF) sumDist += dist[i][j];
        }
    }

    return { dist, sumDist };
}
