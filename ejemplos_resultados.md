# Ejemplos de Resultados - LogiMatrix Suite

A continuación se presentan tres casos de estudio resueltos utilizando la herramienta LogiMatrix Suite.

## Caso 1: Matriz de Transporte (3x3) - Pequeña Escala

Este caso simula un problema de distribución con 3 plantas (orígenes) y 3 clientes (destinos). El objetivo es minimizar el costo total de envío satisfaciendo la demanda de los clientes con la oferta disponible.

### Datos de Entrada
*   **Oferta (Plantas):** [20, 30, 25] (Total: 75)
*   **Demanda (Clientes):** [15, 35, 25] (Total: 75)
*   **Costos Unitarios:**
    *   Planta 1 -> C1: $8, C2: $6, C3: $10
    *   Planta 2 -> C1: $9, C2: $12, C3: $13
    *   Planta 3 -> C1: $14, C2: $9, C3: $16

### Resultado
La herramienta calcula la asignación óptima utilizando el método de Costo Mínimo.

![Resultado Caso 1](./caso1_transporte.png)

---

## Caso 2: Matriz de Asignación (5x5) - Mediana Escala

Este escenario representa la asignación óptima de 5 trabajadores a 5 tareas específicas, donde cada trabajador tiene un costo diferente para realizar cada tarea. El objetivo es minimizar el costo total.

### Datos de Entrada
Matriz de costos (Trabajadores vs Tareas):

| | T1 | T2 | T3 | T4 | T5 |
|---|---|---|---|---|---|
| **W1** | 10 | 5 | 13 | 15 | 16 |
| **W2** | 3 | 9 | 18 | 13 | 6 |
| **W3** | 10 | 7 | 2 | 2 | 2 |
| **W4** | 7 | 11 | 9 | 7 | 12 |
| **W5** | 7 | 9 | 10 | 4 | 12 |

### Resultado
El sistema identifica la combinación única de trabajador-tarea que resulta en el menor costo acumulado.

![Resultado Caso 2](./caso2_asignacion.png)

---

## Caso 3: Optimización de Rutas (6 Nodos) - Escala Logística

Este caso modela una red logística de 6 nodos (por ejemplo, centros de distribución o ciudades) conectados por rutas con distancias específicas. Se utiliza el algoritmo de Floyd-Warshall para encontrar las rutas más cortas entre todos los pares de nodos.

### Datos de Entrada (Grafo Conexo)
Distancias principales (bidireccionales):
*   1-2: 7 km
*   1-3: 9 km
*   1-6: 14 km
*   2-3: 10 km
*   2-4: 15 km
*   3-4: 11 km
*   3-6: 2 km
*   4-5: 6 km
*   5-6: 9 km

*Nota: Las conexiones no directas se marcan como "INF".*

### Resultado
La matriz resultante muestra la distancia mínima posible para viajar desde cualquier nodo origen a cualquier nodo destino, considerando todas las rutas intermedias posibles.

![Resultado Caso 3](./caso3_rutas.png)
