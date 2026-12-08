import React, { useState } from 'react';
import { Seccion, Tarjeta, Tabla, Nota } from './ui';
import { RESUMEN } from './datosBravo';
import { indicadores, fmt } from './colas';
import { crearSim, avanzar, tomarFoto } from './motorSimulacion';

// Valores de la hoja a mano (Caja 22, k = 1)
const A_MANO = [
  ['ρ', 0.801667],
  ['P₀', 0.19833],
  ['Lq', 3.24035],
  ['Wq (min)', 7.47773],
  ['L', 4.04202],
  ['W (min)', 9.32773],
];

function corrida(lambda, mu, k, minutos) {
  const sim = crearSim(k, 'unica');
  for (let i = 0; i < minutos; i++) avanzar(sim, 1, lambda, mu);
  return tomarFoto(sim);
}

export default function Validacion() {
  const c = RESUMEN[0];
  const m = indicadores(c.lambda, c.mu, 1);
  const web = [m.rho, m.p0, m.lq, m.wq, m.l, m.w];
  const modelos = RESUMEN.map((r) => indicadores(r.lambda, r.mu, 1));
  const dif = (mod, obs) => ((mod - obs) / obs) * 100;
  const pct = (v) => `${fmt(Math.abs(v) < 0.05 ? 0 : v, 1)} %`;

  // Comprobación cruzada: M/M/k con k = 1 contra la fórmula directa de M/M/1
  const directa = (c.lambda * c.lambda) / (c.mu * (c.mu - c.lambda));

  const [prueba, setPrueba] = useState(null);
  const [calculando, setCalculando] = useState(false);
  const ejecutar = () => {
    setCalculando(true);
    setTimeout(() => {
      const filas = [1, 2, 3].map((k) => {
        const f = corrida(c.lambda, c.mu, k, 60000);
        const mod = indicadores(c.lambda, c.mu, k);
        return { k, f, mod };
      });
      setPrueba(filas);
      setCalculando(false);
    }, 30);
  };

  return (
    <Seccion
      numero="6"
      titulo="Validación"
      intro="Dos preguntas: ¿están bien los cálculos? y ¿el modelo se parece a lo que pasa en el supermercado?"
    >
      <Tarjeta titulo="A. Comprobación de los cálculos (Caja 22, 1 caja)">
        <Tabla
          cols={['Indicador', 'Hoja a mano', 'Esta web (fórmulas)', 'Diferencia', '¿Coincide?']}
          filas={A_MANO.map(([nombre, mano], i) => {
            const d = Math.abs(web[i] - mano);
            return [nombre, fmt(mano, 4), fmt(web[i], 4), fmt(d, 5), d < 0.001 ? <span className="pr-si">Sí</span> : <span className="pr-no">No</span>];
          })}
        />
        <p className="pr-ayuda">
          Segunda comprobación: Lq con la fórmula M/M/k y k = 1 da <strong>{fmt(m.lq, 5)}</strong>, y con la fórmula directa de M/M/1 (λ² ÷ [μ(μ − λ)]) da <strong>{fmt(directa, 5)}</strong>. Son iguales.
        </p>
      </Tarjeta>

      <Tarjeta titulo="B. ¿El modelo representa al sistema? Observado contra modelo">
        <Tabla
          cols={['Caja', 'Espera Wq observada (min)', 'Wq del modelo (min)', 'Diferencia', 'Personas en fila Lq observadas', 'Lq del modelo', 'Diferencia', 'Uso ρ del modelo']}
          filas={RESUMEN.map((r, i) => [
            `Caja ${r.id}`,
            fmt(r.wqObs),
            fmt(modelos[i].wq),
            pct(dif(modelos[i].wq, r.wqObs)),
            fmt(r.lqObs, 1),
            fmt(modelos[i].lq),
            pct(dif(modelos[i].lq, r.lqObs)),
            `${fmt(modelos[i].rho * 100, 1)} %`,
          ])}
        />
        <div className="pr-grid pr-grid-3">
          <div className="pr-veredicto pr-v-ok">
            <strong>Espera (Wq)</strong>
            <span>El modelo coincide con lo observado en las tres cajas (diferencia menor al 1 %).</span>
          </div>
          <div className="pr-veredicto pr-v-aviso">
            <strong>Fila (Lq)</strong>
            <span>El modelo da una fila más corta que la real (entre 27 % y 34 % menos).</span>
          </div>
          <div className="pr-veredicto pr-v-ok">
            <strong>Uso (ρ)</strong>
            <span>Las tres cajas están ocupadas cerca del 80 % y son estables (ρ &lt; 1).</span>
          </div>
        </div>
        <Nota>
          Conclusión: el modelo es una aproximación razonable, sobre todo en la espera, que es lo que se compara con la meta. Como la fila real es más larga que la del modelo, la recomendación es prudente: con 2 cajas cada caja se usa solo el 40 %, hay margen de sobra.
        </Nota>
      </Tarjeta>

      <Tarjeta titulo="C. Prueba en vivo: simulación contra fórmulas">
        <p className="pr-ayuda">
          Simula 60 000 minutos de clientes al azar con los datos de la Caja 22 y los compara con las fórmulas. Cada vez que la ejecutas salen valores un poco distintos, porque los clientes llegan al azar.
        </p>
        <button type="button" className="pr-boton" onClick={ejecutar} disabled={calculando}>
          {calculando ? 'Simulando…' : prueba ? 'Volver a ejecutar' : 'Ejecutar prueba'}
        </button>
        {prueba && (
          <Tabla
            cols={['Cajas', 'Lq simulada', 'Lq fórmula', 'Wq simulada (min)', 'Wq fórmula (min)', 'ρ simulado', 'ρ fórmula']}
            filas={prueba.map(({ k, f, mod }) => [
              k,
              fmt(f.lqSim, 3),
              fmt(mod.lq, 3),
              fmt(f.wqSim, 3),
              fmt(mod.wq, 3),
              `${fmt(f.rhoSim * 100, 1)} %`,
              `${fmt(mod.rho * 100, 1)} %`,
            ])}
          />
        )}
      </Tarjeta>
    </Seccion>
  );
}
