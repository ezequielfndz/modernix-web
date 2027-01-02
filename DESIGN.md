# Sistema de diseño de Modernix

Base: banco de trabajo (gabinete al centro, piezas como ranuras), con explicaciones de compatibilidad y medidor de consumo.

## Color

| Token | Oscuro | Claro | Uso |
| --- | --- | --- | --- |
| bg | #000e1f | #f4f4f4 | Fondo |
| surface | #0b1b30 | #ffffff | Paneles |
| ink | #ffffff | #000e1f | Texto |
| muted | #a7b0bd | #5b636e | Texto secundario |
| line | #24354d | #dcdddf | Separadores |
| control | #6b7c96 | #7b838f | Borde de botones y campos (3:1) |
| accent | #8b97ff | #0000c5 | Acción y pieza activa |
| on-accent | #000e1f | #ffffff | Texto sobre accent |
| spark | #ff7a1a | #ff7a1a | Detalles de portada, subrayados y bordes; sobre él, texto #000e1f |
| ok | #5bc98c | #1d6b42 | Compatible, en stock |
| warn | #ffc53d | #754e00 | Poco margen, últimas unidades |
| error | #ff7b72 | #b3261e | Incompatible |

El estado nunca se comunica solo con color: siempre lleva texto.

## Tipografía
- Una sola familia: Outfit
- Títulos, precios y marca: 900
- Texto e interfaz: 400, 500, 600 y 700
- Escala: 14, 16, 18, 26, 32, 52, 84 px

## Espacio y forma
- Múltiplos de 4: 4, 8, 12, 16, 24, 32
- Botones, campos y opciones: píldora (30 px o más)
- Paneles y listas: esquinas rectas
- Bordes de 1 px (2 px en lo seleccionado)
- Sin sombras ni degradados

## Componentes
- **Botón:** primario (accent relleno) y secundario (borde control), píldora. Alto mínimo 44 px.
- **Ranura:** estados lista, eligiendo y falta.
- **Opción de pieza:** nombre, precio y dato clave; borde accent si está elegida.
- **Explicación:** barra lateral ok, warn o error, con título y motivo.
- **Medidor de consumo:** watts estimados sobre la capacidad de la fuente.
- **Fila de producto:** columnas alineadas para comparar.

## Imágenes
- Renders 3D estilo cartoon, en tres cuartos, con luz desde arriba a la izquierda
- Paleta: azul marino, cobalto y blanco roto
- Fondo transparente, sin texto, logos ni marcas
- WebP de 640 px en `public/img/`, sobre el fondo `plate`
- Son decorativas cuando el texto de al lado ya nombra la pieza (`alt` vacío)

## Movimiento
- Logo: se llena con una ola en 4,5 s, una sola vez por carga
- Olas en accent con poca opacidad, solo en el pie, ciclos de 18 y 28 s
- Movimiento suave: entrada de portada (500 ms), aparición al hacer scroll, tarjetas que suben 4 px. Solo opacity y transform, y nada con "reducir movimiento"
- Presionar: escala 0.97 en 120 ms
- Pieza entrando al gabinete: hasta 300 ms, `cubic-bezier(0.23, 1, 0.32, 1)`
- Cambio de tema y teclado: sin animación
- Con movimiento reducido: solo fundidos

## Boceto 3D
- Cajas planas con borde, colores del tema. Naranja: pieza que se está eligiendo. Rojo: pieza que choca.
- Las medidas salen de la ficha; las externas del gabinete se derivan (boceto aproximado).
- La pieza nueva entra desde el lado abierto en 380 ms (ease-out). Solo se dibuja cuando algo cambia.
- Vista plana si no hay WebGL o se pide menos movimiento.

## Celular
El gabinete arriba, las opciones abajo y el total fijo al pie.
