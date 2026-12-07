import React, { useMemo, useState } from 'react';
import './SimuladorCajas.css';
import { calcularEscenarios, calcularAhorros, elegirRecomendada, fmt } from './colas';
import AnimacionCajas from './AnimacionCajas';

// Valores observados en el supermercado Bravo (Caja 22).
const BRAVO = { llegadas: '39', minutos: '90', atMin: '1', atSeg: '51', meta: '5', maxK: '5' };

const num = (v) => (v === '' ? NaN : Number(v));

function Campo({ id, etiqueta, ayuda, valor, onChange, paso = 'any', min = 0 }) {
  return (
    <label className="campo" htmlFor={id}>
      <span className="campo-etiqueta">{etiqueta}</span>
      <input id={id} type="number" inputMode="decimal" min={min} step={paso} value={valor} onChange={onChange} />
      {ayuda && <span className="campo-ayuda">{ayuda}</span>}
    </label>
  );
}

function Ticket({ escenario, motivo, meta }) {
  if (!escenario) {
    return (
      <div className="ticket">
        <h3 className="ticket-titulo">Sin respuesta</h3>
        <p className="ticket-texto">
          Con estos datos ninguna cantidad de cajas alcanza. Sube el máximo de cajas o revisa que la atención sea más rápida que las llegadas.
        </p>
      </div>
    );
  }
  const textoMotivo = {
    'minimo-y-meta': `Es el escenario con menos tiempo perdido y además cumple la meta de ${meta} min.`,
    'solo-meta': `El mínimo de tiempo total no cumple la meta de ${meta} min. Esta es la menor cantidad de cajas que sí la cumple.`,
    'solo-minimo': `Es el escenario con menos tiempo perdido, pero ninguno cumple la meta de ${meta} min.`,
  }[motivo];
  return (
    <div className="ticket">
      <div className="ticket-cabecera">
        <span>Supermercado Bravo</span>
        <span>Recomendación</span>
      </div>
      <h3 className="ticket-titulo">
        Abrir {escenario.k} {escenario.k === 1 ? 'caja' : 'cajas'}
      </h3>
      <p className="ticket-texto">{textoMotivo}</p>
      <dl className="ticket-lineas">
        <div>
          <dt>Cajeros ({escenario.k} × 1 h)</dt>
          <dd>{fmt(escenario.horasCajeros)} h</dd>
        </div>
        <div>
          <dt>Clientes esperando (Lq)</dt>
          <dd>{fmt(escenario.lq)} h</dd>
        </div>
        <div className="ticket-total">
          <dt>Tiempo total</dt>
          <dd>{fmt(escenario.ct)} h</dd>
        </div>
      </dl>
      <p className="ticket-pie">
        Espera por cliente: {fmt(escenario.wq)} min · Uso de cada caja: {fmt(escenario.rho * 100, 1)} %
      </p>
    </div>
  );
}

export default function SimuladorCajas() {
  const [datos, setDatos] = useState(BRAVO);
  const [kAnim, setKAnim] = useState(2);

  const cambiar = (campo) => (e) => setDatos((d) => ({ ...d, [campo]: e.target.value }));

  const llegadas = num(datos.llegadas);
  const minutos = num(datos.minutos);
  const atMin = num(datos.atMin);
  const atSeg = num(datos.atSeg);
  const meta = num(datos.meta);
  const maxK = Math.round(num(datos.maxK));

  const ts = atMin + atSeg / 60; // tiempo de atención en minutos
  const lambda = llegadas / minutos;
  const mu = 1 / ts;

  const errores = [];
  if (!(llegadas > 0)) errores.push('Los clientes que llegan deben ser más de 0.');
  if (!(minutos > 0)) errores.push('El tiempo de observación debe ser mayor que 0.');
  if (!(ts > 0)) errores.push('El tiempo de atención debe ser mayor que 0.');
  if (!(meta > 0)) errores.push('La meta de espera debe ser mayor que 0.');
  if (!(maxK >= 2 && maxK <= 8)) errores.push('El máximo de cajas debe estar entre 2 y 8.');
  const valido = errores.length === 0;

  const resultado = useMemo(
    () => (valido ? calcularEscenarios(lambda, mu, maxK, meta) : null),
    [valido, lambda, mu, maxK, meta]
  );
  const ahorros = useMemo(() => (resultado ? calcularAhorros(resultado.filas) : []), [resultado]);
  const recomendacion = resultado ? elegirRecomendada(resultado) : null;

  const kActual = valido ? Math.min(kAnim, maxK) : 1;
  const escenarioActual = resultado ? resultado.filas[kActual - 1] : null;

  const maxBarra = resultado
    ? Math.max(1, ...resultado.filas.filter((f) => f.estable).map((f) => f.ct))
    : 1;

  return (
    <main className="sim">
      <header className="sim-encabezado">
        <h1>¿Cuántas cajas conviene abrir?</h1>
        <p>
          Simulador de las cajas del supermercado Bravo. Cambia los datos y mira cómo se mueven la fila, la espera y el tiempo total. Todo se mide en horas de tiempo, sin dinero.
        </p>
      </header>

      {/* 1. DATOS */}
      <section className="sim-seccion" aria-labelledby="t-datos">
        <div className="sim-seccion-cabecera">
          <h2 id="t-datos">1. Datos de partida</h2>
          <button type="button" className="boton-secundario" onClick={() => setDatos(BRAVO)}>
            Volver a los datos de Bravo
          </button>
        </div>
        <div className="campos">
          <Campo id="llegadas" etiqueta="Clientes que llegan" ayuda="En el tiempo observado" valor={datos.llegadas} onChange={cambiar('llegadas')} />
          <Campo id="minutos" etiqueta="Tiempo observado (min)" ayuda="Sábado de 12:30 a 2:00 p. m." valor={datos.minutos} onChange={cambiar('minutos')} />
          <div className="campo">
            <span className="campo-etiqueta">Tiempo de atención por cliente</span>
            <div className="campo-doble">
              <input aria-label="Minutos de atención" type="number" min="0" step="1" value={datos.atMin} onChange={cambiar('atMin')} />
              <span>min</span>
              <input aria-label="Segundos de atención" type="number" min="0" step="1" value={datos.atSeg} onChange={cambiar('atSeg')} />
              <span>seg</span>
            </div>
            <span className="campo-ayuda">Promedio de la Caja 22: 1 min 51 s</span>
          </div>
          <Campo id="meta" etiqueta="Meta de espera (min)" ayuda="Espera máxima aceptable en la fila" valor={datos.meta} onChange={cambiar('meta')} />
          <Campo id="maxk" etiqueta="Probar hasta (cajas)" ayuda="Entre 2 y 8" paso="1" min={2} valor={datos.maxK} onChange={cambiar('maxK')} />
        </div>

        {valido ? (
          <ul className="derivados">
            <li>
              <strong>λ = {fmt(lambda, 4)}</strong>
              <span>clientes que llegan por minuto ({fmt(llegadas, 0)} ÷ {fmt(minutos, 0)})</span>
            </li>
            <li>
              <strong>μ = {fmt(mu, 4)}</strong>
              <span>clientes que atiende una caja por minuto (1 ÷ {fmt(ts, 2)})</span>
            </li>
            <li>
              <strong>a = {fmt(lambda / mu, 4)}</strong>
              <span>cajas de trabajo que llegan (λ ÷ μ). Con menos cajas que esto, la fila crece sin parar.</span>
            </li>
          </ul>
        ) : (
          <ul className="errores" role="alert">
            {errores.map((e) => (
              <li key={e}>{e}</li>
            ))}
          </ul>
        )}

        {valido && recomendacion && (
          <p className="resumen-vivo" aria-live="polite">
            {recomendacion.escenario ? (
              <>
                Con estos datos: <strong>abrir {recomendacion.escenario.k} {recomendacion.escenario.k === 1 ? 'caja' : 'cajas'}</strong>. Tiempo total {fmt(recomendacion.escenario.ct)} h, espera por cliente {fmt(recomendacion.escenario.wq)} min. Los resultados de abajo ya se actualizaron.
              </>
            ) : (
              <>Con estos datos ninguna cantidad de cajas alcanza. Los resultados de abajo ya se actualizaron.</>
            )}
          </p>
        )}
      </section>

      {valido && resultado && (
        <>
          {/* RECOMENDACIÓN */}
          <section className="sim-seccion sim-recomendacion" aria-labelledby="t-reco">
            <h2 id="t-reco" className="solo-lectores">Recomendación</h2>
            <Ticket escenario={recomendacion.escenario} motivo={recomendacion.motivo} meta={meta} />
            <div className="reco-explicacion">
              <h3>Cómo se decide</h3>
              <p>
                Cada caja abierta cuesta <strong>1 hora de cajero</strong> por hora de atención. Cada persona esperando en la fila cuesta <strong>1 hora de cliente</strong>. El mejor escenario es el que suma menos: <strong>k + Lq</strong>.
              </p>
              <p className="supuesto">
                <strong>Supuesto:</strong> una hora de espera de un cliente vale lo mismo que una hora de un cajero.
              </p>
              <details>
                <summary>Ver las fórmulas</summary>
                <ul className="formulas">
                  <li>λ = clientes que llegan ÷ tiempo observado</li>
                  <li>μ = 1 ÷ tiempo de atención</li>
                  <li>ρ = λ ÷ (k × μ) — uso de cada caja (debe ser menor que 1)</li>
                  <li>P₀ = 1 ÷ [ Σ (aⁿ ÷ n!) para n = 0 … k−1 + (aᵏ ÷ k!) × 1 ÷ (1 − ρ) ], con a = λ ÷ μ</li>
                  <li>Lq = P₀ × aᵏ × ρ ÷ [ k! × (1 − ρ)² ] — personas esperando en la fila</li>
                  <li>Wq = Lq ÷ λ — minutos que espera cada cliente</li>
                  <li>Tiempo total = k + Lq</li>
                </ul>
              </details>
            </div>
          </section>

          {/* 2. COSTO POR ESCENARIO */}
          <section className="sim-seccion" aria-labelledby="t-costo">
            <h2 id="t-costo">2. Costo en tiempo de cada escenario</h2>
            <div className="tabla-scroll">
              <table className="tabla">
                <thead>
                  <tr>
                    <th scope="col">Cajas (k)</th>
                    <th scope="col">Horas de cajeros (= k)</th>
                    <th scope="col">Horas de espera de clientes (= Lq)</th>
                    <th scope="col">Tiempo total (= k + Lq)</th>
                    <th scope="col">Espera por cliente (min)</th>
                    <th scope="col">Uso de cada caja (ρ)</th>
                    <th scope="col">¿Cumple la meta de {fmt(meta, 0)} min?</th>
                    <th scope="col">Marca</th>
                  </tr>
                </thead>
                <tbody>
                  {resultado.filas.map((f) => {
                    const esMinimo = resultado.mejor && f.k === resultado.mejor.k;
                    return (
                      <tr key={f.k} className={`${esMinimo ? 'fila-minimo' : ''} ${f.k === kActual ? 'fila-actual' : ''}`}>
                        <th scope="row">{f.k}</th>
                        <td>{f.horasCajeros}</td>
                        <td>{f.estable ? fmt(f.lq) : 'Inestable'}</td>
                        <td className="dato-fuerte">{f.estable ? fmt(f.ct) : 'Inestable'}</td>
                        <td>{f.estable ? fmt(f.wq) : 'Inestable'}</td>
                        <td>{fmt(f.rho * 100, 1)} %</td>
                        <td className={f.cumple ? 'si' : 'no'}>{f.cumple ? 'Sí' : 'No'}</td>
                        <td>
                          {esMinimo ? <span className="etiqueta-minimo">Este es el mínimo</span> : null}
                          <button type="button" className="boton-texto" onClick={() => setKAnim(f.k)}>
                            Ver animación
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
            <p className="nota">
              «Inestable» quiere decir que llegan más clientes de los que esas cajas pueden atender (ρ ≥ 1): la fila crece sin parar.
            </p>

            <div className="barras" role="img" aria-label="Tiempo total por número de cajas, dividido en horas de cajeros y horas de espera">
              {resultado.filas.map((f) => (
                <div className="barra-fila" key={f.k}>
                  <span className="barra-nombre">{f.k} {f.k === 1 ? 'caja' : 'cajas'}</span>
                  <div className="barra-pista">
                    {f.estable ? (
                      <>
                        <span className="barra-cajeros" style={{ width: `${(f.k / maxBarra) * 100}%` }} />
                        <span className="barra-espera" style={{ width: `${(f.lq / maxBarra) * 100}%` }} />
                      </>
                    ) : (
                      <span className="barra-inestable">Inestable</span>
                    )}
                  </div>
                  <span className="barra-valor">{f.estable ? `${fmt(f.ct)} h` : '—'}</span>
                </div>
              ))}
              <div className="barras-leyenda">
                <span><i className="cuadro cuadro-cajeros" /> Horas de cajeros</span>
                <span><i className="cuadro cuadro-espera" /> Horas de espera de clientes</span>
              </div>
            </div>
          </section>

          {/* 3. AHORRO AL AGREGAR UNA CAJA */}
          <section className="sim-seccion" aria-labelledby="t-ahorro">
            <h2 id="t-ahorro">3. ¿Qué se gana al agregar una caja?</h2>
            <div className="tabla-scroll">
              <table className="tabla">
                <thead>
                  <tr>
                    <th scope="col">Paso</th>
                    <th scope="col">Lq anterior</th>
                    <th scope="col">Lq nuevo</th>
                    <th scope="col">Horas de espera que se ahorran</th>
                    <th scope="col">Horas de cajero que se agregan</th>
                    <th scope="col">¿Conviene agregar la caja?</th>
                  </tr>
                </thead>
                <tbody>
                  {ahorros.map((p) => (
                    <tr key={p.de}>
                      <th scope="row">{p.de} → {p.a} cajas</th>
                      <td>{p.lqAntes != null ? fmt(p.lqAntes) : 'Inestable'}</td>
                      <td>{p.lqDespues != null ? fmt(p.lqDespues) : 'Inestable'}</td>
                      <td className="dato-fuerte">{p.ahorro != null ? fmt(p.ahorro) : '—'}</td>
                      <td>{p.agregadas}</td>
                      <td className={p.conviene === 'no' ? 'no' : p.conviene === 'no-calculable' ? '' : 'si'}>
                        {p.conviene === 'si' && 'Sí conviene'}
                        {p.conviene === 'no' && 'No conviene'}
                        {p.conviene === 'necesaria' && 'Sí (la anterior es inestable)'}
                        {p.conviene === 'no-calculable' && 'Sin dato'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="nota">Regla: conviene agregar la caja si se ahorra más de 1 hora de espera, porque la caja nueva cuesta 1 hora de cajero.</p>
          </section>

          {/* 4. META */}
          <section className="sim-seccion" aria-labelledby="t-meta">
            <h2 id="t-meta">4. Meta de espera</h2>
            <p className="meta-texto">
              {resultado.primeraQueCumple ? (
                <>
                  La meta es esperar <strong>{fmt(meta, 0)} min o menos</strong>. La menor cantidad de cajas que la cumple es <strong>{resultado.primeraQueCumple.k}</strong>, con una espera de {fmt(resultado.primeraQueCumple.wq)} min.
                </>
              ) : (
                <>
                  La meta es esperar <strong>{fmt(meta, 0)} min o menos</strong>, pero con hasta {maxK} cajas no se cumple. Sube el máximo de cajas o cambia los datos.
                </>
              )}
            </p>
          </section>

          {/* 5. ANIMACIÓN */}
          <section className="sim-seccion" aria-labelledby="t-anim">
            <h2 id="t-anim">5. Míralo en acción</h2>
            <p className="seccion-intro">
              Los clientes llegan al azar y cada caja tarda un tiempo al azar en atenderlos. Elige cuántas cajas abrir y mira cómo se arma la fila.
            </p>
            <AnimacionCajas
              lambda={lambda}
              mu={mu}
              k={kActual}
              maxK={maxK}
              meta={meta}
              modelo={escenarioActual}
              onCambiarK={setKAnim}
            />
          </section>

          <footer className="sim-pie">
            <p>
              Los resultados son aproximados. Se supone que las llegadas y los tiempos de atención varían al azar (Poisson y exponencial), con una sola fila y atención por orden de llegada. Los datos son de 90 minutos de un sábado en la Caja 22.
            </p>
          </footer>
        </>
      )}
    </main>
  );
}
