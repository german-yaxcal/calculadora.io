const distSelect = document.getElementById("distSelect");
const info = document.getElementById("info");
const formulario = document.getElementById("formulario");
const resultado = document.getElementById("resultado");
const grafico = document.getElementById("grafico");

let chart; // para guardar el gráfico actual

// --- Función clave para la Normal: Aproximación de la CDF (Área) ---
// Utiliza la aproximación de Abramowitz y Stegun para calcular P(Z <= z)
function standardNormalCDF(z) {
    if (z === 0) return 0.5;
    const sign = z > 0 ? 1 : -1;
    z = Math.abs(z);
    
    // Constantes de la aproximación (26.2.17)
    const b1 = 0.319381530;
    const b2 = -0.356563782;
    const b3 = 1.781477937;
    const b4 = -1.821255978;
    const b5 = 1.330274429;
    
    const t = 1.0 / (1.0 + 0.2316419 * z); 
    const poly = t * (b1 + t * (b2 + t * (b3 + t * (b4 + t * b5))));
    
    // Q(z) = P(Z > z) aproximación
    const Qz = Math.exp(-z * z / 2.0) / Math.sqrt(2 * Math.PI) * poly;
    
    if (sign === 1) {
        // Phi(z) = P(Z <= z) = 1 - Q(z) para z > 0
        return 1.0 - Qz;
    } else {
        // P(Z <= -z) = Q(z)
        return Qz;
    }
}
// --- Fin Función CDF Normal ---


// Función de Densidad de Probabilidad (PDF) Normal (solo para la altura de la curva)
function normalPDF(x, mu, sigma) {
    const sigma2 = Math.pow(sigma, 2);
    const exponente = -Math.pow(x - mu, 2) / (2 * sigma2); 
    const factor = 1 / (sigma * Math.sqrt(2 * Math.PI)); 
    return factor * Math.exp(exponente);
}

// Factorial (para Binomial y Poisson)
function factorial(n) {
    if (n < 0) return NaN;
    return n <= 1 ? 1 : n * factorial(n - 1);
}

// Manejador central
distSelect.addEventListener("change", () => {
    const tipo = distSelect.value;
    info.innerHTML = "";
    formulario.innerHTML = "";
    resultado.innerHTML = "";
    if (chart) chart.destroy();

    if (tipo === "binomial") mostrarBinomial();
    else if (tipo === "poisson") mostrarPoisson();
    else if (tipo === "exponencial") mostrarExponencial();
    else if (tipo === "normal") mostrarNormal();
    
    const btnCalcular = document.getElementById("btnCalcular");
    if (btnCalcular) {
        if (tipo === "binomial") btnCalcular.addEventListener('click', calcularBinomial);
        else if (tipo === "poisson") btnCalcular.addEventListener('click', calcularPoisson);
        else if (tipo === "exponencial") btnCalcular.addEventListener('click', calcularExponencial);
        else if (tipo === "normal") btnCalcular.addEventListener('click', calcularNormal);
    }
});

// --- Distribución Binomial ---
function mostrarBinomial() {
    info.innerHTML = `<h3>Distribución Binomial</h3><p>Modela el número de éxitos en n intentos independientes con probabilidad p.</p>`;
    formulario.innerHTML = `
        <label>n (número de ensayos):</label><input id="n" type="number">
        <label>p (probabilidad de éxito):</label><input id="p" type="number" step="0.01">
        <label>x (número de éxitos):</label><input id="x" type="number">
        <button id="btnCalcular">Calcular</button>
    `;
}

function calcularBinomial() {
    const n = parseInt(document.getElementById("n").value);
    const p = parseFloat(document.getElementById("p").value);
    const x = parseInt(document.getElementById("x").value);
    const comb = factorial(n) / (factorial(x) * factorial(n - x));
    const prob = comb * Math.pow(p, x) * Math.pow(1 - p, n - x);
    resultado.innerHTML = `P(X=${x}) = ${prob.toFixed(5)}<br>Interpretación: La probabilidad de obtener ${x} éxitos es ${prob.toFixed(5)}.`;
    graficarSimple([prob], `P(X=${x})`);
}

// --- Distribución Poisson ---
function mostrarPoisson() {
    info.innerHTML = `<h3>Distribución Poisson</h3><p>Modela el número de eventos en un intervalo dado con tasa promedio λ.</p>`;
    formulario.innerHTML = `
        <label>λ (promedio de ocurrencias):</label><input id="lambda" type="number" step="0.01">
        <label>x (número de ocurrencias):</label><input id="x" type="number">
        <button id="btnCalcular">Calcular</button>
    `;
}

function calcularPoisson() {
    const lambda = parseFloat(document.getElementById("lambda").value);
    const x = parseInt(document.getElementById("x").value);
    const prob = (Math.pow(lambda, x) * Math.exp(-lambda)) / factorial(x);
    resultado.innerHTML = `P(X=${x}) = ${prob.toFixed(5)}<br>Interpretación: Probabilidad de que ocurran ${x} eventos.`;
    graficarSimple([prob], `P(X=${x})`);
}

// --- Distribución Exponencial ---
function mostrarExponencial() {
    info.innerHTML = `<h3>Distribución Exponencial</h3><p>Modela el tiempo entre eventos de un proceso Poisson con tasa λ.</p>`;
    formulario.innerHTML = `
        <label>λ (tasa promedio):</label><input id="lambda" type="number" step="0.01">
        <label>x (valor de tiempo):</label><input id="x" type="number" step="0.01">
        <button id="btnCalcular">Calcular</button>
    `;
}

function calcularExponencial() {
    const lambda = parseFloat(document.getElementById("lambda").value);
    const x = parseFloat(document.getElementById("x").value);
    const prob = lambda * Math.exp(-lambda * x);
    resultado.innerHTML = `f(${x}) = ${prob.toFixed(5)}<br>Interpretación: Probabilidad de que el evento ocurra en el tiempo ${x}$.`;
    graficarCurvaExponencial(lambda);
}

// --- Distribución Normal (Modificada para Área) ---
function mostrarNormal() {
    info.innerHTML = `
        <h3>Distribución Normal (Cálculo de Área)</h3>
        <p>Calcula la probabilidad (área bajo la curva) con media μ y desviación σ.</p>
    `;
    formulario.innerHTML = `
        <label>μ (media):</label><input id="mu" type="number" step="0.01">
        <label>σ (desviación estándar):</label><input id="sigma" type="number" step="0.01">
        <label for="calcType">Tipo de Cálculo:</label>
        <select id="calcType">
            <option value="lessThan">P(X ≤ x)</option>
            <option value="greaterThan">P(X ≥ x)</option>
            <option value="between">P(x₁ ≤ X ≤ x₂)</option>
        </select>
        <div id="xInputs">
            <label id="x1Label">x (Valor límite):</label><input id="x1" type="number" step="0.01">
            <label id="x2Label" style="display:none;">x₂ (Límite superior):</label><input id="x2" type="number" step="0.01" style="display:none;">
        </div>
        <button id="btnCalcular">Calcular</button>
    `;

    // Lógica para mostrar/ocultar el campo x2 dinámicamente
    document.getElementById("calcType").addEventListener("change", (event) => {
        const type = event.target.value;
        const x1Label = document.getElementById('x1Label');
        const x2Input = document.getElementById("x2");
        const x2Label = document.getElementById("x2Label");
        
        if (type === "between") {
            x1Label.textContent = "x₁ (Límite inferior):";
            x2Input.style.display = "block";
            x2Label.style.display = "block";
        } else {
            x1Label.textContent = "x (Valor límite):";
            x2Input.style.display = "none";
            x2Label.style.display = "none";
        }
    });
}

function calcularNormal() {
    const mu = parseFloat(document.getElementById("mu").value);
    const sigma = parseFloat(document.getElementById("sigma").value);
    const calcType = document.getElementById("calcType").value;
    const x1 = parseFloat(document.getElementById("x1").value);
    const x2Input = document.getElementById("x2");
    const x2 = x2Input.style.display !== 'none' ? parseFloat(x2Input.value) : NaN;
    
    const MIN_SIGMA = 0.01; 

    if (isNaN(mu) || isNaN(sigma) || isNaN(x1) || sigma < MIN_SIGMA) {
        resultado.innerHTML = `Error: La **desviación estándar (σ)** debe ser mayor o igual a **${MIN_SIGMA}**.`;
        if (chart) chart.destroy();
        return;
    }

    if (calcType === "between" && (isNaN(x2) || x1 >= x2)) {
         resultado.innerHTML = "Error: Para P(x₁ ≤ X ≤ x₂), asegúrate de que x₁ < x₂.";
         if (chart) chart.destroy();
         return;
    }
    
    let prob = 0;
    let Z1, Z2;
    let labelText, probText, lowerBound, upperBound;

    switch (calcType) {
        case "lessThan":
            Z1 = (x1 - mu) / sigma;
            prob = standardNormalCDF(Z1);
            labelText = `P(X ≤ ${x1})`;
            probText = `Probabilidad ${labelText} = ${prob.toFixed(5)}`;
            lowerBound = NaN; // -Infinito para el gráfico
            upperBound = x1;
            break;
            
        case "greaterThan":
            Z1 = (x1 - mu) / sigma;
            prob = 1.0 - standardNormalCDF(Z1);
            labelText = `P(X ≥ ${x1})`;
            probText = `Probabilidad ${labelText} = ${prob.toFixed(5)}`;
            lowerBound = x1;
            upperBound = NaN; // +Infinito para el gráfico
            break;

        case "between":
            Z1 = (x1 - mu) / sigma;
            Z2 = (x2 - mu) / sigma;
            prob = standardNormalCDF(Z2) - standardNormalCDF(Z1);
            labelText = `P(${x1} ≤ X ≤ ${x2})`;
            probText = `Probabilidad ${labelText} = ${prob.toFixed(5)}`;
            lowerBound = x1;
            upperBound = x2;
            break;
    }

    resultado.innerHTML = `${probText}<br>El área bajo la curva que representa esta probabilidad es ${prob.toFixed(5)}.`;
    
    // Graficar la curva y el área (pasa los límites de área)
    graficarCurvaNormal(mu, sigma, lowerBound, upperBound, labelText);
}


// --- Funciones de Gráficos (Chart.js) ---

// Gráfico de Barras Simple (para Binomial y Poisson)
function graficarSimple(datos, etiqueta) {
    if (chart) chart.destroy();
    chart = new Chart(grafico, {
        type: 'bar',
        data: {
            labels: [etiqueta],
            datasets: [{
                label: 'Probabilidad P(X=x)',
                data: datos,
                backgroundColor: 'rgba(40, 167, 69, 0.7)', 
                borderColor: 'rgba(40, 167, 69, 1)',
                borderWidth: 1
            }]
        },
        options: {
            scales: { y: { beginAtZero: true, max: Math.max(0.1, ...datos) * 1.1 } }
        }
    });
}

// Gráfico de Línea para la Curva Normal (Versión para ÁREA)
function graficarCurvaNormal(mu, sigma, lowerBound, upperBound, labelText) {
    if (chart) chart.destroy();

    const rango_factor = 3; 
    const rango_min = mu - rango_factor * sigma;
    const rango_max = mu + rango_factor * sigma;
    
    const pasos = 200; 
    const datos_curva = [];
    const max_y = normalPDF(mu, mu, sigma);

    // 1. Generar la curva base
    for (let i = 0; i <= pasos; i++) {
        let x_val = rango_min + (rango_max - rango_min) * i / pasos;
        x_val = parseFloat(x_val.toFixed(3)); 
        let y_val = normalPDF(x_val, mu, sigma);
        y_val = parseFloat(y_val.toFixed(5)); 
        datos_curva.push({x: x_val, y: y_val});
    }

    // 2. Generar los datos para el área sombreada (trazando la base a cero)
    let final_area_data = [];
    let start_x = isNaN(lowerBound) ? rango_min : lowerBound;
    let end_x = isNaN(upperBound) ? rango_max : upperBound;
    
    // A. Punto inicial (x, 0) para cerrar la figura
    final_area_data.push({x: start_x, y: 0}); 
    
    // B. Puntos de la curva dentro del rango
    for (const point of datos_curva) {
        if (point.x >= start_x && point.x <= end_x) {
            final_area_data.push(point);
        }
    }
    
    // C. Punto final (x, 0) para cerrar la figura
    final_area_data.push({x: end_x, y: 0});
    
    // 3. Crear el gráfico
    chart = new Chart(grafico, {
        type: 'line', 
        data: {
            datasets: [
                {
                    label: labelText, 
                    data: final_area_data,
                    borderColor: 'rgba(0, 123, 255, 0.1)', 
                    backgroundColor: 'rgba(0, 123, 255, 0.4)', // Sombreado azul
                    borderWidth: 0,
                    pointRadius: 0, 
                    fill: 'origin', // Rellena el área hasta y=0
                    tension: 0, 
                    parsing: false,
                },
                {
                    label: `Curva Normal`,
                    data: datos_curva, 
                    borderColor: 'rgb(0, 0, 0)', // Línea negra para la curva
                    backgroundColor: 'rgba(0, 0, 0, 0)', 
                    borderWidth: 2,
                    pointRadius: 0, 
                    fill: false,
                    tension: 0.4, 
                    parsing: false 
                }
            ]
        },
        options: {
            responsive: true,
            aspectRatio: 1.5, 
            maintainAspectRatio: true, 
            scales: {
                x: {
                    type: 'linear', 
                    title: { display: true, text: 'Valores de X' },
                    min: rango_min,
                    max: rango_max,
                    ticks: { autoSkipPadding: 5 }
                },
                y: { 
                    beginAtZero: true, 
                    title: { display: true, text: 'Densidad f(x)' },
                    max: max_y * 1.2 
                }
            },
            plugins: {
                legend: { display: true }
            }
        }
    });
}

// Gráfico de Línea para la Curva Exponencial
function graficarCurvaExponencial(lambda) {
    if (chart) chart.destroy();

    const media = 1 / lambda;
    const rango_max = 5 * media;
    const pasos = 150;

    const datos_curva = [];

    for (let i = 0; i <= pasos; i++) {
        const x_val = (rango_max) * i / pasos;
        const y_val = lambda * Math.exp(-lambda * x_val);

        datos_curva.push({x: x_val, y: y_val});
    }

    chart = new Chart(grafico, {
        type: 'line', 
        data: {
            datasets: [
                {
                    label: `Curva Exponencial (λ=${lambda})`,
                    data: datos_curva,
                    borderColor: 'rgb(255, 193, 7)', 
                    backgroundColor: 'rgba(255, 193, 7, 0.1)',
                    borderWidth: 2,
                    pointRadius: 0, 
                    fill: 'origin', 
                    tension: 0.2,
                    parsing: false
                }
            ]
        },
        options: {
            responsive: true,
            aspectRatio: 1.5, 
            maintainAspectRatio: true,
            scales: {
                x: {
                    type: 'linear',
                    min: 0,
                    title: { display: true, text: 'Valores de X' }
                },
                y: { 
                    beginAtZero: true, 
                    title: { display: true, text: 'Densidad de Probabilidad f(x)' }
                }
            },
            plugins: {
                legend: { display: true }
            }
        }
    });
}