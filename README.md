# Juguería Irma

Carta digital con pedido por WhatsApp. El cliente elige sus productos, arma el pedido y se abre WhatsApp con el mensaje escrito.

## Cómo verla

Abre `index.html` con doble clic. No hay que instalar nada.

## Cómo cambiar productos y precios

Todo se edita en `carta.js`: nombre, número de WhatsApp, horario, medios de pago, productos, precios y lo que gira en la portada.

- Número de WhatsApp: con código de país y sin espacios, por ejemplo `51947851232`.
- Fotos: están en la carpeta `fotos`. Para usar una foto propia, reemplaza el archivo con el mismo nombre o cambia `foto` en el producto. Si cambias una, borra también su archivo de la carpeta `giros` (las vueltas en 3D de la portada).
- Delivery: en `DELIVERY` se cambia el mínimo, los tramos y la distancia máxima. La distancia es aproximada (línea recta más 30 %).
- Ubicación de la juguería: `LOCAL`.
- Frutas junto al vaso: `frutas` en cada producto. Las imágenes están en `fotos/frutas`.
- Calificación: las estrellas llevan a Google Maps. El enlace está en `LOCAL.calificar`.
- Jugos con y sin leche: `leche: "sin"`, `"con"` o `"ambas"`. Con `"ambas"` el jugo sale en las dos listas y se pregunta al cliente.
- Precios: `{ Vaso: 7 }` o, con varios tamaños, `{ Vaso: 7, Jarra: 13 }`.
- Vaso descartable: `DESCARTABLE` es lo que se suma por cada vaso. Se aplica a las categorías con `vaso: true`.
- Producto agotado: agrega `agotado: true`.

- Horario: `horario` dentro de `NEGOCIO`. Fuera de hora se puede armar el pedido, pero no enviarlo por WhatsApp.
- Extractos: `ingredientes` y `mezcla` son lo que el cliente puede combinar.

## Seguridad

- La página no guarda datos en ningún servidor ni usa claves. Lo que un visitante cambie en su navegador solo lo ve él.
- El mensaje de WhatsApp lo puede editar el cliente antes de enviarlo. Por eso cada pedido trae el enlace "Comprobar precios": al abrirlo, la página calcula de nuevo el total con los precios de `carta.js`. Antes de aceptar un pedido, compara ese total con el del mensaje y revisa que el enlace empiece con la dirección de la juguería.
- `_headers` tiene las protecciones del navegador. Lo leen Cloudflare Pages y Netlify.
- Los precios publicados cambian solo cuando alguien con acceso al repositorio sube cambios. Activa la verificación en dos pasos en GitHub y en el servicio donde se publique.

## Pendiente

- Dirección escrita.
- Número de Yape.
- Reemplazar las imágenes 3D de las comidas por fotos reales, si se quiere.
- Crear el código QR cuando la página esté publicada.
