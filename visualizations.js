// visualizations.js - Visualizaciones interactivas con Chart.js

/**
 * Colores para las gráficas
 */
const colores = {
    primario: 'rgba(66, 165, 245, 0.8)',
    secundario: 'rgba(255, 183, 77, 0.8)',
    terciario: 'rgba(149, 225, 211, 0.8)',
    cuaternario: 'rgba(255, 107, 107, 0.8)',
    borde: {
        primario: 'rgba(66, 165, 245, 1)',
        secundario: 'rgba(255, 183, 77, 1)',
        terciario: 'rgba(149, 225, 211, 1)',
        cuaternario: 'rgba(255, 107, 107, 1)'
    }
};

/**
 * Configuración común para todas las gráficas
 */
const configuracionComun = {
    responsive: true,
    maintainAspectRatio: true,
    plugins: {
        legend: {
            display: true,
            position: 'top',
        }
    }
};

/**
 * Crea la gráfica de demostración del problema genérico
 */
function crearGraficaDemo() {
    const ctx = document.getElementById('demoChart');
    if (!ctx) return;
    
    // Generar datos para f(t) = 100 + 50*sin(πt/12)
    const horas = [];
    const consumo = [];
    
    for (let t = 0; t <= 24; t += 0.5) {
        horas.push(t);
        const valor = 100 + 50 * Math.sin(Math.PI * t / 12);
        consumo.push(valor);
    }
    
    new Chart(ctx, {
        type: 'line',
        data: {
            labels: horas,
            datasets: [{
                label: 'Consumo f(t) = 100 + 50sin(πt/12)',
                data: consumo,
                borderColor: colores.borde.primario,
                backgroundColor: colores.primario,
                borderWidth: 2,
                fill: true,
                tension: 0.4
            }]
        },
        options: {
            ...configuracionComun,
            scales: {
                x: {
                    title: {
                        display: true,
                        text: 'Tiempo (horas)'
                    }
                },
                y: {
                    title: {
                        display: true,
                        text: 'Consumo (kW)'
                    }
                }
            },
            plugins: {
                title: {
                    display: true,
                    text: 'Función de Consumo Ejemplo'
                }
            }
        }
    });
}

/**
 * Crea la gráfica del consumo diario de Valledupar
 */
function crearGraficaConsumo() {
    const ctx = document.getElementById('consumptionChart');
    if (!ctx) return;
    
    const horas = Array.from({length: 24}, (_, i) => `${i}:00`);
    
    new Chart(ctx, {
        type: 'line',
        data: {
            labels: horas,
            datasets: [{
                label: 'Consumo Real (kW)',
                data: consumoValledupar,
                borderColor: colores.borde.cuaternario,
                backgroundColor: colores.cuaternario,
                borderWidth: 3,
                fill: true,
                tension: 0.3
            }]
        },
        options: {
            ...configuracionComun,
            scales: {
                x: {
                    title: {
                        display: true,
                        text: 'Hora del día'
                    }
                },
                y: {
                    title: {
                        display: true,
                        text: 'Consumo (kW)'
                    },
                    beginAtZero: false
                }
            },
            plugins: {
                title: {
                    display: true,
                    text: 'Consumo Energético Diario - Valledupar'
                }
            }
        }
    });
}

/**
 * Crea la gráfica de derivadas (tasas de cambio)
 */
function crearGraficaDerivadas() {
    const ctx = document.getElementById('derivativeChart');
    if (!ctx) return;
    
    const derivadas = calcularDerivadas(consumoValledupar);
    const horas = Array.from({length: 24}, (_, i) => `${i}:00`);
    
    new Chart(ctx, {
        type: 'line',
        data: {
            labels: horas,
            datasets: [
                {
                    label: 'Diferencia Adelante',
                    data: derivadas.adelante,
                    borderColor: colores.borde.primario,
                    backgroundColor: 'transparent',
                    borderWidth: 2,
                    pointRadius: 3
                },
                {
                    label: 'Diferencia Central',
                    data: derivadas.central,
                    borderColor: colores.borde.terciario,
                    backgroundColor: 'transparent',
                    borderWidth: 2,
                    pointRadius: 3
                },
                {
                    label: 'Diferencia Atrás',
                    data: derivadas.atras,
                    borderColor: colores.borde.secundario,
                    backgroundColor: 'transparent',
                    borderWidth: 2,
                    pointRadius: 3
                }
            ]
        },
        options: {
            ...configuracionComun,
            scales: {
                x: {
                    title: {
                        display: true,
                        text: 'Hora del día'
                    }
                },
                y: {
                    title: {
                        display: true,
                        text: 'Tasa de cambio (kW/hora)'
                    }
                }
            },
            plugins: {
                title: {
                    display: true,
                    text: 'Tasas de Cambio del Consumo (Derivadas Finitas)'
                }
            }
        }
    });
}

/**
 * Crea la gráfica comparativa de métodos de integración
 */
function crearGraficaComparacion() {
    const ctx = document.getElementById('comparisonChart');
    if (!ctx) return;
    
    // Calcular con diferentes números de intervalos
    const intervalos = [6, 12, 24, 48];
    const resultados = {
        rectangulo: [],
        trapecio: [],
        simpson: []
    };
    
    intervalos.forEach(n => {
        let datosInterpolados;
        if (n !== 24) {
            const factor = n / 24;
            datosInterpolados = interpolarDatos(consumoValledupar, Math.ceil(1/factor));
            // Ajustar al número exacto de puntos
            const paso = Math.floor(datosInterpolados.length / n);
            datosInterpolados = datosInterpolados.filter((_, idx) => idx % paso === 0).slice(0, n + 1);
        } else {
            datosInterpolados = consumoValledupar;
        }
        
        const resultadosMetodos = compararMetodosIntegracion(datosInterpolados, 0, 24);
        resultados.rectangulo.push(resultadosMetodos.rectangulo.valor);
        resultados.trapecio.push(resultadosMetodos.trapecio.valor);
        if (resultadosMetodos.simpson.valor !== null) {
            resultados.simpson.push(resultadosMetodos.simpson.valor);
        } else {
            resultados.simpson.push(null);
        }
    });
    
    new Chart(ctx, {
        type: 'bar',
        data: {
            labels: intervalos.map(n => `n = ${n}`),
            datasets: [
                {
                    label: 'Rectángulo',
                    data: resultados.rectangulo,
                    backgroundColor: colores.cuaternario,
                    borderColor: colores.borde.cuaternario,
                    borderWidth: 2
                },
                {
                    label: 'Trapecio',
                    data: resultados.trapecio,
                    backgroundColor: colores.primario,
                    borderColor: colores.borde.primario,
                    borderWidth: 2
                },
                {
                    label: 'Simpson',
                    data: resultados.simpson,
                    backgroundColor: colores.terciario,
                    borderColor: colores.borde.terciario,
                    borderWidth: 2
                }
            ]
        },
        options: {
            ...configuracionComun,
            scales: {
                x: {
                    title: {
                        display: true,
                        text: 'Número de intervalos'
                    }
                },
                y: {
                    title: {
                        display: true,
                        text: 'Consumo total (kWh)'
                    }
                }
            },
            plugins: {
                title: {
                    display: true,
                    text: 'Comparación de Métodos de Integración'
                }
            }
        }
    });
}

/**
 * Actualiza las tablas de datos
 */
function actualizarTablaDatos() {
    const container = document.getElementById('dataTable');
    if (!container) return;
    
    let html = '<table class="data-table"><thead><tr><th>Hora</th><th>Consumo (kW)</th></tr></thead><tbody>';
    
    consumoValledupar.forEach((valor, idx) => {
        const hora = `${idx.toString().padStart(2, '0')}:00`;
        html += `<tr><td>${hora}</td><td>${valor}</td></tr>`;
    });
    
    html += '</tbody></table>';
    container.innerHTML = html;
}

/**
 * Actualiza los resultados de consumo total
 */
function actualizarConsumoTotal() {
    const container = document.getElementById('totalConsumption');
    if (!container) return;
    
    const resultados = compararMetodosIntegracion(consumoValledupar, 0, 24);
    const costo = calcularConsumoYCosto(resultados.trapecio.valor);
    
    const html = `
        <div class="total-box">
            <h4>Consumo Total Diario</h4>
            <p class="big-number">${resultados.trapecio.valor.toFixed(2)} kWh</p>
            <p>Método: Trapecio</p>
            <p class="cost">Costo estimado: $${costo.costo_pesos.toLocaleString('es-CO')} COP</p>
        </div>
    `;
    
    container.innerHTML = html;
}

/**
 * Actualiza la tabla de comparación de resultados
 */
function actualizarDatosComparacion() {
    const container = document.getElementById('comparisonData');
    if (!container) return;
    
    const resultados = compararMetodosIntegracion(consumoValledupar, 0, 24);
    
    // Calcular la diferencia respecto a Simpson (método más preciso)
    const referencia = resultados.simpson.valor || resultados.trapecio.valor;
    
    const html = `
        <div class="comparison-data">
            <h4>Resultados Numéricos</h4>
            <table class="results-table">
                <thead>
                    <tr>
                        <th>Método</th>
                        <th>Consumo Total (kWh)</th>
                        <th>Diferencia vs Simpson (%)</th>
                        <th>Costo Estimado (COP)</th>
                    </tr>
                </thead>
                <tbody>
                    <tr>
                        <td>Rectángulo</td>
                        <td>${resultados.rectangulo.valor.toFixed(2)}</td>
                        <td>${((Math.abs(resultados.rectangulo.valor - referencia) / referencia) * 100).toFixed(3)}%</td>
                        <td>$${(resultados.rectangulo.valor * 450).toLocaleString('es-CO')}</td>
                    </tr>
                    <tr>
                        <td>Trapecio</td>
                        <td>${resultados.trapecio.valor.toFixed(2)}</td>
                        <td>${((Math.abs(resultados.trapecio.valor - referencia) / referencia) * 100).toFixed(3)}%</td>
                        <td>$${(resultados.trapecio.valor * 450).toLocaleString('es-CO')}</td>
                    </tr>
                    <tr class="highlight-row">
                        <td>Simpson (Referencia)</td>
                        <td>${resultados.simpson.valor ? resultados.simpson.valor.toFixed(2) : 'N/A'}</td>
                        <td>0.000%</td>
                        <td>$${resultados.simpson.valor ? (resultados.simpson.valor * 450).toLocaleString('es-CO') : 'N/A'}</td>
                    </tr>
                </tbody>
            </table>
            <p class="note">* Tarifa de referencia: $450 COP por kWh</p>
        </div>
    `;
    
    container.innerHTML = html;
}

/**
 * Inicializa todas las visualizaciones
 */
function inicializarVisualizaciones() {
    // Esperar a que el DOM esté completamente cargado
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', () => {
            crearTodasLasGraficas();
        });
    } else {
        crearTodasLasGraficas();
    }
}

/**
 * Crea todas las gráficas
 */
function crearTodasLasGraficas() {
    try {
        crearGraficaDemo();
        crearGraficaConsumo();
        crearGraficaDerivadas();
        crearGraficaComparacion();
        actualizarTablaDatos();
        actualizarConsumoTotal();
        actualizarDatosComparacion();
    } catch (error) {
        console.error('Error al crear gráficas:', error);
    }
}

// Inicializar cuando se cargue el script
inicializarVisualizaciones();
