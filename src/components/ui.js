import React from 'react';

export function Seccion({ numero, titulo, intro, children }) {
  return (
    <article className="pr-seccion">
      <header className="pr-seccion-cab">
        <span className="pr-numero">{numero}</span>
        <div>
          <h2>{titulo}</h2>
          {intro && <p>{intro}</p>}
        </div>
      </header>
      {children}
    </article>
  );
}

export function Tarjeta({ titulo, children, clase = '' }) {
  return (
    <section className={`pr-tarjeta ${clase}`}>
      {titulo && <h3>{titulo}</h3>}
      {children}
    </section>
  );
}

export function Tabla({ cols, filas, centrar = true, claseFila }) {
  return (
    <div className="pr-tabla-scroll">
      <table className={`pr-tabla ${centrar ? '' : 'pr-izq'}`}>
        <thead>
          <tr>
            {cols.map((c, i) => (
              <th key={i} scope="col">{c}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {filas.map((f, i) => (
            <tr key={i} className={claseFila ? claseFila(i, f) : ''}>
              {f.map((c, j) => (j === 0 ? <th key={j} scope="row">{c}</th> : <td key={j}>{c}</td>))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function Nota({ children, tipo = 'info' }) {
  return <p className={`pr-nota pr-nota-${tipo}`}>{children}</p>;
}

export function Lista({ items }) {
  return (
    <ul className="pr-lista">
      {items.map((x, i) => (
        <li key={i}>{x}</li>
      ))}
    </ul>
  );
}
