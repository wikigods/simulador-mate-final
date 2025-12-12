# Documentación de Cambios: Cuadro de Estimación y Control

Se ha añadido un "Cuadro de Estimación y Control" en todas las secciones de la aplicación LogiMatrix Suite. Este cuadro permite a los usuarios comparar los resultados obtenidos mediante métodos manuales con los resultados generados automáticamente por la suite.

## Descripción del Cambio

El cuadro incluye los siguientes indicadores:
*   **Tiempo de resolución:** Compara el tiempo manual (en minutos) con el tiempo de ejecución de la suite (en segundos). Calcula el ahorro de tiempo.
*   **Costo total resultado:** Compara el costo obtenido manualmente con el costo óptimo calculado por la suite. Muestra el ahorro económico o la diferencia.
*   **Errores detectados:** Permite registrar errores manuales y compararlos con la suite (generalmente 0 errores lógicos).

## Mejoras de Usabilidad: Datos Prellenados

Para facilitar las pruebas y la comparación, se han implementado las siguientes mejoras:
1.  **Generación de Datos de Prueba:** Al hacer clic en "Generar Matriz" (o cargar la sección de Pronóstico), el sistema ahora pre-llena los inputs con datos aleatorios válidos y realistas (costos, demandas, probabilidades, etc.).
2.  **Estimación Manual Automática:** El sistema calcula y pre-llena automáticamente una estimación del tiempo manual requerido basado en la complejidad del problema (tamaño de la matriz, número de nodos, etc.). Esto proporciona un punto de referencia inmediato.

## Antes y Después

### Antes
*   Las matrices aparecían vacías (placeholders), requiriendo que el usuario ingresara todos los datos uno por uno.
*   Los campos de "Método Manual" en el cuadro de estimación estaban vacíos.

### Después
*   **Matrices:** Aparecen llenas con datos de ejemplo al generarse.
*   **Cuadro de Estimación:**
    *   **Tiempo Manual:** Se pre-llena con un valor estimado (ej: 13.5 min para una matriz de transporte de 3x3).
    *   **Errores Manuales:** Se pre-llena con un valor por defecto (ej: 1).
    *   **Costo Manual:** Se deja vacío intencionalmente para que el usuario ingrese su cálculo, o se pone en 0 si no aplica pre-cálculo.

**Cuadro de Estimación y Control (Ejemplo Transporte)**

| Indicador | Método Manual | LogiMatrix Suite | Diferencia |
| :--- | :--- | :--- | :--- |
| Tiempo de resolución | `13.5` min | `0.002` seg | `809.99 seg (Ahorro)` |
| Costo total resultado | `[Vacío]` | `$1540.00` | `--` |
| Errores detectados | `1` | `0` | `1 (Evitados)` |

## Detalles por Módulo

*   **Transporte:** Tiempo estimado = `(Filas * Cols) * 1.5 min`. Datos aleatorios de costos (10-50).
*   **Asignación:** Tiempo estimado = `(N^2) * 0.5 min`. Datos aleatorios de costos (1-20).
*   **Rutas:** Tiempo estimado = `N * 3 min`. Conexiones aleatorias.
*   **Markov:** Tiempo estimado = `N * 5 min`. Probabilidades generadas aleatoriamente que suman 1.0 por fila.
*   **Pronóstico:** Tiempo estimado = `5 min`. Datos de ejemplo estáticos.

## Capturas de Pantalla (Simuladas)

*Debido a las limitaciones del entorno de texto, se describen las capturas.*

**Estado Inicial (Generado):**
El usuario define una matriz de 3x3 y presiona generar.
- La matriz se llena con números.
- El cuadro de estimación muestra "13.5 min" en Tiempo Manual.

**Estado Calculado:**
Al presionar "Calcular", aparecen los resultados de la Suite. La diferencia de tiempo se calcula automáticamente contra el valor predeterminado (o el editado por el usuario).
