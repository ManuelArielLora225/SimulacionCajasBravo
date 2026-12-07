// Motor de la simulación: llegadas al azar (Poisson) y atención al azar
// (exponencial). El tiempo se mide en minutos.

const exp = (media) => -Math.log(1 - Math.random()) * media;

export function crearSim(k, modo) {
  return {
    k,
    modo, // 'unica' = una sola fila · 'porCaja' = una fila por caja
    t: 0,
    contador: 0,
    nextLlegada: null,
    colas: modo === 'unica' ? [[]] : Array.from({ length: k }, () => []),
    cajas: Array.from({ length: k }, () => null),
    st: { llegadas: 0, atendidos: 0, iniciados: 0, sumaEspera: 0, areaFila: 0, areaOcupadas: 0 },
  };
}

function iniciar(sim, j, cliente, mu) {
  const espera = sim.t - cliente.llegada;
  sim.st.iniciados += 1;
  sim.st.sumaEspera += espera;
  sim.cajas[j] = { cliente, inicio: sim.t, fin: sim.t + exp(1 / mu), espera };
}

function integrar(sim, d) {
  if (d <= 0) return;
  let enFila = 0;
  sim.colas.forEach((q) => (enFila += q.length));
  let ocupadas = 0;
  sim.cajas.forEach((c) => c && (ocupadas += 1));
  sim.st.areaFila += enFila * d;
  sim.st.areaOcupadas += ocupadas * d;
}

export function avanzar(sim, dt, lambda, mu) {
  const objetivo = sim.t + dt;
  if (sim.nextLlegada === null) sim.nextLlegada = sim.t + exp(1 / lambda);

  for (;;) {
    let finMin = Infinity;
    let jFin = -1;
    sim.cajas.forEach((c, j) => {
      if (c && c.fin < finMin) {
        finMin = c.fin;
        jFin = j;
      }
    });
    const proximo = Math.min(sim.nextLlegada, finMin);
    if (proximo > objetivo) break;

    integrar(sim, proximo - sim.t);
    sim.t = proximo;

    if (sim.nextLlegada <= finMin) {
      // Llega un cliente
      const cliente = { id: ++sim.contador, llegada: sim.t };
      sim.st.llegadas += 1;
      if (sim.modo === 'unica') {
        const libre = sim.cajas.findIndex((c) => c === null);
        if (libre >= 0) iniciar(sim, libre, cliente, mu);
        else sim.colas[0].push(cliente);
      } else {
        // Se pone en la fila más corta (contando al que están atendiendo)
        let mejor = 0;
        let menor = Infinity;
        for (let j = 0; j < sim.k; j++) {
          const carga = sim.colas[j].length + (sim.cajas[j] ? 1 : 0);
          if (carga < menor) {
            menor = carga;
            mejor = j;
          }
        }
        if (sim.cajas[mejor] === null) iniciar(sim, mejor, cliente, mu);
        else sim.colas[mejor].push(cliente);
      }
      sim.nextLlegada = sim.t + exp(1 / lambda);
    } else {
      // Una caja termina de atender
      sim.cajas[jFin] = null;
      sim.st.atendidos += 1;
      const cola = sim.modo === 'unica' ? sim.colas[0] : sim.colas[jFin];
      if (cola.length) iniciar(sim, jFin, cola.shift(), mu);
    }
  }
  integrar(sim, objetivo - sim.t);
  sim.t = objetivo;
}

// Foto del momento actual, lista para dibujar.
export function tomarFoto(sim) {
  const t = sim.t;
  const maxVisibles = sim.modo === 'unica' ? 18 : 7;
  let enFila = 0;
  sim.colas.forEach((q) => (enFila += q.length));
  const st = sim.st;
  return {
    t,
    modo: sim.modo,
    k: sim.k,
    enFila,
    cajas: sim.cajas.map((c) =>
      c ? { ocupada: true, progreso: Math.min(1, (t - c.inicio) / (c.fin - c.inicio)) } : { ocupada: false }
    ),
    colas: sim.colas.map((q) => ({ n: q.length, esperas: q.slice(0, maxVisibles).map((c) => t - c.llegada) })),
    llegadas: st.llegadas,
    atendidos: st.atendidos,
    lqSim: t > 0 ? st.areaFila / t : 0,
    wqSim: st.iniciados > 0 ? st.sumaEspera / st.iniciados : 0,
    rhoSim: t > 0 ? st.areaOcupadas / (t * sim.k) : 0,
  };
}
