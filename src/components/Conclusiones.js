import React from 'react';
import { Seccion, Tarjeta, Tabla, Nota } from './ui';
import { RESUMEN, META_ESPERA } from './datosBravo';
import { indicadores, calcularEscenarios, calcularAhorros, filaPorCaja, fmt } from './colas';

export default function Conclusiones() {
  const c = RESUMEN[0];
  const m = indicadores(c.lambda, c.mu, 1);
  const esc = calcularEscenarios(c.lambda, c.mu, 5, META_ESPERA);
  const [f1, f2, f3] = esc.filas;
  const ah = calcularAhorros(esc.filas);
  const org = filaPorCaja(c.lambda, c.mu, 2);
  const difLq = ((m.lq - c.lqObs) / c.lqObs) * 100;

  const conclusiones = [
    ['1. Situación actual', 'Con 1 caja, un cliente espera más de lo que se quiere. La fila es larga y la caja casi no descansa.', `Espera ${fmt(c.wqObs)} min (meta ${META_ESPERA}) · fila de ${fmt(c.lqObs, 1)} personas · caja ocupada ${fmt(m.rho * 100, 2)} %`],
    ['2. Validación', 'El modelo coincide con lo observado en la espera y en el uso de la caja. La fila real fue más larga que la del modelo.', `Wq: ${fmt(c.wqObs)} observado contra ${fmt(m.wq)} del modelo · Lq: ${fmt(c.lqObs, 1)} contra ${fmt(m.lq)} (${fmt(difLq, 0)} %)`],
    ['3. Escenarios', 'Al abrir una segunda caja la espera casi desaparece, y con más cajas ya casi no cambia. La meta se cumple desde 2 cajas.', `Wq: ${fmt(f1.wq)} min (1 caja) → ${fmt(f2.wq)} (2) → ${fmt(f3.wq)} (3)`],
    ['4. Organización de las filas', 'Una sola fila da mejor resultado que una fila por caja. Con 2 cajas, la espera baja al juntar las filas.', `2 cajas: ${fmt(f2.wq)} min (una sola fila) contra ${fmt(org.wq)} min (una fila por caja)`],
    ['5. Costo en tiempo', 'El tiempo total (cajeros más espera) es menor con 2 cajas. Agregar la segunda caja compensa y la tercera no.', `CT: ${fmt(f1.ct)} h (1 caja) · ${fmt(f2.ct)} h (2 cajas, el mínimo) · ${fmt(f3.ct)} h (3 cajas) · ahorro 1→2: ${fmt(ah[0].ahorro)} h; 2→3: ${fmt(ah[1].ahorro)} h`],
  ];

  const recomendaciones = [
    [`1. Decisión principal: abrir 2 cajas en la hora de más clientes`, `Con 2 cajas se cumple la meta y el tiempo total es el más bajo. Una tercera caja casi no mejora la espera y solo suma horas de cajero.`, `Espera de ${fmt(f2.wq)} min (meta ${META_ESPERA}) · tiempo total ${fmt(f2.ct)} h · uso de cada caja ${fmt(f2.rho * 100, 1)} % · la tercera caja ahorra solo ${fmt(ah[1].ahorro)} h`],
    ['2. Organización: una sola fila para las cajas abiertas', 'Es la forma que menos espera da. El primero que llega usa la primera caja libre.', `2 cajas: ${fmt(f2.wq)} min con una sola fila contra ${fmt(org.wq)} min con una fila por caja`],
    ['3. Si cambia la cantidad de clientes: abrir o cerrar cajas según el uso', 'Si una sola caja pasa de 80 % de uso, abrir la segunda. Si hay 3 cajas abiertas y casi no hay fila, cerrar una.', `Uso con 1 caja: ${fmt(f1.rho * 100, 2)} % · con 2 cajas: ${fmt(f2.rho * 100, 2)} % · con 3 cajas: ${fmt(f3.rho * 100, 2)} % (la tercera ahorra solo ${fmt(ah[1].ahorro)} h)`],
    ['4. Medir después', 'Contar las llegadas cada 10 minutos y medir la espera real, para confirmar estos resultados.', `Referencia: ${c.totalLlegadas} llegadas en 90 min (Caja 22) · espera observada ${fmt(c.wqObs)} min · meta ${META_ESPERA} min`],
  ];

  return (
    <Seccion numero="8" titulo="Conclusiones y recomendaciones" intro="Cada conclusión y cada recomendación se apoya en un número de las secciones anteriores.">
      <Tarjeta titulo="Recomendación final" clase="pr-destacada">
        <p className="pr-pregunta">Abrir <strong>2 cajas</strong> en la hora de más clientes, con una sola fila: espera de {fmt(f2.wq)} min y tiempo total de {fmt(f2.ct)} horas.</p>
      </Tarjeta>

      <Tarjeta titulo="Conclusiones">
        <Tabla centrar={false} cols={['Tema', 'Conclusión', 'Número que la respalda']} filas={conclusiones} />
      </Tarjeta>

      <Tarjeta titulo="Recomendaciones">
        <Tabla centrar={false} cols={['Recomendación', 'Qué hacer y por qué', 'Número que la respalda']} filas={recomendaciones} />
      </Tarjeta>

      <Tarjeta titulo="Límites del trabajo">
        <p>
          Los datos son de solo 90 minutos de un sábado y los resultados de 2, 3, 4 y 5 cajas salen de las fórmulas del modelo con las llegadas ({c.totalLlegadas} en 90 min) y la atención (1 min 51 s) de la Caja 22, no de observar esas cajas abiertas. La espera con una fila por caja se calculó repartiendo los clientes en partes iguales entre las 2 cajas (modelo M/M/1). Se supuso que las llegadas y los tiempos de atención varían al azar (Poisson y exponencial). Por eso los números son aproximados: la fila real fue más larga que la del modelo ({fmt(c.lqObs, 1)} contra {fmt(m.lq)} personas).
        </p>
      </Tarjeta>
    </Seccion>
  );
}
