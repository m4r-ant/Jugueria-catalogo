# Catálogo de la juguería

Carta digital con pedido por WhatsApp. El cliente elige sus productos, arma el pedido y se abre WhatsApp con el mensaje escrito.

## Cómo verla

Abre `index.html` con doble clic. No hay que instalar nada.

## Cómo cambiar productos y precios

Todo se edita en `carta.js`: nombre, número de WhatsApp, horario, medios de pago, productos y precios.

- Número de WhatsApp: con código de país y sin espacios, por ejemplo `51999888777`. Si está vacío, WhatsApp pregunta a quién enviar el mensaje.
- Fotos: guárdalas en una carpeta `fotos` y escribe `foto: "fotos/papaya.jpg"` en el producto. Sin foto se muestra un dibujo.
- Precios: `{ Vaso: 7 }` o, con varios tamaños, `{ Vaso: 7, Jarra: 13 }`.
- Producto agotado: agrega `agotado: true`.

## Pendiente

- Confirmar la lista de jugos y rellenos, poner los precios (hoy están en `null` y se ven como "Precio por confirmar") y cambiar a `ejemplo: false`.
- Nombre, logo, número de WhatsApp, horario y dirección.
- Publicarla en internet y crear el código QR.
