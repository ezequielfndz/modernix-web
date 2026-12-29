# Sistema de diseño de Modernix

Base: banco de trabajo (gabinete al centro, piezas como ranuras), con explicaciones de compatibilidad y medidor de consumo.

## Color

| Token | Oscuro | Claro | Uso |
| --- | --- | --- | --- |
| bg | #17181a | #e9e7e1 | Fondo |
| surface | #202225 | #f6f5f1 | Paneles |
| ink | #f1efe9 | #17181a | Texto |
| muted | #a5a39c | #55544f | Texto secundario |
| line | #37393d | #c6c3ba | Bordes |
| accent | #ff6a13 | #a83d00 | Acción y pieza activa |
| on-accent | #17181a | #ffffff | Texto sobre accent |
| ok | #5bc98c | #1d6b42 | Compatible, en stock |
| warn | #ffc53d | #754e00 | Poco margen, últimas unidades |
| error | #ff7b72 | #b3261e | Incompatible |

El estado nunca se comunica solo con color: siempre lleva texto.

## Tipografía
- Títulos, precios y marca: Barlow Condensed 700
- Texto e interfaz: Barlow 400, 500 y 600
- Escala: 14, 16, 18, 26, 32, 52, 84 px

## Espacio y forma
- Múltiplos de 4: 4, 8, 12, 16, 24, 32
- Esquinas rectas, bordes de 1 px (2 px en lo seleccionado)
- Sin sombras ni degradados

## Componentes
- **Botón:** primario (accent) y secundario (borde). Alto mínimo 44 px.
- **Ranura:** estados lista, eligiendo y falta.
- **Opción de pieza:** nombre, precio y dato clave; borde accent si está elegida.
- **Explicación:** barra lateral ok, warn o error, con título y motivo.
- **Medidor de consumo:** watts estimados sobre la capacidad de la fuente.
- **Fila de producto:** columnas alineadas para comparar.

## Movimiento
- Presionar: escala 0.97 en 120 ms
- Pieza entrando al gabinete: hasta 300 ms, `cubic-bezier(0.23, 1, 0.32, 1)`
- Cambio de tema y teclado: sin animación
- Con movimiento reducido: solo fundidos

## Celular
El gabinete arriba, las opciones abajo y el total fijo al pie.
