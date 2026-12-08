import React from 'react';
import { Seccion, Tarjeta, Tabla, Nota, Lista } from './ui';
import { RESUMEN, META_ESPERA } from './datosBravo';
import { indicadores, fmt } from './colas';

export default function ModeloIO() {
  const c = RESUMEN[0];
  const m1 = indicadores(c.lambda, c.mu, 1);
  const m2 = indicadores(c.lambda, c.mu, 2);
  const ok = (v) => (v ? <span className="pr-si">Se cumple</span> : <span className="pr-no">No se cumple</span>);

  return (
    <Seccion
      numero="4"
      titulo="Modelo de Investigación de Operaciones"
      intro="Teoría de colas: M/M/1 para una caja y M/M/k para varias cajas con una sola fila. Valores de ejemplo con los datos de la Caja 22."
    >
      <Tarjeta titulo="Supuestos del modelo">
        <Lista
          items={[
            'Los clientes llegan al azar, según una distribución de Poisson (M).',
            'El tiempo de atención varía al azar, según una distribución exponencial (M).',
            'Hay k cajeros (1 en M/M/1, k en M/M/k) y una población de clientes que se considera sin límite.',
            'Se atiende por orden de llegada: el primero que llega es el primero que se atiende (FIFO).',
          ]}
        />
      </Tarjeta>

      <Tarjeta titulo="Parámetros (datos que entran al modelo)">
        <Tabla
          centrar={false}
          cols={['Símbolo', 'Qué es', 'Cómo se obtiene', 'Valor en la Caja 22']}
          filas={[
            ['λ', 'Clientes que llegan por minuto', 'Total de llegadas ÷ tiempo de observación', `${c.totalLlegadas} ÷ 90 = ${fmt(c.lambda, 4)}`],
            ['μ', 'Clientes que atiende una caja por minuto', '1 ÷ tiempo promedio de atención', `1 ÷ ${fmt(c.tsMin, 2)} = ${fmt(c.mu, 4)}`],
            ['k', 'Cantidad de cajas abiertas', 'Es la decisión: se prueba 1, 2, 3…', 'Entre 1 y 23'],
            ['Meta', 'Espera máxima aceptable', 'Propuesta del equipo', `${META_ESPERA} min`],
          ]}
        />
      </Tarjeta>

      <Tarjeta titulo="Variables (lo que calcula el modelo)">
        <Tabla
          centrar={false}
          cols={['Símbolo', 'Qué es', 'Fórmula', 'Valor con k = 1']}
          filas={[
            ['ρ', 'Uso de cada caja', 'λ ÷ (k × μ)', `${fmt(m1.rho * 100, 2)} %`],
            ['P₀', 'Probabilidad de que no haya nadie', '1 − ρ (si k = 1)', `${fmt(m1.p0, 4)}`],
            ['Lq', 'Personas esperando en la fila', 'ρ² ÷ (1 − ρ) (si k = 1)', `${fmt(m1.lq)} personas`],
            ['L', 'Personas en el sistema (fila + caja)', 'Lq + λ ÷ μ', `${fmt(m1.l)} personas`],
            ['Wq', 'Minutos que espera cada cliente en la fila', 'Lq ÷ λ', `${fmt(m1.wq)} min`],
            ['W', 'Minutos que pasa cada cliente en el sistema', 'Wq + 1 ÷ μ', `${fmt(m1.w)} min`],
          ]}
        />
      </Tarjeta>

      <div className="pr-grid pr-grid-2">
        <Tarjeta titulo="Ecuaciones M/M/1 (una caja, una fila)">
          <ul className="pr-formulas">
            <li>P₀ = 1 − λ ÷ μ</li>
            <li>ρ = λ ÷ μ</li>
            <li>Lq = λ² ÷ [ μ (μ − λ) ]</li>
            <li>Wq = λ ÷ [ μ (μ − λ) ]</li>
            <li>L = λ ÷ (μ − λ)</li>
            <li>W = 1 ÷ (μ − λ)</li>
          </ul>
        </Tarjeta>
        <Tarjeta titulo="Ecuaciones M/M/k (k cajas, una sola fila)">
          <ul className="pr-formulas">
            <li>a = λ ÷ μ · ρ = a ÷ k</li>
            <li>P₀ = 1 ÷ [ Σ (aⁿ ÷ n!) para n = 0 … k−1 + (aᵏ ÷ k!) × 1 ÷ (1 − ρ) ]</li>
            <li>Lq = P₀ × aᵏ × ρ ÷ [ k! × (1 − ρ)² ]</li>
            <li>Wq = Lq ÷ λ</li>
            <li>W = Wq + 1 ÷ μ</li>
          </ul>
        </Tarjeta>
      </div>

      <Tarjeta titulo="Restricciones">
        <Tabla
          centrar={false}
          cols={['Restricción', 'Qué significa', 'Comprobación con los datos de Bravo']}
          filas={[
            ['ρ < 1 (cada caja)', 'La caja debe poder atender a los que llegan', <>ρ = {fmt(m1.rho, 4)} con 1 caja · {ok(m1.rho < 1)}</>],
            ['λ < k × μ (varias cajas)', 'La capacidad conjunta debe superar a las llegadas', <>{fmt(c.lambda, 4)} &lt; {fmt(2 * c.mu, 4)} con 2 cajas · {ok(c.lambda < 2 * c.mu)}</>],
            ['k ≤ 23', 'No se pueden abrir más cajas de las que existen', <>k = 2 · {ok(2 <= 23)}</>],
            [`Wq ≤ ${META_ESPERA} min`, 'Meta de espera', <>1 caja: {fmt(m1.wq)} min · {ok(m1.wq <= META_ESPERA)}; 2 cajas: {fmt(m2.wq)} min · {ok(m2.wq <= META_ESPERA)}</>],
            ['Orden FIFO', 'Se atiende por orden de llegada', 'Es una regla del sistema'],
          ]}
        />
      </Tarjeta>

      <Tarjeta titulo="Función objetivo" clase="pr-destacada">
        <p className="pr-formula-grande">Minimizar CT = k + Lq</p>
        <Lista
          items={[
            'k = horas de cajero. Cada caja abierta aporta 1 hora de cajero por cada hora de atención.',
            'Lq = horas de espera de clientes. Si hay Lq personas esperando, se pierden Lq horas de clientes por hora de atención.',
            'Supuesto: una hora de espera de un cliente vale lo mismo que una hora de un cajero.',
          ]}
        />
        <Nota>
          En la formulación matemática la función general es Z = N × Wq + k × T_ocioso. Para la decisión se usó la versión en horas, CT = k + Lq, porque permite comparar cajas y espera en la misma unidad y sin dinero.
        </Nota>
      </Tarjeta>

      <Tarjeta titulo="Lógica de la simulación">
        <ol className="pr-pasos pr-pasos-vertical">
          {[
            'Se generan las llegadas de clientes al azar, con una tasa λ.',
            'A cada cliente se le asigna un tiempo de atención al azar, con una tasa μ.',
            'Si hay una caja libre, el cliente empieza a ser atendido. Si no, se pone en la fila.',
            'Cuando una caja termina, toma al primero de la fila (el que llegó antes).',
            'Se registran la espera de cada cliente, el largo de la fila y el uso de las cajas.',
            'Se repite durante mucho tiempo simulado y se calculan los promedios.',
            'Se comparan una sola fila para todas las cajas y una fila por caja.',
          ].map((t) => (
            <li key={t}>{t}</li>
          ))}
        </ol>
      </Tarjeta>
    </Seccion>
  );
}
