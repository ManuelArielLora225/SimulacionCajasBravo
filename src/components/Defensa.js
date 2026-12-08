import React from 'react';
import { Seccion, Tarjeta, Tabla, Nota } from './ui';
import { RESUMEN, META_ESPERA } from './datosBravo';
import { calcularEscenarios, filaPorCaja, indicadores, fmt } from './colas';

export default function Defensa({ irA, secciones }) {
  const c = RESUMEN[0];
  const esc = calcularEscenarios(c.lambda, c.mu, 5, META_ESPERA);
  const [f1, f2, f3] = esc.filas;
  const org = filaPorCaja(c.lambda, c.mu, 2);

  const guion = [
    ['Problema y objetivos', '1 min', `Una caja con ${fmt(f1.rho * 100, 0)} % de uso y ${fmt(f1.wq)} min de espera, contra una meta de ${META_ESPERA} min. ¿Cuántas cajas abrir?`],
    ['Datos y modelo', '2 min', 'Datos observados en 3 cajas. Modelo de colas: llegan y se atienden al azar. Un solo número a cuidar: Lq, las personas en la fila.'],
    ['Solución informática y demostración', '3 min', 'Mostrar la simulación (ver pasos de abajo).'],
    ['Validación', '1 min', 'La espera del modelo coincide con la observada. La fila del modelo es más corta que la real.'],
    ['Escenarios', '1 min', `1, 2 y 3 cajas: tiempo total de ${fmt(f1.ct)}, ${fmt(f2.ct)} y ${fmt(f3.ct)} horas.`],
    ['Conclusión', '1 min', `Abrir 2 cajas con una sola fila: espera de ${fmt(f2.wq)} min.`],
  ];

  const demo = [
    'Abre la sección 5. Con los datos de Bravo, muestra el ticket de recomendación: 2 cajas.',
    'En «Míralo en acción» elige 1 caja. Los clientes se ponen rojos y la fila crece.',
    'Elige 2 cajas. La fila casi desaparece. Señala la columna «Modelo (tabla)» al lado de la simulación.',
    'Cambia «Clientes que llegan» a 120. La recomendación sube sola a más cajas. Vuelve con «Volver a los datos de Bravo».',
    'Abre la sección 6 y pulsa «Ejecutar prueba»: la simulación se acerca a las fórmulas.',
  ];

  const preguntas = [
    ['¿Por qué solo se usó la Caja 22 para decidir?', `Es la caja con los cálculos completos y validados a mano. Las cajas 19 y 16 dan valores casi iguales (ρ ≈ 80 % en las tres). La decisión responde a la demanda de una caja: con 2 cajas esa demanda se atiende con ρ = ${fmt(f2.rho * 100, 0)} %.`],
    ['¿Por qué 2 cajas y no 3?', `Porque el tiempo total es menor con 2 (${fmt(f2.ct)} h contra ${fmt(f3.ct)} h). Pasar de 2 a 3 cajas ahorra solo ${fmt(f2.lq - f3.lq)} horas de espera y agrega 1 hora de cajero.`],
    ['¿Qué significa Lq?', 'Cuántas personas hay esperando en la fila, en promedio, sin contar al que ya están atendiendo.'],
    ['¿Por qué se pueden sumar las horas de cajeros y las de espera?', 'Por el supuesto del trabajo: una hora de espera de un cliente vale lo mismo que una hora de un cajero. Sin ese supuesto serían cosas distintas.'],
    ['¿Qué quiere decir «inestable»?', 'Que llegan más clientes de los que las cajas pueden atender (ρ ≥ 1). La fila crece sin parar y no existe un promedio.'],
    ['¿Por qué el modelo da una fila más corta que la real?', `El modelo supone llegadas y atención perfectamente al azar. En la realidad hubo ${fmt(c.lqObs, 1)} personas en la fila y el modelo da ${fmt(indicadores(c.lambda, c.mu, 1).lq, 2)}. Aun así la espera coincide, y esa es la que se compara con la meta.`],
    ['¿Por qué una sola fila es mejor que una por caja?', `Ninguna caja queda libre mientras otra fila espera. Con 2 cajas: ${fmt(f2.wq)} min contra ${fmt(org.wq)} min.`],
    ['¿Cómo saben que el programa calcula bien?', 'Se comparó con la hoja a mano (los 6 indicadores coinciden) y con una simulación de 60 000 minutos de clientes al azar (sección 6).'],
    ['¿De dónde salen los 5 minutos de meta?', 'Es una meta propuesta por el equipo para evaluar el servicio. Se puede cambiar en la simulación.'],
    ['¿Qué limitaciones tiene el trabajo?', 'Son solo 90 minutos de un sábado en tres cajas, y los resultados de 2 o más cajas vienen del modelo, no de observar esas cajas abiertas. Por eso los números son aproximados.'],
    ['¿Qué harían después?', 'Medir las llegadas cada 10 minutos y la espera real con 2 cajas abiertas, para confirmar el resultado.'],
  ];

  return (
    <Seccion numero="9" titulo="Presentación y defensa" intro="Todo lo que necesitas para exponer: dónde está cada requisito, un guion con tiempos, la demostración paso a paso y las preguntas más probables.">
      <Tarjeta titulo="Requisitos del trabajo y dónde se cumplen">
        <Tabla
          centrar={false}
          cols={['Requisito', 'Dónde está', '']}
          filas={secciones.slice(0, 8).map((s, i) => [
            `${i + 1}. ${s.titulo}`,
            s.cumple,
            <button key={s.id} type="button" className="pr-boton-texto" onClick={() => irA(i)}>Ir a la sección</button>,
          ])}
        />
      </Tarjeta>

      <Tarjeta titulo="Guion sugerido (9 minutos)">
        <Tabla centrar={false} cols={['Parte', 'Tiempo', 'Qué decir']} filas={guion} />
      </Tarjeta>

      <Tarjeta titulo="Demostración en vivo, paso a paso">
        <ol className="pr-pasos pr-pasos-vertical">
          {demo.map((d) => (
            <li key={d}>{d}</li>
          ))}
        </ol>
        <Nota>Consejo: usa las flechas del teclado ← → para pasar de una sección a otra, y el botón «Modo presentación» para letras más grandes.</Nota>
      </Tarjeta>

      <Tarjeta titulo="Preguntas probables y cómo responder">
        <div className="pr-qa">
          {preguntas.map(([q, a]) => (
            <details key={q}>
              <summary>{q}</summary>
              <p>{a}</p>
            </details>
          ))}
        </div>
      </Tarjeta>
    </Seccion>
  );
}
