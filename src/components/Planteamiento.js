import React from 'react';
import { Seccion, Tarjeta, Tabla, Nota, Lista } from './ui';
import { RESUMEN, META_ESPERA } from './datosBravo';
import { indicadores, fmt } from './colas';

export default function Planteamiento() {
  const c = RESUMEN[0];
  const ind = indicadores(c.lambda, c.mu, 1);
  const margen = (c.mu / c.lambda - 1) * 100;

  return (
    <Seccion
      numero="1"
      titulo="Planteamiento del problema"
      intro="Qué organización estudiamos, cómo está hoy, por qué pasa y qué consecuencias tiene."
    >
      <div className="pr-grid pr-grid-2">
        <Tarjeta titulo="La organización">
          <p>
            <strong>Supermercado Bravo</strong>, área de cajas. El estudio se hizo un <strong>sábado de 12:30 a 2:00 p. m.</strong> (90 minutos). Había <strong>14 cajas abiertas de 23</strong>. Nos centramos en tres: las cajas <strong>22, 19 y 16</strong>, cada una con un cajero y su propia fila.
          </p>
        </Tarjeta>

        <Tarjeta titulo="Situación actual (Caja 22)">
          <Lista
            items={[
              <>Llegan <strong>{c.totalLlegadas} clientes en 90 min</strong> (λ = {fmt(c.lambda, 4)} por minuto).</>,
              <>La caja atiende <strong>{fmt(c.mu, 4)} clientes por minuto</strong> (1 min 51 s cada uno).</>,
              <>La caja está ocupada el <strong>{fmt(ind.rho * 100, 2)} %</strong> del tiempo.</>,
              <>Un cliente espera <strong>{fmt(c.wqObs)} min</strong> en la fila y hay <strong>{fmt(c.lqObs, 1)} personas</strong> esperando.</>,
            ]}
          />
          <Nota>En toda el área de cajas, el documento de definición estima una espera aproximada de 13 min y una atención de 2:49 min en promedio.</Nota>
        </Tarjeta>

        <Tarjeta titulo="Causas (lo que muestran los datos)">
          <Lista
            items={[
              <><strong>Mucha carga para una caja:</strong> llegan {fmt(c.lambda, 4)} clientes por minuto y la caja atiende {fmt(c.mu, 4)}. Casi llegan tantos como puede atender.</>,
              <><strong>Una fila por caja:</strong> el cliente normalmente no cambia de fila, así que una caja puede quedar libre mientras otra fila espera.</>,
              <><strong>Hora pico de sábado</strong> con solo 14 de las 23 cajas abiertas.</>,
            ]}
          />
        </Tarjeta>

        <Tarjeta titulo="Consecuencias">
          <Lista
            items={[
              <>La espera ({fmt(c.wqObs)} min) pasa la meta de {META_ESPERA} min por <strong>{fmt(c.wqObs - META_ESPERA)} min</strong> ({fmt(((c.wqObs - META_ESPERA) / META_ESPERA) * 100, 0)} % más).</>,
              <>Filas de unas {fmt(c.lqObs, 1)} personas por caja.</>,
              <><strong>Poco margen:</strong> si llegaran {fmt(margen, 1)} % más clientes, la caja se satura (ρ = 100 %) y la fila crece sin parar.</>,
            ]}
          />
          <Nota tipo="aviso">No se midió en este estudio si los clientes se molestan o se van sin comprar. Es una posible consecuencia, no un dato.</Nota>
        </Tarjeta>
      </div>

      <Tarjeta titulo="La pregunta que resuelve el proyecto" clase="pr-destacada">
        <p className="pr-pregunta">¿Cuántas cajas conviene abrir para que la espera sea de {META_ESPERA} minutos o menos sin que sobren cajeros?</p>
      </Tarjeta>

      <Tarjeta titulo="Cómo se mueve un cliente">
        <ol className="pr-pasos">
          {['Llega a pagar', 'Escoge una caja y se pone en la fila', 'Espera su turno', 'El cajero escanea, cobra y empaca', 'Paga y sale'].map((t) => (
            <li key={t}>{t}</li>
          ))}
        </ol>
      </Tarjeta>

      <Tarjeta titulo="Definición del sistema">
        <Tabla
          centrar={false}
          cols={['Elemento', 'En el supermercado Bravo']}
          filas={[
            ['Entidad', 'El cliente que llega a pagar sus compras'],
            ['Atributos', 'Hora de llegada, caja donde se atiende, tamaño de la compra, tiempo de espera, tiempo de atención, hora de salida'],
            ['Recursos', 'Cajas abiertas, un cajero por caja, una fila por caja'],
            ['Actividades', 'Esperar en la fila · Ser atendido'],
            ['Eventos', 'Llega un cliente · Empieza la atención · Termina la atención y sale · Se abre o se cierra una caja'],
            ['Estado del sistema', 'Cuántas personas hay en cada fila y si cada caja está libre u ocupada'],
            ['Regla de atención', 'El primero que llega es el primero que se atiende (FIFO)'],
          ]}
        />
      </Tarjeta>
    </Seccion>
  );
}
