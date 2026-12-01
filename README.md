# Farmacia — ventas, caja e inventario

App web instalable (PWA) para una farmacia pequeña. Funciona sin internet y
guarda los datos en el propio dispositivo (IndexedDB), sin servidor.

## Qué hace
- **Vender** por unidad (tableta suelta), por **blíster** o por **caja**. Cada venta
  descuenta las existencias en la unidad más pequeña. No deja vender lo agotado
  ni lo vencido, ni más de lo que hay.
- **Inventario**: existencias por caja/blíster/unidad, entradas de mercadería,
  conteo del estante, bajas, y alertas de **por agotarse**, **por vencer** (60 días) y **vencido**.
- **Caja**: abrir y cerrar turno contando el efectivo, con gastos e ingresos.
- **Código de vendedor** (4 números) para saber quién hizo cada venta.
- **Reportes** (administrador): ventas por día, semana y mes, y ganancia.
- **Recibo**: se comparte como imagen o se imprime por Bluetooth (Bluefy).
- **Respaldo**: descarga y restauración de todos los datos.

## Para mostrarla a una farmacia
La app abre directo en **Venta**, sin inicio de sesión. La primera vez carga sola
la farmacia de demostración: 37 productos con foto, 15 días de ventas y la caja de hoy abierta.
- Buscador grande (nombre, principio activo, laboratorio o código de barras) y alertas de vencimiento y stock bajo.
- Pestañas: Venta, Inventario, Caja y Reportes (más Respaldo y Usuarios). En tablet vertical pasan abajo.
- El botón del perfil (arriba a la derecha) permite cambiar entre Administración y Caja.
- Respaldo → "Cargar datos de demostración" restablece los datos de ejemplo.
- Créditos de las fotos (Unsplash): `creditos.html`.

> Los nombres, laboratorios, precios y existencias de la demostración son inventados.

## Desarrollo
App estática (HTML, CSS y JS), sin compilación:

```bash
npx --yes serve -l 3016
```
