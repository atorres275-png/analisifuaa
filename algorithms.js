// algorithms.js - Algoritmos personalizados para métodos numéricos

/**
 * Datos simulados de consumo energético en Valledupar (kW)
 * Representan el consumo promedio por hora durante un día típico
 */
const consumoValledupar = [
    920,   // 0:00 - Madrugada, consumo bajo
    850,   // 1:00
    800,   // 2:00 - Mínimo consumo
    820,   // 3:00
    850,   // 4:00
    900,   // 5:00 - Comienza a aumentar
    1100,  // 6:00 - Inicio de actividades
    1350,  // 7:00 - Aumenta rápidamente
    1500,  // 8:00
    1600,  // 9:00
    1700,  // 10:00
    1850,  // 11:00
    2000,  // 12:00 - Pico del mediodía (calor + actividades)
    1950,  // 13:00
    1900,  // 14:00
    1800,  // 15:00
    1750,  // 16:00
    1850,  // 17:00 - Comienza segundo pico
    1950,  // 18:00 - Pico de la tarde
    2000,  // 19:00 - Máximo pico nocturno
    1900,  // 20:00
    1650,  // 21:00
    1400,  // 22:00 - Disminuye
    1150   // 23:00
];

/**
 * Calcula las derivadas finitas usando tres métodos diferentes
 * @param {Array<number>} datos - Array de valores de consumo
 * @param {number} h - Tamaño del paso (en horas)
 * @returns {Object} Objeto con las derivadas calculadas
 */
function calcularDerivadas(datos, h = 1) {
    const derivadas = {
        adelante: [],
        atras: [],
        central: []
    };
    
    for (let i = 0; i < datos.length; i++) {
        // Diferencia hacia adelante: f'(x) ≈ [f(x+h) - f(x)] / h
        if (i < datos.length - 1) {
            derivadas.adelante[i] = (datos[i + 1] - datos[i]) / h;
        } else {
            derivadas.adelante[i] = null; // No se puede calcular en el último punto
        }
        
        // Diferencia hacia atrás: f'(x) ≈ [f(x) - f(x-h)] / h
        if (i > 0) {
            derivadas.atras[i] = (datos[i] - datos[i - 1]) / h;
        } else {
            derivadas.atras[i] = null; // No se puede calcular en el primer punto
        }
        
        // Diferencia central: f'(x) ≈ [f(x+h) - f(x-h)] / 2h
        if (i > 0 && i < datos.length - 1) {
            derivadas.central[i] = (datos[i + 1] - datos[i - 1]) / (2 * h);
        } else {
            derivadas.central[i] = null; // No se puede calcular en los extremos
        }
    }
    
    return derivadas;
}

/**
 * Implementa la regla del trapecio para integración numérica
 * @param {Array<number>} datos - Array de valores de la función
 * @param {number} a - Límite inferior de integración
 * @param {number} b - Límite superior de integración
 * @returns {Object} Valor de la integral y error estimado
 */
function reglaTrapecio(datos, a, b) {
    const n = datos.length - 1;
    const h = (b - a) / n;
    
    // Suma de los extremos
    let suma = datos[0] + datos[n];
    
    // Suma de los puntos intermedios multiplicados por 2
    for (let i = 1; i < n; i++) {
        suma += 2 * datos[i];
    }
    
    const integral = (h / 2) * suma;
    
    // Estimación del error: O(h²)
    const errorEstimado = Math.pow(h, 2) * n;
    
    return {
        valor: integral,
        error_estimado: errorEstimado,
        metodo: 'Trapecio'
    };
}

/**
 * Implementa la regla de Simpson 1/3 para integración numérica
 * @param {Array<number>} datos - Array de valores de la función
 * @param {number} a - Límite inferior de integración
 * @param {number} b - Límite superior de integración
 * @returns {Object} Valor de la integral y error estimado
 */
function reglaSimpson(datos, a, b) {
    const n = datos.length - 1;
    
    // Verificar que n sea par
    if (n % 2 !== 0) {
        throw new Error('La regla de Simpson requiere un número par de intervalos');
    }
    
    const h = (b - a) / n;
    
    // Suma de los extremos
    let suma = datos[0] + datos[n];
    
    // Suma de los puntos impares (multiplicados por 4) y pares (multiplicados por 2)
    for (let i = 1; i < n; i++) {
        if (i % 2 === 1) {
            suma += 4 * datos[i]; // Índices impares
        } else {
            suma += 2 * datos[i]; // Índices pares
        }
    }
    
    const integral = (h / 3) * suma;
    
    // Estimación del error: O(h⁴)
    const errorEstimado = Math.pow(h, 4) * n;
    
    return {
        valor: integral,
        error_estimado: errorEstimado,
        metodo: 'Simpson'
    };
}

/**
 * Implementa la regla del rectángulo (punto medio) para integración numérica
 * @param {Array<number>} datos - Array de valores de la función
 * @param {number} a - Límite inferior de integración
 * @param {number} b - Límite superior de integración
 * @returns {Object} Valor de la integral y error estimado
 */
function reglaRectangulo(datos, a, b) {
    const n = datos.length;
    const h = (b - a) / n;
    
    // Suma todos los valores
    let suma = 0;
    for (let i = 0; i < n; i++) {
        suma += datos[i];
    }
    
    const integral = h * suma;
    
    // Estimación del error: O(h)
    const errorEstimado = h * n;
    
    return {
        valor: integral,
        error_estimado: errorEstimado,
        metodo: 'Rectángulo'
    };
}

/**
 * Calcula la integral usando múltiples métodos y compara resultados
 * @param {Array<number>} datos - Array de valores de la función
 * @param {number} a - Límite inferior
 * @param {number} b - Límite superior
 * @returns {Object} Resultados de todos los métodos
 */
function compararMetodosIntegracion(datos, a, b) {
    const resultados = {
        rectangulo: reglaRectangulo(datos, a, b),
        trapecio: reglaTrapecio(datos, a, b),
        simpson: null
    };
    
    // Intentar calcular con Simpson si es posible
    try {
        resultados.simpson = reglaSimpson(datos, a, b);
    } catch (error) {
        resultados.simpson = {
            valor: null,
            error_estimado: null,
            metodo: 'Simpson',
            error: error.message
        };
    }
    
    return resultados;
}

/**
 * Interpola datos para obtener más puntos si es necesario
 * @param {Array<number>} datos - Array de valores originales
 * @param {number} factor - Factor de interpolación
 * @returns {Array<number>} Array interpolado
 */
function interpolarDatos(datos, factor) {
    const resultado = [];
    
    for (let i = 0; i < datos.length - 1; i++) {
        resultado.push(datos[i]);
        
        // Interpolación lineal entre puntos
        const diferencia = datos[i + 1] - datos[i];
        for (let j = 1; j < factor; j++) {
            const valorInterpolado = datos[i] + (diferencia * j / factor);
            resultado.push(valorInterpolado);
        }
    }
    
    resultado.push(datos[datos.length - 1]);
    
    return resultado;
}

/**
 * Calcula estadísticas básicas de un conjunto de datos
 * @param {Array<number>} datos - Array de valores
 * @returns {Object} Estadísticas calculadas
 */
function calcularEstadisticas(datos) {
    const suma = datos.reduce((acc, val) => acc + val, 0);
    const promedio = suma / datos.length;
    
    const maximo = Math.max(...datos);
    const minimo = Math.min(...datos);
    
    // Desviación estándar
    const varianza = datos.reduce((acc, val) => acc + Math.pow(val - promedio, 2), 0) / datos.length;
    const desviacionEstandar = Math.sqrt(varianza);
    
    return {
        promedio: promedio,
        maximo: maximo,
        minimo: minimo,
        rango: maximo - minimo,
        desviacion_estandar: desviacionEstandar,
        suma: suma
    };
}

/**
 * Encuentra los picos (máximos locales) en los datos
 * @param {Array<number>} datos - Array de valores
 * @returns {Array<Object>} Array de objetos con índice y valor de cada pico
 */
function encontrarPicos(datos) {
    const picos = [];
    
    for (let i = 1; i < datos.length - 1; i++) {
        if (datos[i] > datos[i - 1] && datos[i] > datos[i + 1]) {
            picos.push({
                indice: i,
                valor: datos[i],
                hora: `${i}:00`
            });
        }
    }
    
    return picos;
}

/**
 * Encuentra los valles (mínimos locales) en los datos
 * @param {Array<number>} datos - Array de valores
 * @returns {Array<Object>} Array de objetos con índice y valor de cada valle
 */
function encontrarValles(datos) {
    const valles = [];
    
    for (let i = 1; i < datos.length - 1; i++) {
        if (datos[i] < datos[i - 1] && datos[i] < datos[i + 1]) {
            valles.push({
                indice: i,
                valor: datos[i],
                hora: `${i}:00`
            });
        }
    }
    
    return valles;
}

/**
 * Calcula el consumo total y el costo estimado
 * @param {number} integralValor - Valor de la integral calculada
 * @param {number} tarifaPorKWh - Tarifa en pesos por kWh
 * @returns {Object} Consumo total y costo estimado
 */
function calcularConsumoYCosto(integralValor, tarifaPorKWh = 450) {
    return {
        consumo_kwh: integralValor,
        costo_pesos: integralValor * tarifaPorKWh,
        tarifa_utilizada: tarifaPorKWh
    };
}

/**
 * Analiza el patrón de consumo y genera recomendaciones
 * @param {Array<number>} datos - Array de valores de consumo
 * @returns {Object} Análisis y recomendaciones
 */
function analizarPatronConsumo(datos) {
    const estadisticas = calcularEstadisticas(datos);
    const picos = encontrarPicos(datos);
    const valles = encontrarValles(datos);
    const derivadas = calcularDerivadas(datos);
    
    // Encontrar las tasas de cambio más altas
    const tasasCambio = derivadas.central
        .map((val, idx) => ({ valor: val, hora: idx }))
        .filter(item => item.valor !== null)
        .sort((a, b) => Math.abs(b.valor) - Math.abs(a.valor))
        .slice(0, 5);
    
    const recomendaciones = [];
    
    // Generar recomendaciones basadas en el análisis
    if (picos.length > 2) {
        recomendaciones.push(
            `Se detectaron ${picos.length} picos de consumo. Considere implementar tarifas diferenciadas.`
        );
    }
    
    const variabilidad = (estadisticas.desviacion_estandar / estadisticas.promedio) * 100;
    if (variabilidad > 30) {
        recomendaciones.push(
            `Alta variabilidad en el consumo (${variabilidad.toFixed(1)}%). Se recomienda analizar patrones de uso.`
        );
    }
    
    return {
        estadisticas: estadisticas,
        picos: picos,
        valles: valles,
        tasas_cambio_criticas: tasasCambio,
        recomendaciones: recomendaciones,
        variabilidad_porcentual: variabilidad
    };
}

// Exportar funciones para uso en otros archivos
if (typeof module !== 'undefined' && module.exports) {
    module.exports = {
        consumoValledupar,
        calcularDerivadas,
        reglaTrapecio,
        reglaSimpson,
        reglaRectangulo,
        compararMetodosIntegracion,
        interpolarDatos,
        calcularEstadisticas,
        encontrarPicos,
        encontrarValles,
        calcularConsumoYCosto,
        analizarPatronConsumo
    };
}
