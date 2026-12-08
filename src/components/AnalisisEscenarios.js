import React from 'react';
import { Seccion, Tarjeta, Tabla, Nota } from './ui';
import { RESUMEN, META_ESPERA } from './datosBravo';
import { calcularEscenarios, calcularAhorros, elegirRecomendada, filaPorCaja, fmt } from './colas';

const FACTORES = [1, 1.25, 1.5, 2];

export default function AnalisisEscenarios() {
  const c = RESUMEN[0];
  const esc = calcularEscenarios(c.lambda, c.mu, 5, META_ESPERA);
  const ahorros = calcularAhorros(esc.filas);
  const maxCT = Math.max(1, ...esc.filas.filter((f) => f.estable).map((f) => f.ct));

  const principales = [esc.filas[0], esc.filas[1], esc.filas[2]];
  const etiqueta = ['Situación actual', 'Alternativa B', 'Alternativa C'];

  const sens = FACTORES.map((x) => {
    const r = calcularEscenarios(c.lambda * x, c.mu, 8, META_ESPERA);
    return { x, lambda: c.lambda * x, reco: elegirRecomendada(r).escenario };
  });

  const orgFilas = [2, 3].map((k) => ({
    k,
    una: esc.filas[k - 1],
    varias: filaPorCaja(c.lambda, c.mu, k),
  }));

  return (
    <Seccion
      numero="7"
      titulo="Análisis de escenarios"
      intro="Se comparan alternativas de cantidad de cajas y de organización de las filas, siempre con los datos de la Caja 22."
    >
      <div className="pr-grid pr-grid-3">
        {principales.map((f, i) => (
          <div key={f.k} className={`pr-escenario ${esc.mejor && f.k === esc.mejor.k ? 'pr-escenario-mejor' : ''}`}>
            <span className="pr-escenario-etiqueta">{etiqueta[i]}</span>
            <strong className="pr-escenario-titulo">{f.k} {f.k === 1 ? 'caja' : 'cajas'}</strong>
            <dl>
              <div><dt>Fila (Lq)</dt><dd>{fmt(f.lq)} personas</dd></div>
              <div><dt>Espera por cliente</dt><dd>{fmt(f.wq)} min</dd></div>
              <div><dt>Uso de cada caja</dt><dd>{fmt(f.rho * 100, 1)} %</dd></div>
              <div><dt>Tiempo total (k + Lq)</dt><dd>{fmt(f.ct)} h</dd></div>
              <div><dt>Meta de {META_ESPERA} min</dt><dd className={f.cumple ? 'pr-si' : 'pr-no'}>{f.cumple ? 'Cumple' : 'No cumple'}</dd></div>
            </dl>
            {esc.mejor && f.k === esc.mejor.k && <span className="pr-sello">Este es el mínimo</span>}
          </div>
        ))}
      </div>

      <Tarjeta titulo="Costo en tiempo de cada escenario (1 a 5 cajas)">
        <Tabla
          cols={['Cajas (k)', 'Horas de cajeros (= k)', 'Horas de espera de clientes (= Lq)', 'Tiempo total (= k + Lq)', 'Espera por cliente (min)', `¿Cumple ${META_ESPERA} min?`]}
          claseFila={(i) => (esc.mejor && esc.filas[i].k === esc.mejor.k ? 'pr-fila-minimo' : '')}
          filas={esc.filas.map((f) => [
            f.k,
            f.horasCajeros,
            fmt(f.lq),
            <strong key="t">{fmt(f.ct)}{esc.mejor && f.k === esc.mejor.k ? ' ★ mínimo' : ''}</strong>,
            fmt(f.wq),
            f.cumple ? <span className="pr-si">Sí</span> : <span className="pr-no">No</span>,
          ])}
        />
        <div className="pr-barras" role="img" aria-label="Tiempo total por número de cajas">
          {esc.filas.map((f) => (
            <div className="pr-barra-fila" key={f.k}>
              <span>{f.k} {f.k === 1 ? 'caja' : 'cajas'}</span>
              <div className="pr-barra-pista">
                <i className="pr-b-cajeros" style={{ width: `${(f.k / maxCT) * 100}%` }} />
                <i className="pr-b-espera" style={{ width: `${(f.lq / maxCT) * 100}%` }} />
              </div>
              <strong>{fmt(f.ct)} h</strong>
            </div>
          ))}
          <div className="pr-barras-leyenda">
            <span><i className="pr-cuadro pr-b-cajeros" /> Horas de cajeros</span>
            <span><i className="pr-cuadro pr-b-espera" /> Horas de espera de clientes</span>
          </div>
        </div>
      </Tarjeta>

      <Tarjeta titulo="¿Qué se gana al agregar una caja?">
        <Tabla
          cols={['Paso', 'Lq anterior', 'Lq nuevo', 'Horas de espera que se ahorran', 'Horas de cajero que se agregan', '¿Conviene?']}
          filas={ahorros.map((p) => [
            `${p.de} → ${p.a} cajas`,
            fmt(p.lqAntes),
            fmt(p.lqDespues),
            fmt(p.ahorro),
            p.agregadas,
            p.conviene === 'si' ? <span className="pr-si">Sí conviene</span> : <span className="pr-no">No conviene</span>,
          ])}
        />
        <Nota>Regla: conviene agregar la caja si se ahorra más de 1 hora de espera, porque la caja nueva cuesta 1 hora de cajero.</Nota>
      </Tarjeta>

      <Tarjeta titulo="Organización de las filas: una sola fila contra una fila por caja">
        <Tabla
          cols={['Cajas', 'Espera con una sola fila (min)', 'Espera con una fila por caja (min)', 'Fila total, una sola fila', 'Fila total, una fila por caja']}
          filas={orgFilas.map((o) => [o.k, fmt(o.una.wq), fmt(o.varias.wq), fmt(o.una.lq), fmt(o.varias.lq)])}
        />
        <Nota>
          Con una sola fila la espera es menor, porque ninguna caja queda libre mientras alguien espera en otra fila. En «una fila por caja» los clientes se reparten en partes iguales y cada caja se calcula como M/M/1 con λ ÷ k.
        </Nota>
      </Tarjeta>

      <Tarjeta titulo="¿Y si llegan más clientes? (sensibilidad)">
        <Tabla
          cols={['Llegadas', 'λ (clientes/min)', 'Cajas recomendadas', 'Espera por cliente (min)', 'Tiempo total (h)']}
          filas={sens.map((s) => [
            s.x === 1 ? 'Las observadas' : `${fmt((s.x - 1) * 100, 0)} % más`,
            fmt(s.lambda, 4),
            s.reco ? s.reco.k : '—',
            s.reco ? fmt(s.reco.wq) : '—',
            s.reco ? fmt(s.reco.ct) : '—',
          ])}
        />
        <Nota>Se recalcula con la misma regla: el menor tiempo total que cumple la meta de {META_ESPERA} min. Sirve para decidir cuándo abrir o cerrar cajas.</Nota>
      </Tarjeta>
    </Seccion>
  );
}
