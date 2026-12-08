import React, { useCallback, useEffect, useState } from 'react';
import './Proyecto.css';
import Planteamiento from './Planteamiento';
import Objetivos from './Objetivos';
import RecoleccionDatos from './RecoleccionDatos';
import ModeloIO from './ModeloIO';
import SolucionInformatica from './SolucionInformatica';
import Validacion from './Validacion';
import AnalisisEscenarios from './AnalisisEscenarios';
import Conclusiones from './Conclusiones';
import Defensa from './Defensa';

// Cambia aquí el título y los integrantes del equipo.
const TITULO = 'Cajas del supermercado Bravo';
const SUBTITULO = 'Proyecto de Investigación de Operaciones · Teoría de colas y simulación';

const SECCIONES = [
  { id: 'problema', titulo: 'Planteamiento del problema', corto: 'Problema', Comp: Planteamiento, cumple: 'Sección 1: organización, situación actual, causas y consecuencias' },
  { id: 'objetivos', titulo: 'Objetivos', corto: 'Objetivos', Comp: Objetivos, cumple: 'Sección 2: objetivo general y 6 objetivos específicos medibles con su resultado' },
  { id: 'datos', titulo: 'Recolección de datos', corto: 'Datos', Comp: RecoleccionDatos, cumple: 'Sección 3: datos observados, procedencia y supuestos' },
  { id: 'modelo', titulo: 'Modelo de Investigación de Operaciones', corto: 'Modelo', Comp: ModeloIO, cumple: 'Sección 4: variables, parámetros, restricciones, función objetivo y lógica de simulación' },
  { id: 'solucion', titulo: 'Solución informática', corto: 'Solución', Comp: SolucionInformatica, cumple: 'Sección 5: simulación web con datos editables y animación' },
  { id: 'validacion', titulo: 'Validación', corto: 'Validación', Comp: Validacion, cumple: 'Sección 6: cálculos contra la hoja a mano, modelo contra observado, prueba en vivo' },
  { id: 'escenarios', titulo: 'Análisis de escenarios', corto: 'Escenarios', Comp: AnalisisEscenarios, cumple: 'Sección 7: 1, 2 y 3 cajas (y hasta 5), tipos de fila y más clientes' },
  { id: 'conclusiones', titulo: 'Conclusiones y recomendaciones', corto: 'Conclusiones', Comp: Conclusiones, cumple: 'Sección 8: 5 conclusiones y 4 recomendaciones con su número' },
  { id: 'defensa', titulo: 'Presentación y defensa', corto: 'Defensa', Comp: Defensa, cumple: 'Sección 9: guion, demostración y preguntas' },
];

function indiceInicial() {
  const hash = typeof window !== 'undefined' ? window.location.hash.replace('#', '') : '';
  const i = SECCIONES.findIndex((s) => s.id === hash);
  return i >= 0 ? i : 0;
}

export default function ProyectoBravo() {
  const [indice, setIndice] = useState(indiceInicial);
  const [presentando, setPresentando] = useState(false);

  const ir = useCallback((i) => {
    const n = Math.max(0, Math.min(SECCIONES.length - 1, i));
    setIndice(n);
    window.history.replaceState(null, '', `#${SECCIONES[n].id}`);
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, []);

  useEffect(() => {
    const alTeclear = (e) => {
      const tag = (e.target && e.target.tagName) || '';
      if (['INPUT', 'TEXTAREA', 'SELECT'].includes(tag)) return;
      if (e.key === 'ArrowRight') ir(indice + 1);
      if (e.key === 'ArrowLeft') ir(indice - 1);
    };
    window.addEventListener('keydown', alTeclear);
    return () => window.removeEventListener('keydown', alTeclear);
  }, [indice, ir]);

  const actual = SECCIONES[indice];
  const Comp = actual.Comp;

  return (
    <div className={`proy ${presentando ? 'presentando' : ''}`}>
      <header className="pr-cabecera">
        <div className="pr-cabecera-fila">
          <div>
            <h1>{TITULO}</h1>
            <p>{SUBTITULO}</p>
          </div>
          <button type="button" className="pr-boton pr-boton-claro" onClick={() => setPresentando((p) => !p)} aria-pressed={presentando}>
            {presentando ? 'Salir de modo presentación' : 'Modo presentación'}
          </button>
        </div>
        <nav className="pr-nav" aria-label="Secciones del proyecto">
          {SECCIONES.map((s, i) => (
            <button
              key={s.id}
              type="button"
              className={`pr-nav-boton ${i === indice ? 'activo' : ''} ${i < indice ? 'visto' : ''}`}
              onClick={() => ir(i)}
              aria-current={i === indice ? 'page' : undefined}
              title={s.titulo}
            >
              <span className="pr-nav-n">{i + 1}</span>
              <span className="pr-nav-t">{s.corto}</span>
            </button>
          ))}
        </nav>
        <div className="pr-progreso" aria-hidden="true">
          <i style={{ width: `${((indice + 1) / SECCIONES.length) * 100}%` }} />
        </div>
      </header>

      <main className="pr-contenido">
        <Comp irA={ir} secciones={SECCIONES} />
      </main>

      <footer className="pr-pie">
        <button type="button" className="pr-boton pr-boton-borde" onClick={() => ir(indice - 1)} disabled={indice === 0}>
          ← {indice > 0 ? SECCIONES[indice - 1].corto : 'Anterior'}
        </button>
        <span>{indice + 1} de {SECCIONES.length}</span>
        <button type="button" className="pr-boton" onClick={() => ir(indice + 1)} disabled={indice === SECCIONES.length - 1}>
          {indice < SECCIONES.length - 1 ? SECCIONES[indice + 1].corto : 'Siguiente'} →
        </button>
      </footer>
    </div>
  );
}
