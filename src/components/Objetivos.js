import React from 'react';
import { Seccion, Tarjeta, Tabla, Nota } from './ui';
import { RESUMEN, META_ESPERA } from './datosBravo';
import { indicadores, calcularEscenarios, filaPorCaja, fmt } from './colas';

export default function Objetivos() {
  const c = RESUMEN[0];
  const esc = calcularEscenarios(c.lambda, c.mu, 5, META_ESPERA);
  const f2 = esc.filas[1];
  const una = filaPorCaja(c.lambda, c.mu, 2);
  const mod = RESUMEN.map((r) => indicadores(r.lambda, r.mu, 1));
  const difWq = Math.max(...RESUMEN.map((r, i) => Math.abs(((mod[i].wq - r.wqObs) / r.wqObs) * 100)));

  const filas = [
    [
      'E1',
      'Calcular las tasas de llegada (λ) y de atención (μ) de las cajas 22, 19 y 16 con 90 minutos de observación.',
      '3 pares de valores (λ, μ)',
      `λ = ${RESUMEN.map((r) => fmt(r.lambda, 4)).join(' · ')}`,
    ],
    [
      'E2',
      'Representar cada caja con el modelo M/M/1 y calcular ρ, Lq y Wq.',
      'Los 3 indicadores por caja, con ρ < 1',
      `ρ ≈ ${fmt(mod[0].rho * 100, 1)} % · Lq = ${fmt(mod[0].lq)} · Wq = ${fmt(mod[0].wq)} min`,
    ],
    [
      'E3',
      'Validar el modelo comparándolo con lo observado.',
      'Diferencia en la espera (Wq) menor al 5 % (criterio propuesto)',
      `Diferencia en Wq: ${fmt(difWq, 2)} %`,
    ],
    [
      'E4',
      'Comparar al menos 3 escenarios de cajas (1, 2 y 3) con el tiempo total CT = k + Lq.',
      '3 escenarios o más, con el mínimo marcado',
      `Mínimo: ${esc.mejor.k} cajas, CT = ${fmt(esc.mejor.ct)} h`,
    ],
    [
      'E5',
      'Comparar una sola fila con una fila por caja usando 2 cajas.',
      'Espera (Wq) de cada forma',
      `Una sola fila ${fmt(f2.wq)} min · una fila por caja ${fmt(una.wq)} min`,
    ],
    [
      'E6',
      `Recomendar cuántas cajas abrir para que la espera sea de ${META_ESPERA} min o menos.`,
      `Wq ≤ ${META_ESPERA} min con la menor cantidad de cajas`,
      `${esc.primeraQueCumple.k} cajas, Wq = ${fmt(esc.primeraQueCumple.wq)} min`,
    ],
  ];

  return (
    <Seccion numero="2" titulo="Objetivos" intro="Un objetivo general y objetivos específicos que se pueden medir. La última columna es el resultado que se obtuvo.">
      <Tarjeta titulo="Objetivo general" clase="pr-destacada">
        <p className="pr-pregunta">
          Determinar cuántas cajas debe abrir el supermercado Bravo en la hora de más clientes para que la espera sea de {META_ESPERA} minutos o menos, minimizando el tiempo total perdido (cajeros más espera de clientes).
        </p>
      </Tarjeta>

      <Tarjeta titulo="Objetivos específicos">
        <Tabla
          centrar={false}
          cols={['N.º', 'Objetivo', 'Cómo se mide', 'Resultado']}
          filas={filas}
        />
        <Nota>Los criterios de medición, como el 5 % de diferencia en E3, son propuestos por el equipo para evaluar el trabajo.</Nota>
      </Tarjeta>
    </Seccion>
  );
}
