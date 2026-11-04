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
1. Abre la app y crea la cuenta de administradora.
2. Menú **Respaldo → Cargar datos de demostración**. Carga ~27 medicamentos con
   existencias, 15 días de ventas y alertas de ejemplo. El vendedor de prueba usa el código **1234**.
3. En **Caja**, abre el turno y vende frente al cliente.

> Los precios y existencias de la demostración son inventados. No uses la
> demostración en una farmacia que ya trabaja con datos reales: reemplaza los datos actuales.

## Desarrollo
App estática (HTML, CSS y JS), sin compilación:

```bash
npx --yes serve -l 3016
```
