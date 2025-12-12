export function getEstimationTableHtml(prefix) {
  return `
    <div class="card mt-4">
      <div class="card-header bg-light">
        <h5 class="mb-0">Cuadro de Estimación y Control</h5>
      </div>
      <div class="card-body">
        <p class="text-muted small">Compare los resultados obtenidos manualmente con los de LogiMatrix Suite.</p>
        <div class="table-responsive">
          <table class="table table-bordered table-hover align-middle">
            <thead class="table-light">
              <tr>
                <th>Indicador</th>
                <th>Método Manual</th>
                <th>LogiMatrix Suite</th>
                <th>Diferencia</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>Tiempo de resolución</td>
                <td>
                  <div class="input-group input-group-sm">
                    <input type="number" class="form-control" id="${prefix}-manual-time" placeholder="0" min="0" step="0.1">
                    <span class="input-group-text">min</span>
                  </div>
                </td>
                <td>
                  <span id="${prefix}-suite-time" class="fw-bold">--</span> seg
                </td>
                <td>
                  <span id="${prefix}-diff-time">--</span>
                </td>
              </tr>
              <tr>
                <td>Costo total resultado</td>
                <td>
                  <div class="input-group input-group-sm">
                    <span class="input-group-text">$</span>
                    <input type="number" class="form-control" id="${prefix}-manual-cost" placeholder="0.00" step="0.01">
                  </div>
                </td>
                <td>
                  $<span id="${prefix}-suite-cost" class="fw-bold">--</span>
                </td>
                <td>
                  <span id="${prefix}-diff-cost">--</span>
                </td>
              </tr>
              <tr>
                <td>Errores detectados</td>
                <td>
                  <input type="number" class="form-control form-control-sm" id="${prefix}-manual-errors" placeholder="0" min="0">
                </td>
                <td>
                  <span id="${prefix}-suite-errors" class="fw-bold">--</span>
                </td>
                <td>
                  <span id="${prefix}-diff-errors">--</span>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  `;
}

export function setupEstimationTableEvents(prefix) {
  const manualTimeInput = document.getElementById(`${prefix}-manual-time`);
  const manualCostInput = document.getElementById(`${prefix}-manual-cost`);
  const manualErrorsInput = document.getElementById(`${prefix}-manual-errors`);

  if (!manualTimeInput || !manualCostInput || !manualErrorsInput) return;

  const calculateDiffs = () => {
    // Time Difference
    const manualTimeMin = parseFloat(manualTimeInput.value) || 0;
    const manualTimeSec = manualTimeMin * 60;
    const suiteTimeText = document.getElementById(`${prefix}-suite-time`).innerText;
    const suiteTimeSec = parseFloat(suiteTimeText) || 0;

    const diffTimeElement = document.getElementById(`${prefix}-diff-time`);
    if (suiteTimeText !== '--') {
        const diffTime = manualTimeSec - suiteTimeSec;
        if (diffTime > 0) {
            diffTimeElement.innerHTML = `<span class="text-success fw-bold">${diffTime.toFixed(2)} seg (Ahorro)</span>`;
        } else {
             // If negative, it means Suite took longer (unlikely for manual vs computer) or manual was 0
             diffTimeElement.innerHTML = `<span class="text-danger">${Math.abs(diffTime).toFixed(2)} seg (Extra)</span>`;
        }
    } else {
        diffTimeElement.innerText = '--';
    }

    // Cost Difference
    const manualCost = parseFloat(manualCostInput.value) || 0;
    const suiteCostText = document.getElementById(`${prefix}-suite-cost`).innerText;
    const suiteCost = parseFloat(suiteCostText) || 0;

    const diffCostElement = document.getElementById(`${prefix}-diff-cost`);
    if (suiteCostText !== '--') {
        const diffCost = manualCost - suiteCost;
        if (diffCost >= 0.001) { // Tolerance
             diffCostElement.innerHTML = `<span class="text-success fw-bold">$${diffCost.toFixed(2)} (Ahorro)</span>`;
        } else if (diffCost < -0.001) {
             diffCostElement.innerHTML = `<span class="text-danger">-$${Math.abs(diffCost).toFixed(2)} (Diferencia)</span>`;
        } else {
             diffCostElement.innerText = '$0.00';
        }
    } else {
        diffCostElement.innerText = '--';
    }

    // Errors Difference
    const manualErrors = parseFloat(manualErrorsInput.value) || 0;
    const suiteErrorsText = document.getElementById(`${prefix}-suite-errors`).innerText;
    const suiteErrors = parseFloat(suiteErrorsText) || 0; // Usually 0 or just info

    const diffErrorsElement = document.getElementById(`${prefix}-diff-errors`);
    if (suiteErrorsText !== '--') {
        const diffErrors = manualErrors - suiteErrors;
        if (diffErrors > 0) {
            diffErrorsElement.innerHTML = `<span class="text-success fw-bold">${diffErrors} (Evitados)</span>`;
        } else if (diffErrors < 0) {
            diffErrorsElement.innerHTML = `<span class="text-danger">${Math.abs(diffErrors)} (Adicionales)</span>`;
        } else {
            diffErrorsElement.innerText = '0';
        }
    } else {
        diffErrorsElement.innerText = '--';
    }
  };

  manualTimeInput.addEventListener('input', calculateDiffs);
  manualCostInput.addEventListener('input', calculateDiffs);
  manualErrorsInput.addEventListener('input', calculateDiffs);

  // Initial call to set state
  calculateDiffs();
}

export function updateEstimationResults(prefix, timeSec, totalCost, errors = 0) {
    const timeEl = document.getElementById(`${prefix}-suite-time`);
    const costEl = document.getElementById(`${prefix}-suite-cost`);
    const errorEl = document.getElementById(`${prefix}-suite-errors`);

    if(timeEl) timeEl.innerText = timeSec.toFixed(4);
    if(costEl) costEl.innerText = totalCost.toFixed(2);
    if(errorEl) errorEl.innerText = errors;

    // Trigger input event to recalculate differences
    const manualTimeInput = document.getElementById(`${prefix}-manual-time`);
    if (manualTimeInput) {
        manualTimeInput.dispatchEvent(new Event('input'));
    }
}

export function setManualDefaults(prefix, time = null, cost = null, errors = null) {
  if (time !== null) {
    const el = document.getElementById(`${prefix}-manual-time`);
    if (el) {
        el.value = time;
        el.dispatchEvent(new Event('input'));
    }
  }
  if (cost !== null) {
    const el = document.getElementById(`${prefix}-manual-cost`);
    if (el) {
        el.value = cost;
        el.dispatchEvent(new Event('input'));
    }
  }
  if (errors !== null) {
    const el = document.getElementById(`${prefix}-manual-errors`);
    if (el) {
        el.value = errors;
        el.dispatchEvent(new Event('input'));
    }
  }
}
