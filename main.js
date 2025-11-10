// main.js - Funciones principales e interactividad de la página

/**
 * Calcula y muestra las derivadas para una hora específica
 */
function calculateDerivative() {
    const hour = parseInt(document.getElementById('hourSelect').value);
    const resultsDiv = document.getElementById('derivativeResults');
    
    if (!resultsDiv) return;
    
    const h = 1; // Paso de 1 hora
    const derivadas = calcularDerivadas(consumoValledupar, h);
    
    // Obtener los valores
    const adelante = derivadas.adelante[hour];
    const atras = derivadas.atras[hour];
    const central = derivadas.central[hour];
    
    // Generar HTML con los resultados
    let html = `
        <div class="derivative-results-box">
            <h5>Resultados para las ${hour}:00</h5>
            <p><strong>Consumo actual:</strong> ${consumoValledupar[hour]} kW</p>
            <hr>
    `;
    
    if (adelante !== null) {
        html += `
            <div class="result-item">
                <strong>Diferencia hacia adelante:</strong>
                <p class="formula">f'(${hour}) ≈ [f(${hour + 1}) - f(${hour})] / ${h}</p>
                <p class="formula">f'(${hour}) ≈ [${consumoValledupar[hour + 1]} - ${consumoValledupar[hour]}] / ${h}</p>
                <p class="result-value">f'(${hour}) ≈ ${adelante.toFixed(2)} kW/hora</p>
                <p class="interpretation">${interpretarDerivada(adelante)}</p>
            </div>
        `;
    }
    
    if (atras !== null) {
        html += `
            <div class="result-item">
                <strong>Diferencia hacia atrás:</strong>
                <p class="formula">f'(${hour}) ≈ [f(${hour}) - f(${hour - 1})] / ${h}</p>
                <p class="formula">f'(${hour}) ≈ [${consumoValledupar[hour]} - ${consumoValledupar[hour - 1]}] / ${h}</p>
                <p class="result-value">f'(${hour}) ≈ ${atras.toFixed(2)} kW/hora</p>
                <p class="interpretation">${interpretarDerivada(atras)}</p>
            </div>
        `;
    }
    
    if (central !== null) {
        html += `
            <div class="result-item highlight">
                <strong>Diferencia central (más precisa):</strong>
                <p class="formula">f'(${hour}) ≈ [f(${hour + 1}) - f(${hour - 1})] / ${2 * h}</p>
                <p class="formula">f'(${hour}) ≈ [${consumoValledupar[hour + 1]} - ${consumoValledupar[hour - 1]}] / ${2 * h}</p>
                <p class="result-value">f'(${hour}) ≈ ${central.toFixed(2)} kW/hora</p>
                <p class="interpretation">${interpretarDerivada(central)}</p>
            </div>
        `;
    }
    
    html += '</div>';
    resultsDiv.innerHTML = html;
}

/**
 * Interpreta el valor de una derivada
 */
function interpretarDerivada(valor) {
    if (valor > 100) {
        return '⚠️ Incremento muy rápido del consumo - Preparar capacidad adicional';
    } else if (valor > 50) {
        return '📈 Incremento significativo del consumo - Monitorear demanda';
    } else if (valor > 0) {
        return '↗️ Incremento moderado del consumo';
    } else if (valor > -50) {
        return '↘️ Reducción moderada del consumo';
    } else if (valor > -100) {
        return '📉 Reducción significativa del consumo';
    } else {
        return '✅ Reducción muy rápida del consumo - Hora valle';
    }
}

/**
 * Calcula y muestra las integrales con diferentes métodos
 */
function calculateIntegral() {
    const intervals = parseInt(document.getElementById('intervalsSelect').value);
    const resultsDiv = document.getElementById('integralResults');
    
    if (!resultsDiv) return;
    
    // Interpolar datos si es necesario
    let datosAUsar = consumoValledupar;
    if (intervals !== 24) {
        const factor = intervals / 24;
        datosAUsar = interpolarDatos(consumoValledupar, Math.ceil(1/factor));
        const paso = Math.floor(datosAUsar.length / intervals);
        datosAUsar = datosAUsar.filter((_, idx) => idx % paso === 0).slice(0, intervals + 1);
    }
    
    // Calcular con todos los métodos
    const resultados = compararMetodosIntegracion(datosAUsar, 0, 24);
    
    // Generar HTML
    let html = `
        <div class="integral-results-box">
            <h5>Resultados con ${intervals} intervalos</h5>
            <p>Paso h = ${(24 / intervals).toFixed(2)} horas</p>
            <hr>
    `;
    
    // Método del Rectángulo
    html += `
        <div class="result-item">
            <strong>Método del Rectángulo:</strong>
            <p class="formula">∫₀²⁴ C(t)dt ≈ h × Σf(xᵢ)</p>
            <p class="result-value">${resultados.rectangulo.valor.toFixed(2)} kWh</p>
            <p class="cost">Costo: $${(resultados.rectangulo.valor * 450).toLocaleString('es-CO')} COP</p>
        </div>
    `;
    
    // Método del Trapecio
    html += `
        <div class="result-item highlight">
            <strong>Método del Trapecio:</strong>
            <p class="formula">∫₀²⁴ C(t)dt ≈ (h/2) × [f(x₀) + 2Σf(xᵢ) + f(xₙ)]</p>
            <p class="result-value">${resultados.trapecio.valor.toFixed(2)} kWh</p>
            <p class="cost">Costo: $${(resultados.trapecio.valor * 450).toLocaleString('es-CO')} COP</p>
        </div>
    `;
    
    // Método de Simpson
    if (resultados.simpson.valor !== null) {
        html += `
            <div class="result-item highlight">
                <strong>Método de Simpson (más preciso):</strong>
                <p class="formula">∫₀²⁴ C(t)dt ≈ (h/3) × [f(x₀) + 4Σf(xᵢ) + 2Σf(xᵢ) + f(xₙ)]</p>
                <p class="result-value">${resultados.simpson.valor.toFixed(2)} kWh</p>
                <p class="cost">Costo: $${(resultados.simpson.valor * 450).toLocaleString('es-CO')} COP</p>
            </div>
        `;
    } else {
        html += `
            <div class="result-item error">
                <strong>Método de Simpson:</strong>
                <p>${resultados.simpson.error}</p>
            </div>
        `;
    }
    
    // Comparación
    const referencia = resultados.simpson.valor || resultados.trapecio.valor;
    const diferenciaRectangulo = Math.abs(resultados.rectangulo.valor - referencia);
    const diferenciaTrapecio = Math.abs(resultados.trapecio.valor - referencia);
    
    html += `
        <hr>
        <div class="comparison-note">
            <h5>Análisis de Precisión:</h5>
            <p>• Diferencia Rectángulo vs Referencia: ${diferenciaRectangulo.toFixed(2)} kWh (${((diferenciaRectangulo/referencia)*100).toFixed(2)}%)</p>
            <p>• Diferencia Trapecio vs Referencia: ${diferenciaTrapecio.toFixed(2)} kWh (${((diferenciaTrapecio/referencia)*100).toFixed(2)}%)</p>
            <p><strong>Recomendación:</strong> ${intervals >= 24 ? 'Precisión óptima alcanzada' : 'Considere aumentar el número de intervalos para mayor precisión'}</p>
        </div>
    `;
    
    html += '</div>';
    resultsDiv.innerHTML = html;
}

/**
 * Maneja el scroll suave para la navegación
 */
function setupSmoothScroll() {
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            e.preventDefault();
            const target = document.querySelector(this.getAttribute('href'));
            if (target) {
                target.scrollIntoView({
                    behavior: 'smooth',
                    block: 'start'
                });
            }
        });
    });
}

/**
 * Agrega efecto de resaltado a la navegación activa
 */
function setupActiveNav() {
    const sections = document.querySelectorAll('.section');
    const navLinks = document.querySelectorAll('.nav-menu a');
    
    window.addEventListener('scroll', () => {
        let current = '';
        
        sections.forEach(section => {
            const sectionTop = section.offsetTop;
            const sectionHeight = section.clientHeight;
            if (pageYOffset >= sectionTop - 200) {
                current = section.getAttribute('id');
            }
        });
        
        navLinks.forEach(link => {
            link.classList.remove('active');
            if (link.getAttribute('href') === `#${current}`) {
                link.classList.add('active');
            }
        });
    });
}

/**
 * Genera análisis automático del consumo
 */
function generarAnalisisAutomatico() {
    const analisis = analizarPatronConsumo(consumoValledupar);
    
    console.log('=== ANÁLISIS DEL CONSUMO ENERGÉTICO DE VALLEDUPAR ===');
    console.log('\nEstadísticas Generales:');
    console.log(`- Consumo promedio: ${analisis.estadisticas.promedio.toFixed(2)} kW`);
    console.log(`- Consumo máximo: ${analisis.estadisticas.maximo} kW`);
    console.log(`- Consumo mínimo: ${analisis.estadisticas.minimo} kW`);
    console.log(`- Rango: ${analisis.estadisticas.rango} kW`);
    console.log(`- Desviación estándar: ${analisis.estadisticas.desviacion_estandar.toFixed(2)} kW`);
    console.log(`- Variabilidad: ${analisis.variabilidad_porcentual.toFixed(2)}%`);
    
    console.log('\nPicos de Consumo:');
    analisis.picos.forEach(pico => {
        console.log(`- ${pico.hora}: ${pico.valor} kW`);
    });
    
    console.log('\nValles de Consumo:');
    analisis.valles.forEach(valle => {
        console.log(`- ${valle.hora}: ${valle.valor} kW`);
    });
    
    console.log('\nTasas de Cambio Críticas:');
    analisis.tasas_cambio_criticas.forEach((tasa, idx) => {
        if (tasa.valor !== null) {
            console.log(`${idx + 1}. Hora ${tasa.hora}:00 - ${tasa.valor.toFixed(2)} kW/hora`);
        }
    });
    
    console.log('\nRecomendaciones:');
    analisis.recomendaciones.forEach((rec, idx) => {
        console.log(`${idx + 1}. ${rec}`);
    });
    
    console.log('\n=== FIN DEL ANÁLISIS ===');
    
    return analisis;
}

/**
 * Exporta los resultados a un formato descargable
 */
function exportarResultados() {
    const resultados = compararMetodosIntegracion(consumoValledupar, 0, 24);
    const derivadas = calcularDerivadas(consumoValledupar);
    const analisis = analizarPatronConsumo(consumoValledupar);
    
    const reporte = {
        fecha_generacion: new Date().toISOString(),
        ciudad: 'Valledupar',
        periodo: '24 horas',
        consumo_diario: {
            rectangulo: resultados.rectangulo.valor,
            trapecio: resultados.trapecio.valor,
            simpson: resultados.simpson.valor
        },
        estadisticas: analisis.estadisticas,
        picos: analisis.picos,
        valles: analisis.valles,
        recomendaciones: analisis.recomendaciones
    };
    
    return reporte;
}

/**
 * Crea una animación de carga
 */
function mostrarCargando(elemento) {
    if (!elemento) return;
    elemento.innerHTML = '<div class="loading">Calculando...</div>';
}

/**
 * Valida los datos de entrada
 */
function validarDatos(datos) {
    if (!Array.isArray(datos)) return false;
    if (datos.length === 0) return false;
    if (datos.some(val => typeof val !== 'number' || isNaN(val))) return false;
    return true;
}

/**
 * Maneja errores de cálculo
 */
function manejarError(error, contexto = 'operación') {
    console.error(`Error en ${contexto}:`, error);
    return {
        error: true,
        mensaje: error.message,
        contexto: contexto
    };
}

/**
 * Formatea números para mostrar
 */
function formatearNumero(numero, decimales = 2) {
    return numero.toFixed(decimales).toLocaleString('es-CO');
}

/**
 * Inicialización de la página
 */
function inicializarPagina() {
    console.log('Iniciando página de Métodos Numéricos...');
    
    // Configurar navegación suave
    setupSmoothScroll();
    
    // Configurar navegación activa
    setupActiveNav();
    
    // Generar análisis automático
    const analisis = generarAnalisisAutomatico();
    
    // Validar datos
    if (!validarDatos(consumoValledupar)) {
        console.error('Error: Datos de consumo inválidos');
        return;
    }
    
    console.log('Página inicializada correctamente');
    console.log('Use las funciones calculateDerivative() y calculateIntegral() para interactuar');
}

/**
 * Muestra información adicional sobre un método
 */
function mostrarInfoMetodo(metodo) {
    const info = {
        'trapecio': {
            nombre: 'Regla del Trapecio',
            descripcion: 'Aproxima el área bajo la curva usando trapecios',
            error: 'O(h²)',
            aplicacion: 'Ideal para funciones con variación moderada'
        },
        'simpson': {
            nombre: 'Regla de Simpson',
            descripcion: 'Aproxima el área usando parábolas',
            error: 'O(h⁴)',
            aplicacion: 'Más preciso, requiere número par de intervalos'
        },
        'rectangulo': {
            nombre: 'Regla del Rectángulo',
            descripcion: 'Aproxima el área usando rectángulos',
            error: 'O(h)',
            aplicacion: 'Método más simple, menor precisión'
        }
    };
    
    return info[metodo] || null;
}

// Event Listeners
document.addEventListener('DOMContentLoaded', () => {
    inicializarPagina();
    
    // Hacer las funciones globales disponibles
    window.calculateDerivative = calculateDerivative;
    window.calculateIntegral = calculateIntegral;
    window.exportarResultados = exportarResultados;
});

// Mensaje de bienvenida
console.log('%c🎓 Proyecto de Métodos Numéricos', 'font-size: 20px; font-weight: bold; color: #42A5F5;');
console.log('%cAplicación de Derivadas Finitas e Integración Numérica', 'font-size: 14px; color: #666;');
console.log('%cCaso de Estudio: Consumo Energético en Valledupar', 'font-size: 14px; color: #666;');
console.log('\n📊 Los resultados del análisis se han generado automáticamente.');
console.log('💡 Use calculateDerivative() y calculateIntegral() para explorar los cálculos interactivos.');
