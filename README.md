# Galaxy's Hats (catálogo)

Sitio **estático** (HTML/CSS/JS) para mostrar gorras, agregar al carrito y generar el pedido por WhatsApp con:
- Lista de productos + cantidades
- Precios + total
- **Enlace** a la imagen de cada producto

## Cómo abrirlo
- Opción fácil: abre `index.html` con tu navegador.
- Opción pro (recomendado): levanta un servidor local para que los links a imágenes queden bonitos.

### Servidor local (cualquiera de estos)

**Python**
```bash
python -m http.server 8000
```
Luego abre: `http://localhost:8000`

**Node (si ya tienes npm)**
```bash
npx serve .
```

## Personalizar datos
En `app.js` (al inicio) cambia:
- `whatsappPhoneE164`: tu número en formato E.164 sin `+` (ej. `521234567890`).
- `email`
- `city`
- `deliveryNote`

## Cambiar / agregar productos
En `app.js` edita el arreglo `productos`.
Campos:
- `id` (único)
- `nombre`
- `marca`
- `precio` (número)
- `stock` (número)
- `imagen` (ruta, ej. `img/mi_gorra.png`)
- `detalles` (lista)

## Imágenes
Las imágenes están en `/img`. Puedes reemplazarlas por las tuyas.
- Si mantienes el mismo nombre de archivo, no tienes que tocar el código.
- Si cambias nombres, actualiza `imagen` en `app.js`.

Listo.
