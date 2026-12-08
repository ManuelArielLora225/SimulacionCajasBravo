// Datos observados en el supermercado Bravo (hoja "2. Recopilación de datos").
export const MINUTOS_OBSERVACION = 90;
export const META_ESPERA = 5;
export const HORAS = ['12:00', '12:10', '12:20', '12:30', '12:40', '12:50', '1:00', '1:10', '1:20', '1:30'];

const aSeg = (t) => {
  const [m, s] = t.split(':').map(Number);
  return m * 60 + s;
};
const prom = (a) => a.reduce((x, y) => x + y, 0) / a.length;
const suma = (a) => a.reduce((x, y) => x + y, 0);

export const CAJAS_DATOS = [
  {
    id: 22,
    enFila: [4, 5, 6, 4, 7, 5, 6, 4, 4, 4],
    llegadas: [3, 4, 5, 3, 5, 4, 3, 4, 5, 3],
    atencion: ['1:42', '1:57', '1:45', '2:03', '1:48', '1:54', '2:00', '1:38', '1:51', '1:50'],
    espera: ['5:12', '6:06', '7:24', '8:00', '9:12', '6:48', '7:54', '8:36', '7:06', '8:30'],
    atencionProm: { min: 1, seg: 51 }, // 1:50.8 redondeado, como en la hoja
  },
  {
    id: 19,
    enFila: [3, 4, 5, 6, 4, 5, 3, 5, 5, 5],
    llegadas: [2, 3, 4, 5, 3, 4, 4, 3, 4, 5],
    atencion: ['1:47', '1:58', '2:02', '1:43', '2:10', '1:55', '1:51', '2:06', '1:55', '2:01'],
    espera: ['6:00', '7:12', '8:06', '9:00', '7:30', '8:42', '6:48', '9:12', '7:54', '8:24'],
    atencionProm: { min: 1, seg: 57 }, // 1:56.8
  },
  {
    id: 16,
    enFila: [5, 4, 6, 5, 6, 4, 5, 3, 3, 3],
    llegadas: [4, 5, 4, 4, 6, 3, 4, 5, 3, 4],
    atencion: ['1:36', '1:48', '1:40', '1:53', '1:33', '1:45', '1:50', '1:38', '1:43', '1:43'],
    espera: ['5:24', '6:12', '7:00', '8:06', '6:30', '7:24', '6:48', '7:12', '8:00', '6:30'],
    atencionProm: { min: 1, seg: 43 }, // 1:42.9
  },
];

// Resumen por caja: λ, μ y lo observado.
export const RESUMEN = CAJAS_DATOS.map((c) => {
  const totalLlegadas = suma(c.llegadas);
  const tsMin = c.atencionProm.min + c.atencionProm.seg / 60;
  return {
    id: c.id,
    totalLlegadas,
    lambda: totalLlegadas / MINUTOS_OBSERVACION,
    tsMin,
    mu: 1 / tsMin,
    lqObs: prom(c.enFila),
    totalEnFila: suma(c.enFila),
    wqObs: prom(c.espera.map(aSeg)) / 60,
    atencionObsSeg: prom(c.atencion.map(aSeg)),
  };
});

export const fmtSeg = (seg) => {
  const m = Math.floor(seg / 60);
  const s = Math.round(seg - m * 60);
  return `${m}:${String(s).padStart(2, '0')}`;
};
export const promedioTiempos = (arr) => fmtSeg(prom(arr.map(aSeg)));
export const sumaArr = suma;
export const promArr = prom;
