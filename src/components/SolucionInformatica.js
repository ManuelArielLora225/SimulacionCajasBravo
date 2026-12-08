import React from 'react';
import { Seccion, Tarjeta, Tabla } from './ui';
import SimuladorCajas from './SimuladorCajas';

export default function SolucionInformatica() {
  return (
    <Seccion
      numero="5"
      titulo="Solución informática"
      intro="El problema se resolvió con tres herramientas. Abajo está la simulación web funcionando: cambia los datos y mira el resultado."
    >
      <Tarjeta titulo="Herramientas usadas">
        <Tabla
          centrar={false}
          cols={['Herramienta', 'Para qué se usó']}
          filas={[
            ['Cálculo a mano', 'Validar el modelo M/M/1 de la Caja 22 paso a paso (ρ, P₀, Lq, Wq, L, W).'],
            ['Hoja de cálculo (Excel / Google Sheets)', 'Organizar los datos observados, calcular λ y μ, y armar la tabla de costo en tiempo para 1 a 5 cajas.'],
            ['Simulación web (React, esta página)', 'Calcular el modelo M/M/k con los datos que se cambien y simular clientes y cajas al azar en pantalla.'],
          ]}
        />
      </Tarjeta>

      <Tarjeta titulo="Cómo se usa la simulación">
        <ol className="pr-pasos pr-pasos-vertical">
          <li>Cambia los datos de partida (llegadas, tiempo de atención, meta). Todo lo de abajo se recalcula al instante.</li>
          <li>Lee el ticket de recomendación y revisa las tablas de costo y de lo que se gana al agregar una caja.</li>
          <li>En «Míralo en acción» elige cuántas cajas abrir y si hay una o varias filas. Los clientes se ponen rojos cuando pasan la meta de espera.</li>
        </ol>
      </Tarjeta>

      <SimuladorCajas mostrarEncabezado={false} />
    </Seccion>
  );
}
