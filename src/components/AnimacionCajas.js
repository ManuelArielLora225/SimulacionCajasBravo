import React, { useCallback, useEffect, useRef, useState } from 'react';
import { crearSim, avanzar, tomarFoto } from './motorSimulacion';
import { fmt } from './colas';

// Un cliente: verde si espera poco, amarillo si ya va por la mitad de la meta, rojo si pasó la meta.
function estadoEspera(espera, meta) {
  if (espera >= meta) return 'mal';
  if (espera >= meta / 2) return 'alerta';
  return 'ok';
}

function Persona({ estado = 'ok', titulo }) {
  return (
    <span className={`persona ${estado}`} title={titulo}>
      <span className="persona-cabeza" />
      <span className="persona-cuerpo" />
    </span>
  );
}

function Fila({ datos, meta, vertical }) {
  const extra = datos.n - datos.esperas.length;
  return (
    <div className={`fila ${vertical ? 'fila-vertical' : 'fila-horizontal'}`}>
      {datos.esperas.map((e, i) => (
        <Persona key={i} estado={estadoEspera(e, meta)} titulo={`Lleva ${fmt(e, 1)} min esperando`} />
      ))}
      {extra > 0 && <span className="fila-mas">+{extra}</span>}
      {datos.n === 0 && <span className="fila-vacia">Sin fila</span>}
    </div>
  );
}

export default function AnimacionCajas({ lambda, mu, k, maxK, meta, modelo, onCambiarK }) {
  const [modo, setModo] = useState('unica');
  const [vel, setVel] = useState(2);
  const [corriendo, setCorriendo] = useState(true);
  const simRef = useRef(null);
  const [foto, setFoto] = useState(null);

  const reiniciar = useCallback(() => {
    simRef.current = crearSim(k, modo);
    setFoto(tomarFoto(simRef.current));
  }, [k, modo]);

  // Cada vez que cambian las cajas, la organización o los datos, se empieza de cero.
  useEffect(() => {
    reiniciar();
  }, [reiniciar, lambda, mu]);

  useEffect(() => {
    if (!corriendo) return undefined;
    let raf;
    let ultimo = performance.now();
    const ciclo = (ahora) => {
      const dt = Math.min((ahora - ultimo) / 1000, 0.1);
      ultimo = ahora;
      if (simRef.current) {
        avanzar(simRef.current, dt * vel, lambda, mu);
        setFoto(tomarFoto(simRef.current));
      }
      raf = requestAnimationFrame(ciclo);
    };
    raf = requestAnimationFrame(ciclo);
    return () => cancelAnimationFrame(raf);
  }, [corriendo, vel, lambda, mu]);

  if (!foto) return null;

  const ks = Array.from({ length: maxK }, (_, i) => i + 1);
  const modeloOk = modo === 'unica' && modelo && modelo.estable;

  return (
    <div className="anim">
      <div className="anim-controles">
        <div className="control-grupo">
          <span className="control-titulo">Cajas abiertas</span>
          <div className="botones" role="group" aria-label="Cajas abiertas">
            {ks.map((n) => (
              <button
                key={n}
                type="button"
                className={`boton-opcion ${n === k ? 'activo' : ''}`}
                onClick={() => onCambiarK(n)}
                aria-pressed={n === k}
              >
                {n}
              </button>
            ))}
          </div>
        </div>
        <div className="control-grupo">
          <span className="control-titulo">Filas</span>
          <div className="botones" role="group" aria-label="Organización de las filas">
            <button
              type="button"
              className={`boton-opcion ${modo === 'unica' ? 'activo' : ''}`}
              onClick={() => setModo('unica')}
              aria-pressed={modo === 'unica'}
            >
              Una sola fila
            </button>
            <button
              type="button"
              className={`boton-opcion ${modo === 'porCaja' ? 'activo' : ''}`}
              onClick={() => setModo('porCaja')}
              aria-pressed={modo === 'porCaja'}
            >
              Una fila por caja
            </button>
          </div>
        </div>
        <div className="control-grupo">
          <span className="control-titulo">Velocidad</span>
          <div className="botones" role="group" aria-label="Velocidad">
            {[1, 2, 4, 8].map((v) => (
              <button
                key={v}
                type="button"
                className={`boton-opcion ${v === vel ? 'activo' : ''}`}
                onClick={() => setVel(v)}
                aria-pressed={v === vel}
              >
                {v}x
              </button>
            ))}
          </div>
        </div>
        <div className="control-grupo control-acciones">
          <button type="button" className="boton-principal" onClick={() => setCorriendo((c) => !c)}>
            {corriendo ? 'Pausar' : 'Continuar'}
          </button>
          <button type="button" className="boton-secundario" onClick={reiniciar}>
            Empezar de nuevo
          </button>
        </div>
      </div>

      <div className="escena" aria-label="Animación de las cajas">
        <div className="carriles" style={{ gridTemplateColumns: `repeat(${k}, minmax(96px, 1fr))` }}>
          {foto.cajas.map((c, j) => (
            <div className="carril" key={j}>
              <div className={`puesto ${c.ocupada ? 'ocupado' : ''}`}>
                <div className="cajero" aria-hidden="true">
                  <span className="cajero-cabeza" />
                  <span className="cajero-cuerpo" />
                </div>
                <div className="mostrador">
                  <span className="mostrador-nombre">Caja {j + 1}</span>
                  {c.ocupada ? (
                    <div className="atendiendo">
                      <Persona estado="ok" titulo="Cliente siendo atendido" />
                      <div className="barra" aria-hidden="true">
                        <i style={{ width: `${c.progreso * 100}%` }} />
                      </div>
                    </div>
                  ) : (
                    <span className="mostrador-libre">Libre</span>
                  )}
                </div>
              </div>
              {foto.modo === 'porCaja' && <Fila datos={foto.colas[j]} meta={meta} vertical />}
            </div>
          ))}
        </div>
        {foto.modo === 'unica' && (
          <div className="fila-unica">
            <span className="fila-unica-titulo">Fila única ({foto.enFila} esperando)</span>
            <Fila datos={foto.colas[0]} meta={meta} />
          </div>
        )}
        <div className="leyenda">
          <span><Persona estado="ok" /> espera poco</span>
          <span><Persona estado="alerta" /> va por la mitad de la meta</span>
          <span><Persona estado="mal" /> ya pasó la meta de {meta} min</span>
        </div>
      </div>

      <div className="anim-numeros">
        <div className="mini-tabla">
          <div className="mini-fila mini-cabecera">
            <span>Indicador</span>
            <span>Simulación en vivo</span>
            <span>Modelo (tabla)</span>
          </div>
          <div className="mini-fila">
            <span>Tiempo simulado</span>
            <span>{fmt(foto.t, 1)} min</span>
            <span>—</span>
          </div>
          <div className="mini-fila">
            <span>Clientes llegados / atendidos</span>
            <span>{foto.llegadas} / {foto.atendidos}</span>
            <span>—</span>
          </div>
          <div className="mini-fila">
            <span>Personas en la fila ahora</span>
            <span>{foto.enFila}</span>
            <span>—</span>
          </div>
          <div className="mini-fila">
            <span>Fila promedio (Lq)</span>
            <span>{fmt(foto.lqSim)}</span>
            <span>{modeloOk ? fmt(modelo.lq) : '—'}</span>
          </div>
          <div className="mini-fila">
            <span>Espera promedio (Wq, min)</span>
            <span>{fmt(foto.wqSim)}</span>
            <span>{modeloOk ? fmt(modelo.wq) : '—'}</span>
          </div>
          <div className="mini-fila">
            <span>Uso de cada caja (ρ)</span>
            <span>{fmt(foto.rhoSim * 100, 1)} %</span>
            <span>{modelo ? `${fmt(modelo.rho * 100, 1)} %` : '—'}</span>
          </div>
        </div>
        <p className="nota">
          {modo === 'unica'
            ? 'Al principio los números de la simulación saltan mucho porque hay pocos clientes. Déjala correr varios minutos simulados y se acercan a los del modelo.'
            : 'Con una fila por caja cada cliente se pone en la fila más corta. Este caso no está en la tabla (la tabla usa una sola fila), por eso no hay valor del modelo para comparar. Fíjate que la espera suele ser mayor.'}
        </p>
      </div>
    </div>
  );
}
