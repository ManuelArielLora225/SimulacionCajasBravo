// Cálculos de teoría de colas M/M/k (una fila compartida y k cajas).
// Con k = 1 es igual al modelo M/M/1 de la hoja a mano.

export const fmt = (n, d = 2) =>
  typeof n === 'number' && isFinite(n) ? n.toFixed(d) : '—';

// Devuelve los indicadores del modelo para k cajas.
export function indicadores(lambda, mu, k) {
  const a = lambda / mu; // carga: cuántas cajas de trabajo llegan
  const rho = a / k; // uso de cada caja
  if (!(rho < 1)) return { k, a, rho, estable: false };

  // suma = Σ aⁿ/n! para n = 0 … k-1
  let suma = 0;
  let termino = 1;
  for (let n = 0; n < k; n++) {
    if (n > 0) termino = (termino * a) / n;
    suma += termino;
  }
  const terminoK = (termino * a) / k; // aᵏ/k!
  const p0 = 1 / (suma + terminoK / (1 - rho));
  const lq = (p0 * terminoK * rho) / Math.pow(1 - rho, 2);
  const wq = lq / lambda; // minutos
  return { k, a, rho, estable: true, p0, lq, wq, w: wq + 1 / mu, l: lq + a };
}

// Tabla de costo en tiempo para k = 1 … maxK.
export function calcularEscenarios(lambda, mu, maxK, meta) {
  const filas = [];
  for (let k = 1; k <= maxK; k++) {
    const ind = indicadores(lambda, mu, k);
    filas.push({
      ...ind,
      horasCajeros: k,
      ct: ind.estable ? k + ind.lq : null,
      cumple: ind.estable && ind.wq <= meta,
    });
  }
  const estables = filas.filter((f) => f.estable);
  const minCT = estables.length ? Math.min(...estables.map((f) => f.ct)) : null;
  const mejor = estables.find((f) => f.ct === minCT) || null;
  const primeraQueCumple = filas.find((f) => f.cumple) || null;
  return { filas, mejor, primeraQueCumple, minCT };
}

// Tabla "qué se gana al agregar una caja".
export function calcularAhorros(filas) {
  const pasos = [];
  for (let i = 0; i < filas.length - 1; i++) {
    const a = filas[i];
    const b = filas[i + 1];
    let ahorro = null;
    let conviene;
    if (a.estable && b.estable) {
      ahorro = a.lq - b.lq;
      conviene = ahorro > 1 ? 'si' : 'no';
    } else if (!a.estable && b.estable) {
      conviene = 'necesaria'; // con menos cajas la fila crece sin límite
    } else {
      conviene = 'no-calculable';
    }
    pasos.push({ de: a.k, a: b.k, lqAntes: a.lq, lqDespues: b.lq, ahorro, agregadas: 1, conviene });
  }
  return pasos;
}

// Decisión final: el mínimo tiempo total, siempre que cumpla la meta.
export function elegirRecomendada({ mejor, primeraQueCumple }) {
  if (!mejor && !primeraQueCumple) return { escenario: null, motivo: 'ninguna' };
  if (mejor && mejor.cumple) return { escenario: mejor, motivo: 'minimo-y-meta' };
  if (primeraQueCumple) return { escenario: primeraQueCumple, motivo: 'solo-meta' };
  return { escenario: mejor, motivo: 'solo-minimo' };
}

// Una fila por caja: los clientes se reparten en partes iguales entre las k cajas
// y cada caja funciona como un M/M/1 con λ ÷ k. Lq se da como suma de todas las filas.
export function filaPorCaja(lambda, mu, k) {
  const ind = indicadores(lambda / k, mu, 1);
  if (!ind.estable) return { k, estable: false, rho: ind.rho };
  return { k, estable: true, rho: ind.rho, lqPorFila: ind.lq, lq: ind.lq * k, wq: ind.wq };
}
