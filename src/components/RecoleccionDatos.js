import React, { useState } from 'react';
import { Seccion, Tarjeta, Tabla, Nota } from './ui';
import { CAJAS_DATOS, RESUMEN, HORAS, MINUTOS_OBSERVACION, promedioTiempos, sumaArr, promArr } from './datosBravo';
import { fmt } from './colas';

const VISTAS = [
  { id: 'enFila', titulo: 'Personas en la fila', ayuda: 'Se contó cuántas personas había esperando cada 10 minutos.' },
  { id: 'llegadas', titulo: 'Llegadas de clientes', ayuda: 'Clientes que llegaron a cada caja en cada intervalo de 10 minutos. De aquí sale λ.' },
  { id: 'atencion', titulo: 'Tiempo de atención', ayuda: 'Cuánto tardó la atención de 10 clientes por caja (min:seg). De aquí sale μ.' },
  { id: 'espera', titulo: 'Tiempo de espera', ayuda: 'Cuánto esperó en la fila cada uno de 10 clientes por caja (min:seg).' },
];

export default function RecoleccionDatos() {
  const [vista, setVista] = useState('llegadas');
  const v = VISTAS.find((x) => x.id === vista);
  const esTiempo = vista === 'atencion' || vista === 'espera';

  const filas = HORAS.map((h, i) => [esTiempo ? `Cliente ${i + 1}` : h, ...CAJAS_DATOS.map((c) => c[vista][i])]);
  if (esTiempo) {
    filas.push(['Promedio', ...CAJAS_DATOS.map((c) => promedioTiempos(c[vista]))]);
  } else {
    filas.push(['Total', ...CAJAS_DATOS.map((c) => sumaArr(c[vista]))]);
    filas.push(['Promedio por intervalo', ...CAJAS_DATOS.map((c) => fmt(promArr(c[vista]), 1))]);
  }

  return (
    <Seccion
      numero="3"
      titulo="Recolección de datos"
      intro="Datos reales observados en el supermercado. Aquí se ve de dónde salió cada número del modelo."
    >
      <Tarjeta titulo="Datos observados">
        <div className="pr-pestanas" role="tablist" aria-label="Tipo de dato">
          {VISTAS.map((x) => (
            <button
              key={x.id}
              type="button"
              role="tab"
              aria-selected={x.id === vista}
              className={`pr-pestana ${x.id === vista ? 'activa' : ''}`}
              onClick={() => setVista(x.id)}
            >
              {x.titulo}
            </button>
          ))}
        </div>
        <p className="pr-ayuda">{v.ayuda}</p>
        <Tabla
          cols={[esTiempo ? 'Cliente' : 'Hora', 'Caja 22', 'Caja 19', 'Caja 16']}
          filas={filas}
          claseFila={(i) => (i >= filas.length - (esTiempo ? 1 : 2) ? 'pr-fila-total' : '')}
        />
      </Tarjeta>

      <Tarjeta titulo="De los datos a los parámetros del modelo">
        <Tabla
          cols={['Caja', 'Llegadas en 90 min', 'λ = llegadas ÷ 90', 'Tiempo de atención', 'μ = 1 ÷ tiempo', 'Personas en fila (promedio)', 'Espera observada (min)']}
          filas={RESUMEN.map((r) => [
            `Caja ${r.id}`,
            r.totalLlegadas,
            fmt(r.lambda, 4),
            `${fmt(r.tsMin, 2)} min`,
            fmt(r.mu, 4),
            fmt(r.lqObs, 1),
            fmt(r.wqObs),
          ])}
        />
        <Nota>Todos los valores de las tablas anteriores se registraron en intervalos de 10 minutos. Para λ se usó el tiempo de observación del estudio: {MINUTOS_OBSERVACION} minutos.</Nota>
      </Tarjeta>

      <Tarjeta titulo="Procedencia y supuestos">
        <Tabla
          centrar={false}
          cols={['Dato', 'Tipo', 'Procedencia o supuesto']}
          filas={[
            ['Llegadas, personas en fila, tiempos de atención y de espera', 'Real (observado)', 'Registro directo en las cajas 22, 19 y 16, un sábado de 12:30 a 2:00 p. m.'],
            ['Anonimización', 'Real', 'Solo se registraron conteos y tiempos. No hay nombres ni datos personales de los clientes.'],
            ['Llegadas al azar (Poisson) y atención al azar (exponencial)', 'Supuesto del modelo', 'Es el supuesto estándar de los modelos M/M/1 y M/M/k.'],
            ['Meta de espera: 5 minutos o menos', 'Supuesto', 'Meta propuesta por el equipo para evaluar el servicio.'],
            ['Una hora de espera de un cliente vale lo mismo que una hora de un cajero', 'Supuesto', 'Permite sumar horas de cajeros y horas de espera en un solo tiempo total.'],
            ['Resultados de 2, 3, 4 y 5 cajas', 'Calculado', 'Salen de las fórmulas del modelo con los datos de la Caja 22, no de observar esas cajas abiertas.'],
          ]}
        />
      </Tarjeta>
    </Seccion>
  );
}
