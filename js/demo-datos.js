/**
 * demo-datos.js — Carga datos de demostración para MOSTRAR la app a una
 * farmacia: 37 productos con foto, 15 días de ventas, cajas cerradas y movimientos.
 * Todo es inventado (nombres genéricos, laboratorios ficticios, precios de
 * referencia en quetzales, sin datos de personas reales).
 * Reemplaza productos, ventas, cajas, gastos, bancos y movimientos; conserva los usuarios.
 */

const DemoDatos = (() => {
  // Subir este valor cuando cambie el catálogo: la app vuelve a cargar la demo sola.
  const VERSION = 'demo-2026-12-fotos';

  // u: unidad base; b = unidades por blíster; c = unidades por caja.
  // pu/pb/pc: precios de unidad/blíster/caja; costoCaja o costoU; stock en unidades base.
  // venceDias: días desde hoy (negativo = ya vencido; 0 = no vence).
  // pa: principio activo; lab: laboratorio; f: foto en img/productos/.
  const CATALOGO = [
    // ---- Dolor y fiebre ----
    { n: 'Acetaminofén 500 mg', pa: 'Acetaminofén (paracetamol)', lab: 'Laboratorios Quetzal', f: 'acetaminofen', cat: 'Dolor y fiebre', u: 'Tableta', b: 10, c: 100, pu: 1, pb: 8, pc: 70, costoCaja: 45, min: 100, stock: 460, venceDias: 520, pop: 5 },
    { n: 'Ibuprofeno 400 mg', pa: 'Ibuprofeno', lab: 'Farma Andina', f: 'ibuprofeno', cat: 'Dolor y fiebre', u: 'Tableta', b: 10, c: 100, pu: 1.5, pb: 12, pc: 105, costoCaja: 70, min: 80, stock: 240, venceDias: 430, pop: 4 },
    { n: 'Ácido acetilsalicílico 500 mg', pa: 'Ácido acetilsalicílico', lab: 'Lab. San Lucas', f: 'aspirina', cat: 'Dolor y fiebre', u: 'Tableta', b: 10, c: 50, pu: 1, pb: 9, pc: 42, costoCaja: 26, min: 40, stock: 150, venceDias: 600, pop: 2 },
    { n: 'Diclofenaco sódico 50 mg', pa: 'Diclofenaco sódico', lab: 'Medikem', f: 'diclofenaco', cat: 'Dolor y fiebre', u: 'Tableta', b: 10, c: 30, pu: 2, pb: 18, pc: 50, costoCaja: 30, min: 30, stock: 70, venceDias: 38, pop: 2 },
    { n: 'Acetaminofén jarabe infantil 120 ml', pa: 'Acetaminofén 160 mg / 5 ml', lab: 'Laboratorios Quetzal', f: 'jarabe-infantil', cat: 'Dolor y fiebre', u: 'Frasco', b: 0, c: 12, pu: 32, pb: 0, pc: 360, costoCaja: 240, min: 6, stock: 18, venceDias: 300, pop: 3 },
    // ---- Tos y gripe ----
    { n: 'Antigripal día y noche', pa: 'Acetaminofén + fenilefrina + clorfeniramina', lab: 'Farma Andina', f: 'antigripal', cat: 'Tos y gripe', u: 'Tableta', b: 12, c: 120, pu: 1.5, pb: 16, pc: 150, costoCaja: 95, min: 60, stock: 204, venceDias: 410, pop: 4 },
    { n: 'Jarabe para la tos 120 ml', pa: 'Ambroxol 15 mg / 5 ml', lab: 'BioSalud CA', f: 'jarabe-tos', cat: 'Tos y gripe', u: 'Frasco', b: 0, c: 12, pu: 38, pb: 0, pc: 420, costoCaja: 290, min: 4, stock: 14, venceDias: 280, pop: 2 },
    { n: 'Pastillas para la garganta miel y limón', pa: 'Benzocaína + mentol', lab: 'Lab. San Lucas', f: 'garganta', cat: 'Tos y gripe', u: 'Tableta', b: 8, c: 0, pu: 1.5, pb: 10, pc: 0, costoU: 0.6, min: 40, stock: 160, venceDias: -12, pop: 2 },
    // ---- Alergias ----
    { n: 'Loratadina 10 mg', pa: 'Loratadina', lab: 'Medikem', f: 'loratadina', cat: 'Alergias', u: 'Tableta', b: 10, c: 100, pu: 1.75, pb: 15, pc: 130, costoCaja: 80, min: 60, stock: 120, venceDias: 380, pop: 3 },
    // ---- Estómago ----
    { n: 'Omeprazol 20 mg', pa: 'Omeprazol', lab: 'Farma Andina', f: 'omeprazol', cat: 'Estómago', u: 'Cápsula', b: 14, c: 56, pu: 2.5, pb: 30, pc: 110, costoCaja: 54, min: 28, stock: 168, venceDias: 450, pop: 3 },
    { n: 'Suero oral sabor fresa 500 ml', pa: 'Sales de rehidratación oral', lab: 'BioSalud CA', f: 'suero-oral', cat: 'Estómago', u: 'Frasco', b: 0, c: 12, pu: 18, pb: 0, pc: 200, costoCaja: 140, min: 12, stock: 48, venceDias: 400, pop: 3 },
    // ---- Antibióticos (receta) ----
    { n: 'Amoxicilina 500 mg', pa: 'Amoxicilina', lab: 'Laboratorios Quetzal', f: 'amoxicilina', cat: 'Antibióticos (receta)', u: 'Cápsula', b: 10, c: 100, pu: 3, pb: 26, pc: 240, costoCaja: 150, min: 60, stock: 200, venceDias: 330, pop: 3 },
    { n: 'Ciprofloxacino 500 mg', pa: 'Ciprofloxacino', lab: 'Medikem', f: 'ciprofloxacino', cat: 'Antibióticos (receta)', u: 'Tableta', b: 10, c: 100, pu: 4, pb: 36, pc: 330, costoCaja: 210, min: 50, stock: 45, venceDias: 480, pop: 1 },
    // ---- Presión y diabetes ----
    { n: 'Metformina 850 mg', pa: 'Metformina clorhidrato', lab: 'Laboratorios Quetzal', f: 'metformina', cat: 'Presión y diabetes', u: 'Tableta', b: 10, c: 100, pu: 1.5, pb: 13, pc: 120, costoCaja: 70, min: 100, stock: 400, venceDias: 540, pop: 3 },
    { n: 'Losartán 50 mg', pa: 'Losartán potásico', lab: 'Farma Andina', f: 'losartan', cat: 'Presión y diabetes', u: 'Tableta', b: 10, c: 30, pu: 3, pb: 27, pc: 78, costoCaja: 48, min: 30, stock: 24, venceDias: 500, pop: 2 },
    { n: 'Tensiómetro digital de brazo', pa: '', lab: 'MediCare', f: 'tensiometro', cat: 'Presión y diabetes', u: 'Pieza', b: 0, c: 0, pu: 350, pb: 0, pc: 0, costoU: 230, min: 1, stock: 4, venceDias: 0, pop: 1 },
    { n: 'Glucómetro con 10 tiras', pa: '', lab: 'MediCare', f: 'glucometro', cat: 'Presión y diabetes', u: 'Pieza', b: 0, c: 0, pu: 280, pb: 0, pc: 0, costoU: 180, min: 1, stock: 1, venceDias: 0, pop: 1 },
    // ---- Vitaminas ----
    { n: 'Vitamina C 1 g efervescente', pa: 'Ácido ascórbico', lab: 'BioSalud CA', f: 'vitamina-c', cat: 'Vitaminas', u: 'Tableta', b: 10, c: 30, pu: 3, pb: 27, pc: 75, costoCaja: 45, min: 30, stock: 90, venceDias: 700, pop: 3 },
    { n: 'Multivitamínico adulto (frasco 60)', pa: 'Vitaminas y minerales', lab: 'NutriVida', f: 'multivitaminico', cat: 'Vitaminas', u: 'Frasco', b: 0, c: 0, pu: 95, pb: 0, pc: 0, costoU: 60, min: 4, stock: 10, venceDias: 560, pop: 2 },
    { n: 'Omega 3 1000 mg', pa: 'Aceite de pescado (EPA + DHA)', lab: 'NutriVida', f: 'omega-3', cat: 'Vitaminas', u: 'Cápsula', b: 10, c: 60, pu: 2.5, pb: 22, pc: 120, costoCaja: 70, min: 30, stock: 120, venceDias: 52, pop: 1 },
    { n: 'Complejo B', pa: 'Vitaminas B1, B6 y B12', lab: 'Laboratorios Quetzal', f: 'complejo-b', cat: 'Vitaminas', u: 'Tableta', b: 10, c: 100, pu: 1.25, pb: 11, pc: 95, costoCaja: 55, min: 50, stock: 150, venceDias: 640, pop: 2 },
    // ---- Piel y ojos ----
    { n: 'Hidrocortisona crema 1% (15 g)', pa: 'Hidrocortisona', lab: 'Medikem', f: 'hidrocortisona', cat: 'Piel y ojos', u: 'Tubo', b: 0, c: 0, pu: 28, pb: 0, pc: 0, costoU: 17, min: 4, stock: 12, venceDias: 33, pop: 1 },
    { n: 'Gotas lubricantes para ojos 15 ml', pa: 'Hipromelosa 0.3%', lab: 'Medikem', f: 'gotas', cat: 'Piel y ojos', u: 'Frasco', b: 0, c: 0, pu: 42, pb: 0, pc: 0, costoU: 26, min: 3, stock: 8, venceDias: 390, pop: 1 },
    // ---- Cuidado personal ----
    { n: 'Jabón neutro de glicerina', pa: 'Glicerina vegetal', lab: 'Botica Natural', f: 'jabon', cat: 'Cuidado personal', u: 'Pieza', b: 0, c: 0, pu: 12, pb: 0, pc: 0, costoU: 6.5, min: 12, stock: 36, venceDias: 0, pop: 2 },
    { n: 'Pasta dental con flúor 100 ml', pa: 'Fluoruro de sodio', lab: 'DentaPlus', f: 'pasta-dental', cat: 'Cuidado personal', u: 'Tubo', b: 0, c: 0, pu: 16, pb: 0, pc: 0, costoU: 9, min: 12, stock: 30, venceDias: 700, pop: 3 },
    { n: 'Cepillo dental cerdas suaves', pa: '', lab: 'DentaPlus', f: 'cepillo', cat: 'Cuidado personal', u: 'Pieza', b: 0, c: 0, pu: 10, pb: 0, pc: 0, costoU: 4.5, min: 12, stock: 40, venceDias: 0, pop: 2 },
    { n: 'Alcohol en gel 70% (250 ml)', pa: 'Alcohol etílico 70%', lab: 'BioSalud CA', f: 'alcohol-gel', cat: 'Cuidado personal', u: 'Frasco', b: 0, c: 12, pu: 22, pb: 0, pc: 240, costoCaja: 156, min: 6, stock: 24, venceDias: 700, pop: 2 },
    { n: 'Pañuelos desechables (caja 100)', pa: '', lab: 'Suave Hogar', f: 'panuelos', cat: 'Cuidado personal', u: 'Pieza', b: 0, c: 0, pu: 14, pb: 0, pc: 0, costoU: 8, min: 10, stock: 0, venceDias: 0, pop: 1 },
    // ---- Primeros auxilios ----
    { n: 'Curitas adhesivas', pa: '', lab: 'MediCare', f: 'curitas', cat: 'Primeros auxilios', u: 'Pieza', b: 0, c: 100, pu: 0.75, pb: 0, pc: 60, costoCaja: 30, min: 50, stock: 300, venceDias: 900, pop: 3 },
    { n: 'Termómetro digital', pa: '', lab: 'MediCare', f: 'termometro', cat: 'Primeros auxilios', u: 'Pieza', b: 0, c: 0, pu: 45, pb: 0, pc: 0, costoU: 28, min: 2, stock: 6, venceDias: 0, pop: 1 },
    { n: 'Mascarilla desechable 3 capas', pa: '', lab: 'MediCare', f: 'mascarilla', cat: 'Primeros auxilios', u: 'Pieza', b: 0, c: 50, pu: 1, pb: 0, pc: 40, costoCaja: 22, min: 40, stock: 200, venceDias: 700, pop: 2 },
    { n: 'Jeringa desechable 5 ml', pa: '', lab: 'MediCare', f: 'jeringa', cat: 'Primeros auxilios', u: 'Pieza', b: 0, c: 100, pu: 3, pb: 0, pc: 250, costoCaja: 160, min: 30, stock: 130, venceDias: 800, pop: 1 },
    { n: 'Botiquín de primeros auxilios', pa: '', lab: 'MediCare', f: 'botiquin', cat: 'Primeros auxilios', u: 'Pieza', b: 0, c: 0, pu: 185, pb: 0, pc: 0, costoU: 120, min: 2, stock: 3, venceDias: 0, pop: 1 },
    // ---- Bebé ----
    { n: 'Pañales para bebé etapa 3', pa: '', lab: 'Pequeñín', f: 'panales', cat: 'Bebé', u: 'Pieza', b: 0, c: 40, pu: 3, pb: 0, pc: 95, costoCaja: 70, min: 40, stock: 160, venceDias: 0, pop: 3 },
    { n: 'Biberón anticólicos 9 oz', pa: '', lab: 'Pequeñín', f: 'biberon', cat: 'Bebé', u: 'Pieza', b: 0, c: 0, pu: 55, pb: 0, pc: 0, costoU: 32, min: 3, stock: 8, venceDias: 0, pop: 1 },
    { n: 'Chupete de silicona 0-6 meses', pa: '', lab: 'Pequeñín', f: 'chupete', cat: 'Bebé', u: 'Pieza', b: 0, c: 0, pu: 35, pb: 0, pc: 0, costoU: 18, min: 3, stock: 2, venceDias: 0, pop: 1 },
    { n: 'Crema para rozaduras 60 g', pa: 'Óxido de zinc', lab: 'Pequeñín', f: 'crema-bebe', cat: 'Bebé', u: 'Tubo', b: 0, c: 0, pu: 48, pb: 0, pc: 0, costoU: 30, min: 4, stock: 10, venceDias: 480, pop: 2 },
  ];

  // Código de barras de ejemplo (EAN-13 con prefijo de Guatemala 740).
  function codigoEan(i) {
    const base = '7401234' + String(i).padStart(5, '0');
    let suma = 0;
    for (let k = 0; k < 12; k++) suma += Number(base[k]) * (k % 2 ? 3 : 1);
    return base + ((10 - (suma % 10)) % 10);
  }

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

    const usuarios = await DB.obtenerTodos(DB.STORES.USUARIOS);
    const admin = usuarios.find((u) => u.rol !== 'vendedor') || usuarios[0];
    const idVendedor = admin.id;
    const idAdmin = admin.id;

    // ---- Productos ----
    const productos = CATALOGO.map((d, i) => {
      const costoUnidad = d.costoU != null ? d.costoU : Math.round((d.costoCaja / d.c) * 10000) / 10000;
      return {
        id: i + 1,
        nombre: d.n,
        principioActivo: d.pa || '',
        laboratorio: d.lab || '',
        codigo: codigoEan(i + 1),
        foto: d.f ? `img/productos/${d.f}.webp` : '',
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
      // Las cajas de días anteriores quedan cerradas; la de hoy queda abierta para vender de inmediato.
      const contado = U.redondear2(montoInicial + efectivo);
      if (d === 0) {
        cajas.push({ id: cajaId, usuarioId: idAdmin, fechaApertura: apertura, montoInicial, fechaCierre: null, montoContado: null, diferencia: null, cerrada: false });
      } else {
        cajas.push({
          id: cajaId, usuarioId: idAdmin, fechaApertura: apertura, montoInicial,
          fechaCierre: cierre, montoContado: contado, diferencia: 0,
          motivoDiferencia: '', usuarioCierreId: idAdmin, cerrada: true,
        });
      }
    }

    // ---- Movimientos de inventario (entradas de mercadería) ----
    const movimientos = [];
    const entradas = [
      [1, 200, 11], [2, 100, 9], [10, 56, 8], [14, 200, 7], [18, 60, 6], [6, 120, 5], [11, 24, 4], [29, 100, 3],
    ];
    entradas.forEach(([pid, unidades, haceDias], i) => {
      const p = productos.find((x) => x.id === pid);
      movimientos.push({
        id: i + 1, fecha: ahora - haceDias * 86400000, productoId: pid, nombreProducto: p.nombre, tipo: 'entrada',
        unidades, stockAntes: Math.max(0, p.stockUnidades - unidades), stockDespues: p.stockUnidades,
        nota: 'Pedido de proveedor', usuarioId: idAdmin,
      });
    });

    // Un par de movimientos de caja en el turno de hoy.
    const cajaHoy = cajas.find((c) => !c.cerrada);
    const gastos = cajaHoy ? [
      { id: 1, fecha: cajaHoy.fechaApertura + 95 * 60000, usuarioId: idAdmin, cajaId: cajaHoy.id, descripcion: 'Bolsas y papel para recibos', monto: 35, tipo: 'gasto' },
      { id: 2, fecha: cajaHoy.fechaApertura + 160 * 60000, usuarioId: idAdmin, cajaId: cajaHoy.id, descripcion: 'Agua pura para la farmacia', monto: 18, tipo: 'gasto' },
    ] : [];

    productos.forEach((p) => { delete p._pop; });
    await DB.reemplazarTodo({
      productos, ventas, detalle_venta: detalle, cajas, gastos, bancos, movimientos,
    });
    try { localStorage.setItem('farmacia_demo_version', VERSION); } catch (e) { /* sin almacenamiento */ }
    return { productos: productos.length, ventas: ventas.length, dias: cajas.length };
  }

  return { cargar, VERSION };
})();

window.DemoDatos = DemoDatos;
