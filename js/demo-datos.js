/**
 * demo-datos.js — Carga datos de demostración para MOSTRAR la app a una
 * farmacia: ~28 productos, 15 días de ventas, cajas cerradas y movimientos.
 * Todo es inventado (precios de referencia, sin datos de personas reales).
 * Reemplaza productos, ventas, cajas, gastos, bancos y movimientos; conserva
 * los usuarios y agrega un vendedor de prueba con código 1234.
 */

const DemoDatos = (() => {
  // unidad: nombre de la unidad base; b = unidades por blíster; c = unidades por caja.
  // pu/pb/pc: precios de unidad/blíster/caja; costoCaja o costoU; stock en unidades base.
  // venceDias: días desde hoy (negativo = ya vencido).
  const CATALOGO = [
    { n: 'Acetaminofén 500 mg', cat: 'Dolor y fiebre', u: 'Tableta', b: 10, c: 100, pu: 1.0, pb: 8, pc: 70, costoCaja: 45, min: 100, stock: 345, venceDias: 520, pop: 5 },
    { n: 'Ibuprofeno 400 mg', cat: 'Dolor y fiebre', u: 'Tableta', b: 10, c: 100, pu: 1.5, pb: 12, pc: 105, costoCaja: 70, min: 100, stock: 260, venceDias: 430, pop: 4 },
    { n: 'Diclofenaco 50 mg', cat: 'Dolor y fiebre', u: 'Tableta', b: 10, c: 100, pu: 1.25, pb: 10, pc: 90, costoCaja: 55, min: 80, stock: 180, venceDias: 38, pop: 2 },
    { n: 'Naproxeno 550 mg', cat: 'Dolor y fiebre', u: 'Tableta', b: 10, c: 100, pu: 2.5, pb: 22, pc: 200, costoCaja: 110, min: 50, stock: 70, venceDias: -12, pop: 1 },
    { n: 'Loratadina 10 mg', cat: 'Alergias', u: 'Tableta', b: 10, c: 100, pu: 1.75, pb: 15, pc: 130, costoCaja: 80, min: 60, stock: 120, venceDias: 380, pop: 3 },
    { n: 'Cetirizina 10 mg', cat: 'Alergias', u: 'Tableta', b: 10, c: 100, pu: 2.0, pb: 17, pc: 150, costoCaja: 90, min: 60, stock: 90, venceDias: 300, pop: 2 },
    { n: 'Omeprazol 20 mg', cat: 'Estómago', u: 'Cápsula', b: 14, c: 56, pu: 2.5, pb: 30, pc: 110, costoCaja: 54, min: 28, stock: 168, venceDias: 450, pop: 3 },
    { n: 'Antiácido masticable', cat: 'Estómago', u: 'Tableta', b: 12, c: 0, pu: 1.25, pb: 12, pc: 0, costoU: 0.5, min: 48, stock: 120, venceDias: 330, pop: 2 },
    { n: 'Loperamida 2 mg', cat: 'Estómago', u: 'Cápsula', b: 6, c: 0, pu: 2.0, pb: 10, pc: 0, costoU: 0.9, min: 30, stock: 22, venceDias: 260, pop: 1 },
    { n: 'Sales de rehidratación oral', cat: 'Estómago', u: 'Sobre', b: 0, c: 20, pu: 7.0, pb: 0, pc: 120, costoCaja: 84, min: 20, stock: 60, venceDias: 500, pop: 3 },
    { n: 'Sal de uvas', cat: 'Estómago', u: 'Sobre', b: 0, c: 50, pu: 3.5, pb: 0, pc: 150, costoCaja: 100, min: 25, stock: 80, venceDias: 600, pop: 2 },
    { n: 'Antigripal (con clorfeniramina)', cat: 'Tos y gripe', u: 'Tableta', b: 12, c: 120, pu: 1.25, pb: 12, pc: 100, costoCaja: 60, min: 60, stock: 192, venceDias: 410, pop: 4 },
    { n: 'Jarabe para la tos 120 ml', cat: 'Tos y gripe', u: 'Frasco', b: 0, c: 12, pu: 38, pb: 0, pc: 400, costoCaja: 288, min: 4, stock: 14, venceDias: 280, pop: 2 },
    { n: 'Pastillas para la garganta', cat: 'Tos y gripe', u: 'Tableta', b: 8, c: 0, pu: 1.0, pb: 7, pc: 0, costoU: 0.4, min: 40, stock: 160, venceDias: 350, pop: 2 },
    { n: 'Vitamina C 500 mg', cat: 'Vitaminas', u: 'Tableta', b: 10, c: 100, pu: 1.5, pb: 12, pc: 100, costoCaja: 60, min: 80, stock: 300, venceDias: 700, pop: 4 },
    { n: 'Complejo B', cat: 'Vitaminas', u: 'Tableta', b: 10, c: 100, pu: 1.75, pb: 14, pc: 120, costoCaja: 70, min: 60, stock: 150, venceDias: 640, pop: 2 },
    { n: 'Multivitamínico', cat: 'Vitaminas', u: 'Tableta', b: 10, c: 100, pu: 2.25, pb: 18, pc: 160, costoCaja: 95, min: 60, stock: 110, venceDias: 560, pop: 2 },
    { n: 'Hidrocortisona crema 1% (15 g)', cat: 'Piel', u: 'Tubo', b: 0, c: 0, pu: 28, pb: 0, pc: 0, costoU: 17, min: 4, stock: 12, venceDias: 33, pop: 1 },
    { n: 'Pomada antibiótica (15 g)', cat: 'Piel', u: 'Tubo', b: 0, c: 0, pu: 25, pb: 0, pc: 0, costoU: 15, min: 4, stock: 0, venceDias: 240, pop: 1 },
    { n: 'Colirio lubricante', cat: 'Ojos', u: 'Frasco', b: 0, c: 0, pu: 42, pb: 0, pc: 0, costoU: 26, min: 3, stock: 8, venceDias: 390, pop: 1 },
    { n: 'Alcohol 70% (120 ml)', cat: 'Primeros auxilios', u: 'Frasco', b: 0, c: 24, pu: 9, pb: 0, pc: 190, costoCaja: 132, min: 12, stock: 36, venceDias: 800, pop: 3 },
    { n: 'Algodón (50 g)', cat: 'Primeros auxilios', u: 'Pieza', b: 0, c: 0, pu: 8, pb: 0, pc: 0, costoU: 5, min: 10, stock: 20, venceDias: 0, pop: 1 },
    { n: 'Gasas estériles', cat: 'Primeros auxilios', u: 'Pieza', b: 0, c: 0, pu: 6, pb: 0, pc: 0, costoU: 3.5, min: 15, stock: 40, venceDias: 700, pop: 1 },
    { n: 'Curitas adhesivas', cat: 'Primeros auxilios', u: 'Pieza', b: 0, c: 100, pu: 0.75, pb: 0, pc: 60, costoCaja: 30, min: 50, stock: 300, venceDias: 900, pop: 3 },
    { n: 'Jeringa 5 ml', cat: 'Primeros auxilios', u: 'Pieza', b: 0, c: 100, pu: 3, pb: 0, pc: 250, costoCaja: 160, min: 30, stock: 130, venceDias: 800, pop: 1 },
    { n: 'Mascarilla desechable', cat: 'Primeros auxilios', u: 'Pieza', b: 0, c: 50, pu: 1.0, pb: 0, pc: 40, costoCaja: 22, min: 40, stock: 200, venceDias: 700, pop: 2 },
    { n: 'Termómetro digital', cat: 'Primeros auxilios', u: 'Pieza', b: 0, c: 0, pu: 45, pb: 0, pc: 0, costoU: 28, min: 2, stock: 6, venceDias: 0, pop: 1 },
  ];

  const BANCOS = ['Banrural', 'BAM', 'Banco Industrial'];

  function crearGenerador(semilla) {
    let s = semilla;
    const rnd = () => ((s = (s * 1664525 + 1013904223) % 4294967296) / 4294967296);
    return { rnd, pick: (a) => a[Math.floor(rnd() * a.length)] };
  }

  function fechaISOEnDias(dias) {
    const d = new Date();
    d.setDate(d.getDate() + dias);
    d.setMinutes(d.getMinutes() - d.getTimezoneOffset());
    return d.toISOString().slice(0, 10);
  }

  async function cargar() {
    const U = FarmaciaUtil;
    const { rnd, pick } = crearGenerador(20261104);

    // Vendedor de prueba con código 1234 (si ya existe un código igual, se reutiliza al vendedor).
    const usuarios = await DB.obtenerTodos(DB.STORES.USUARIOS);
    let vendedor = usuarios.find((u) => u.rol === 'vendedor' && u.nombre === 'Vendedor Demo');
    if (!vendedor) {
      try {
        vendedor = await Auth.crearVendedor({ nombre: 'Vendedor Demo', pin: '1234' });
      } catch (err) {
        vendedor = usuarios.find((u) => u.rol === 'vendedor') || null;
      }
    }
    const admin = usuarios.find((u) => u.rol !== 'vendedor') || usuarios[0];
    const idVendedor = (vendedor || admin).id;
    const idAdmin = admin.id;

    // ---- Productos ----
    const productos = CATALOGO.map((d, i) => {
      const costoUnidad = d.costoU != null ? d.costoU : Math.round((d.costoCaja / d.c) * 10000) / 10000;
      return {
        id: i + 1,
        nombre: d.n,
        categoria: d.cat,
        unidad: d.u,
        unidadesPorBlister: d.b,
        unidadesPorCaja: d.c,
        precioUnidad: d.pu,
        precioBlister: d.pb,
        precioCaja: d.pc,
        costoUnidad,
        stockUnidades: d.stock,
        stockMinimo: d.min,
        vence: d.venceDias === 0 ? '' : fechaISOEnDias(d.venceDias),
        activo: true,
        creadoEn: Date.now() - 30 * 86400000,
        _pop: d.pop,
      };
    });
    const pool = [];
    productos.forEach((p) => { for (let k = 0; k < p._pop; k++) pool.push(p); });

    const bancos = BANCOS.map((nombre, i) => ({ id: i + 1, nombre }));

    // ---- 15 días de ventas ----
    const ahora = Date.now();
    const DIAS = 15;
    const ventas = [];
    const detalle = [];
    const cajas = [];
    let idVenta = 0;
    let idDetalle = 0;
    let idCaja = 0;

    for (let d = DIAS - 1; d >= 0; d--) {
      const base = new Date(ahora);
      base.setHours(0, 0, 0, 0);
      base.setDate(base.getDate() - d);
      const dow = base.getDay();
      if (dow === 0) continue; // domingo cerrado
      const apertura = new Date(base).setHours(7, 45, 0, 0);
      const cierre = new Date(base).setHours(19, 30, 0, 0);
      const limite = d === 0 ? ahora - 5 * 60000 : cierre - 30 * 60000;
      if (limite <= apertura + 40 * 60000) continue;
      const n = dow === 5 || dow === 6 ? 16 + Math.floor(rnd() * 8) : 9 + Math.floor(rnd() * 7);
      const montoInicial = 300;
      const cajaId = ++idCaja;

      const delDia = [];
      for (let i = 0; i < n; i++) {
        const fecha = Math.round(apertura + 20 * 60000 + rnd() * (limite - apertura - 20 * 60000));
        const lineas = [];
        const usados = new Set();
        const k = 1 + Math.floor(rnd() * 3.3);
        for (let j = 0; j < k; j++) {
          const p = pick(pool);
          if (usados.has(p.id)) continue;
          usados.add(p.id);
          const pres = U.presentaciones(p);
          const r = rnd();
          // Casi siempre blíster o unidad; la caja es poco frecuente.
          const elegida = pres.length === 1 ? pres[0]
            : r < 0.45 ? pres[0]
            : r < 0.9 ? (pres[1] || pres[0])
            : pres[pres.length - 1];
          const cantidad = elegida.tipo === 'unidad' && p.unidad === 'Tableta' ? 1 + Math.floor(rnd() * 6) : 1 + Math.floor(rnd() * 2);
          const subtotal = U.redondear2(elegida.precio * cantidad);
          const costo = U.costoDe(p, elegida);
          lineas.push({ p, elegida, cantidad, subtotal, ganancia: U.redondear2(subtotal - costo * cantidad), costo });
        }
        if (!lineas.length) continue;
        const rm = rnd();
        const metodoPago = rm < 0.72 ? 'efectivo' : rm < 0.88 ? 'tarjeta' : 'deposito';
        delDia.push({ fecha, lineas, metodoPago, banco: metodoPago === 'efectivo' ? null : pick(bancos) });
      }
      delDia.sort((a, b) => a.fecha - b.fecha);

      let efectivo = 0;
      for (const v of delDia) {
        const total = U.redondear2(v.lineas.reduce((a, l) => a + l.subtotal, 0));
        const extra = v.metodoPago === 'tarjeta' ? { bancoId: v.banco.id, bancoNombre: v.banco.nombre, numeroTransaccion: String(100000 + Math.floor(rnd() * 899999)) }
          : v.metodoPago === 'deposito' ? { bancoId: v.banco.id, bancoNombre: v.banco.nombre, numeroCuenta: '' } : {};
        const id = ++idVenta;
        ventas.push({
          id, numeroRecibo: id, fecha: v.fecha, usuarioId: idVendedor, metodoPago: v.metodoPago, total,
          ganancia: U.redondear2(v.lineas.reduce((a, l) => a + l.ganancia, 0)), cajaId, ...extra,
        });
        v.lineas.forEach((l) => {
          detalle.push({
            id: ++idDetalle, ventaId: id, productoId: l.p.id, nombreProducto: l.p.nombre,
            tipoPresentacion: l.elegida.tipo, presentacion: l.elegida.nombre,
            unidadesPorPresentacion: l.elegida.factor, unidadesTotales: l.elegida.factor * l.cantidad,
            precioUnitario: l.elegida.precio, costoUnitario: l.costo, cantidad: l.cantidad,
            extra: 0, nota: '', subtotal: l.subtotal, ganancia: l.ganancia,
          });
        });
        if (v.metodoPago === 'efectivo') efectivo += total;
      }
      // Todas las cajas quedan cerradas: la caja de hoy se abre en vivo durante la demostración.
      const contado = U.redondear2(montoInicial + efectivo);
      cajas.push({
        id: cajaId, usuarioId: idAdmin, fechaApertura: apertura, montoInicial,
        fechaCierre: d === 0 ? ahora - 60000 : cierre, montoContado: contado, diferencia: 0,
        motivoDiferencia: '', usuarioCierreId: idAdmin, cerrada: true,
      });
    }

    // ---- Movimientos de inventario (entradas de mercadería) ----
    const movimientos = [];
    const entradas = [
      [1, 200, 11], [2, 100, 9], [7, 56, 8], [15, 200, 7], [21, 12, 6], [12, 120, 5], [10, 40, 4], [5, 100, 3],
    ];
    entradas.forEach(([pid, unidades, haceDias], i) => {
      const p = productos.find((x) => x.id === pid);
      movimientos.push({
        id: i + 1, fecha: ahora - haceDias * 86400000, productoId: pid, nombreProducto: p.nombre, tipo: 'entrada',
        unidades, stockAntes: Math.max(0, p.stockUnidades - unidades), stockDespues: p.stockUnidades,
        nota: 'Pedido de proveedor', usuarioId: idAdmin,
      });
    });

    productos.forEach((p) => { delete p._pop; });
    await DB.reemplazarTodo({
      productos, ventas, detalle_venta: detalle, cajas, gastos: [], bancos, movimientos,
    });
    return { productos: productos.length, ventas: ventas.length, dias: cajas.length };
  }

  return { cargar };
})();

window.DemoDatos = DemoDatos;
