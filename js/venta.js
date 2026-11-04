/**
 * venta.js — Pantalla de punto de venta (pages/venta.html).
 * Se vende por unidad (tableta suelta), blíster o caja; cada venta descuenta
 * las existencias en la unidad más pequeña. No se vende lo agotado ni lo vencido.
 */

document.addEventListener('DOMContentLoaded', async () => {
  const sesion = Auth.requerirSesion('../index.html');
  if (!sesion) return;

  document.getElementById('nombre-usuario-activo').textContent = sesion.nombre;
  Auth.aplicarPermisosNav(sesion);
  document.getElementById('boton-salir').addEventListener('click', () => {
    Auth.logout();
    window.location.href = '../index.html';
  });

  const U = FarmaciaUtil;
  const formatearMoneda = U.formatearMoneda;
  const escaparHtml = U.escaparHtml;
  const redondear2 = U.redondear2;

  const avisoCajaCerradaEl = document.getElementById('aviso-caja-cerrada');
  const ventaLayoutEl = document.getElementById('venta-layout');

  // ---------- Candado de caja: no se puede vender sin una caja abierta ----------
  // Nota: 'cerrada' es booleano y los índices de IndexedDB no aceptan
  // booleanos como clave de búsqueda (DataError) — se filtra en memoria.
  const todasLasCajas = await DB.obtenerTodos(DB.STORES.CAJAS);
  const cajasAbiertas = todasLasCajas.filter((c) => !c.cerrada);
  const cajaActiva = cajasAbiertas.length
    ? cajasAbiertas.sort((a, b) => b.fechaApertura - a.fechaApertura)[0]
    : null;

  if (!cajaActiva) {
    avisoCajaCerradaEl.classList.remove('oculto');
    ventaLayoutEl.classList.add('oculto');
    return;
  }

  const buscadorVentaEl = document.getElementById('buscador-venta');
  const categoriasEl = document.getElementById('venta-categorias');
  const grillaEl = document.getElementById('venta-grilla');
  const estadoVacioProductosEl = document.getElementById('venta-estado-vacio');
  const estadoVacioTextoEl = document.getElementById('venta-estado-vacio-texto');

  const carritoListaEl = document.getElementById('carrito-lista');
  const carritoVacioEl = document.getElementById('carrito-vacio');
  const carritoTotalMontoEl = document.getElementById('carrito-total-monto');
  const ventaErrorEl = document.getElementById('venta-error');
  const botonConfirmarEl = document.getElementById('boton-confirmar-venta');

  const chipsPago = Array.from(document.querySelectorAll('.chip-pago'));
  const campoEfectivoRecibidoWrap = document.getElementById('campo-efectivo-recibido');
  const efectivoRecibidoEl = document.getElementById('efectivo-recibido');
  const resultadoVueltoEl = document.getElementById('resultado-vuelto');

  const fondoRecibo = document.getElementById('fondo-recibo');
  const reciboContenidoEl = document.getElementById('recibo-contenido');
  const reciboCanvas = document.getElementById('recibo-canvas');
  const botonCompartirRecibo = document.getElementById('boton-compartir-recibo');
  const botonImprimirDirecto = document.getElementById('boton-imprimir-directo');
  const botonNuevaVenta = document.getElementById('boton-nueva-venta');
  const enlaceDescargaRecibo = document.getElementById('enlace-descarga-recibo');
  let ultimaVentaParaRecibo = null;

  let productos = [];
  let categoriaActiva = 'Todos';
  // { lineaId, productoId, nombre, tipo, presNombre, factor, precio, costo, cantidad }
  let carrito = [];
  let siguienteLineaId = 1;
  let metodoPago = null;
  let telefonoNegocio = '';
  let direccionNegocio = '';

  async function cargarAjustes() {
    try {
      const ajustes = await DB.obtenerPorId(DB.STORES.AJUSTES, 1);
      telefonoNegocio = ajustes && ajustes.telefonoNegocio ? ajustes.telefonoNegocio : '';
      direccionNegocio = ajustes && ajustes.direccionNegocio ? ajustes.direccionNegocio : '';
    } catch (err) {
      telefonoNegocio = '';
      direccionNegocio = '';
    }
  }

  // ---------- Existencias disponibles (descontando lo que ya está en el ticket) ----------

  function unidadesEnCarrito(productoId) {
    return carrito
      .filter((l) => l.productoId === productoId)
      .reduce((a, l) => a + l.factor * l.cantidad, 0);
  }

  function disponible(producto) {
    return (producto.stockUnidades || 0) - unidadesEnCarrito(producto.id);
  }

  function motivoNoVendible(producto) {
    if (U.estadoVencimiento(producto) === 'vencido') {
      return `"${producto.nombre}" está vencido (${U.textoVencimiento(producto)}). No se puede vender.`;
    }
    if ((producto.stockUnidades || 0) <= 0) {
      return `"${producto.nombre}" está agotado.`;
    }
    return '';
  }

  // ---------- Carga de productos ----------

  async function cargarProductos() {
    const todos = await DB.obtenerTodos(DB.STORES.PRODUCTOS);
    productos = todos.filter((p) => p.activo !== false);
    productos.sort((a, b) => a.nombre.localeCompare(b.nombre));
    renderizarCategorias();
    renderizarGrilla();
  }

  function renderizarCategorias() {
    const categoriasSet = new Set();
    productos.forEach((p) => {
      if (p.categoria && p.categoria.trim()) categoriasSet.add(p.categoria.trim());
    });
    const categorias = ['Todos', ...Array.from(categoriasSet).sort((a, b) => a.localeCompare(b))];

    categoriasEl.innerHTML = '';
    categorias.forEach((cat) => {
      const chip = document.createElement('button');
      chip.type = 'button';
      chip.className = 'chip-categoria' + (cat === categoriaActiva ? ' activo' : '');
      chip.textContent = cat;
      chip.addEventListener('click', () => {
        categoriaActiva = cat;
        renderizarCategorias();
        renderizarGrilla();
      });
      categoriasEl.appendChild(chip);
    });
  }

  buscadorVentaEl.addEventListener('input', () => renderizarGrilla());

  function renderizarGrilla() {
    const porCategoria =
      categoriaActiva === 'Todos'
        ? productos
        : productos.filter((p) => (p.categoria || '').trim() === categoriaActiva);

    const busqueda = U.normalizarTexto(buscadorVentaEl.value.trim());
    const visibles = busqueda
      ? porCategoria.filter((p) => U.normalizarTexto(p.nombre).includes(busqueda))
      : porCategoria;

    grillaEl.innerHTML = '';

    if (visibles.length === 0) {
      estadoVacioProductosEl.classList.remove('oculto');
      estadoVacioTextoEl.textContent = productos.length === 0
        ? 'No hay productos en el inventario.'
        : 'No hay medicamentos que coincidan.';
      return;
    }
    estadoVacioProductosEl.classList.add('oculto');

    visibles.forEach((producto) => {
      const pres = U.presentaciones(producto);
      const noVendible = !!motivoNoVendible(producto);
      const tarjeta = document.createElement('button');
      tarjeta.type = 'button';
      tarjeta.className = 'tarjeta-venta-producto tarjeta-venta-farmacia' + (noVendible ? ' tarjeta-venta-farmacia--bloqueada' : '');

      const disp = disponible(producto);
      let etiqueta = '';
      if (U.estadoVencimiento(producto) === 'vencido') etiqueta = '<span class="etiqueta-stock etiqueta-stock--agotado">Vencido</span>';
      else if ((producto.stockUnidades || 0) <= 0) etiqueta = '<span class="etiqueta-stock etiqueta-stock--agotado">Agotado</span>';
      else if (U.estadoStock(producto) === 'bajo') etiqueta = '<span class="etiqueta-stock etiqueta-stock--bajo">Quedan pocas</span>';
      else if (U.estadoVencimiento(producto) === 'porVencer') etiqueta = '<span class="etiqueta-stock etiqueta-stock--bajo">Por vencer</span>';

      const precios = pres.map((p) => `<span>${escaparHtml(p.nombre)} ${formatearMoneda(p.precio)}</span>`).join('');
      tarjeta.innerHTML = `
        <span class="tarjeta-venta-producto__nombre">${escaparHtml(producto.nombre)}</span>
        <span class="tarjeta-venta-farmacia__precios">${precios}</span>
        <span class="tarjeta-venta-farmacia__stock">${noVendible ? '' : 'Hay: ' + escaparHtml(U.describirStock(Math.max(0, disp), producto))}</span>
        ${etiqueta}
      `;
      tarjeta.addEventListener('click', () => tocarProducto(producto));
      grillaEl.appendChild(tarjeta);
    });
  }

  // ---------- Elegir presentación ----------

  const fondoPresentacionEl = document.getElementById('fondo-presentacion');
  const presentacionTituloEl = document.getElementById('presentacion-titulo');
  const presentacionInfoEl = document.getElementById('presentacion-info');
  const presentacionOpcionesEl = document.getElementById('presentacion-opciones');
  const presentacionErrorEl = document.getElementById('presentacion-error');

  function tocarProducto(producto) {
    ocultarError();
    const motivo = motivoNoVendible(producto);
    if (motivo) {
      mostrarError(motivo);
      return;
    }
    const pres = U.presentaciones(producto);
    if (pres.length === 0) {
      mostrarError(`"${producto.nombre}" no tiene precio. Corrígelo en Inventario.`);
      return;
    }
    if (disponible(producto) <= 0) {
      mostrarError(`Ya agregaste todo lo que hay de "${producto.nombre}".`);
      return;
    }
    if (pres.length === 1) {
      agregarAlCarrito(producto, pres[0], 1);
      return;
    }
    abrirPresentaciones(producto, pres);
  }

  function abrirPresentaciones(producto, pres) {
    presentacionTituloEl.textContent = producto.nombre;
    presentacionInfoEl.textContent = `Hay: ${U.describirStock(disponible(producto), producto)}`;
    presentacionErrorEl.classList.remove('visible');
    presentacionOpcionesEl.innerHTML = '';

    pres.forEach((p) => {
      const fila = document.createElement('div');
      fila.className = 'presentacion-opcion';
      const detalle = p.factor > 1 ? `${p.factor} ${U.plural(producto.unidad || 'Unidad', p.factor)}` : 'Por unidad';
      const maxCant = Math.floor(disponible(producto) / p.factor);
      fila.innerHTML = `
        <div class="presentacion-opcion__info">
          <strong>${escaparHtml(p.nombre)}</strong>
          <small>${escaparHtml(detalle)}</small>
        </div>
        <span class="presentacion-opcion__precio">${formatearMoneda(p.precio)}</span>
        <div class="carrito-linea__stepper">
          <button type="button" class="boton-stepper" data-accion="restar">−</button>
          <span class="carrito-linea__cantidad" data-cantidad>1</span>
          <button type="button" class="boton-stepper" data-accion="sumar">+</button>
        </div>
        <button type="button" class="boton boton-primario boton-chico" data-accion="agregar" ${maxCant < 1 ? 'disabled' : ''}>
          ${maxCant < 1 ? 'No alcanza' : 'Agregar'}
        </button>
      `;
      let cantidad = 1;
      const cantEl = fila.querySelector('[data-cantidad]');
      fila.querySelector('[data-accion="restar"]').addEventListener('click', () => {
        cantidad = Math.max(1, cantidad - 1);
        cantEl.textContent = String(cantidad);
      });
      fila.querySelector('[data-accion="sumar"]').addEventListener('click', () => {
        if (cantidad + 1 > maxCant) {
          presentacionErrorEl.textContent = `No alcanza para otra ${p.nombre.toLowerCase()}: quedan ${U.describirStock(Math.max(0, disponible(producto)), producto)}.`;
          presentacionErrorEl.classList.add('visible');
          return;
        }
        presentacionErrorEl.classList.remove('visible');
        cantidad += 1;
        cantEl.textContent = String(cantidad);
      });
      fila.querySelector('[data-accion="agregar"]').addEventListener('click', () => {
        if (agregarAlCarrito(producto, p, cantidad)) cerrarPresentaciones();
      });
      presentacionOpcionesEl.appendChild(fila);
    });

    fondoPresentacionEl.classList.remove('oculto');
  }

  function cerrarPresentaciones() {
    fondoPresentacionEl.classList.add('oculto');
  }
  document.getElementById('boton-cerrar-presentacion-x').addEventListener('click', cerrarPresentaciones);
  fondoPresentacionEl.addEventListener('click', (e) => {
    if (e.target === fondoPresentacionEl) cerrarPresentaciones();
  });

  // ---------- Carrito ----------

  function agregarAlCarrito(producto, pres, cantidad) {
    const unidades = pres.factor * cantidad;
    if (unidades > disponible(producto)) {
      const msg = `No alcanza: solo quedan ${U.describirStock(Math.max(0, disponible(producto)), producto)} de "${producto.nombre}".`;
      if (!fondoPresentacionEl.classList.contains('oculto')) {
        presentacionErrorEl.textContent = msg;
        presentacionErrorEl.classList.add('visible');
      } else {
        mostrarError(msg);
      }
      return false;
    }
    const existente = carrito.find((l) => l.productoId === producto.id && l.tipo === pres.tipo);
    if (existente) {
      existente.cantidad += cantidad;
    } else {
      carrito.push({
        lineaId: siguienteLineaId++,
        productoId: producto.id,
        nombre: producto.nombre,
        tipo: pres.tipo,
        presNombre: pres.nombre,
        factor: pres.factor,
        precio: pres.precio,
        costo: U.costoDe(producto, pres),
        cantidad,
      });
    }
    renderizarCarrito();
    renderizarGrilla();
    return true;
  }

  function cambiarCantidad(lineaId, delta) {
    const linea = carrito.find((l) => l.lineaId === lineaId);
    if (!linea) return;
    if (delta > 0) {
      const producto = productos.find((p) => p.id === linea.productoId);
      if (producto && linea.factor > disponible(producto)) {
        mostrarError(`No hay más existencias de "${linea.nombre}".`);
        return;
      }
    }
    linea.cantidad += delta;
    if (linea.cantidad <= 0) carrito = carrito.filter((l) => l.lineaId !== lineaId);
    renderizarCarrito();
    renderizarGrilla();
  }

  function eliminarLinea(lineaId) {
    carrito = carrito.filter((l) => l.lineaId !== lineaId);
    renderizarCarrito();
    renderizarGrilla();
  }

  function subtotalLinea(l) {
    return redondear2(l.precio * l.cantidad);
  }

  function gananciaLinea(l) {
    return redondear2(subtotalLinea(l) - (l.costo || 0) * l.cantidad);
  }

  function calcularTotal() {
    return redondear2(carrito.reduce((acc, l) => acc + subtotalLinea(l), 0));
  }

  // "2 blísteres", "1 caja", "3 tabletas"
  function textoCantidad(l) {
    const base = l.tipo === 'unidad' ? l.presNombre : l.presNombre;
    return `${l.cantidad} ${U.plural(base, l.cantidad)}`;
  }

  function renderizarCarrito() {
    carritoListaEl.innerHTML = '';

    if (carrito.length === 0) {
      carritoVacioEl.classList.remove('oculto');
    } else {
      carritoVacioEl.classList.add('oculto');

      carrito.forEach((linea) => {
        const fila = document.createElement('div');
        fila.className = 'carrito-linea';
        const detalle = linea.factor > 1
          ? `${escaparHtml(linea.presNombre)} de ${linea.factor} · ${formatearMoneda(linea.precio)} c/u`
          : `${escaparHtml(linea.presNombre)} suelta · ${formatearMoneda(linea.precio)} c/u`;
        fila.innerHTML = `
          <div class="carrito-linea__info">
            <span class="carrito-linea__nombre">${escaparHtml(linea.nombre)}</span>
            <span class="carrito-linea__precio">${detalle}</span>
          </div>
          <div class="carrito-linea__stepper">
            <button type="button" class="boton-stepper" data-accion="restar">−</button>
            <span class="carrito-linea__cantidad">${linea.cantidad}</span>
            <button type="button" class="boton-stepper" data-accion="sumar">+</button>
          </div>
          <span class="carrito-linea__subtotal">${formatearMoneda(subtotalLinea(linea))}</span>
          <button type="button" class="boton-icono boton-icono--eliminar carrito-linea__eliminar" title="Quitar">🗑️</button>
        `;
        fila.querySelector('[data-accion="restar"]').addEventListener('click', () => cambiarCantidad(linea.lineaId, -1));
        fila.querySelector('[data-accion="sumar"]').addEventListener('click', () => cambiarCantidad(linea.lineaId, 1));
        fila.querySelector('.carrito-linea__eliminar').addEventListener('click', () => eliminarLinea(linea.lineaId));
        carritoListaEl.appendChild(fila);
      });
    }

    carritoTotalMontoEl.textContent = formatearMoneda(calcularTotal());
    if (metodoPago === 'efectivo') actualizarVuelto();
    ocultarError();
  }

  // ---------- Método de pago ----------

  chipsPago.forEach((chip) => {
    chip.addEventListener('click', () => {
      metodoPago = chip.dataset.metodo;
      chipsPago.forEach((c) => c.classList.toggle('activo', c === chip));

      if (metodoPago === 'efectivo') {
        campoEfectivoRecibidoWrap.classList.remove('oculto');
        actualizarVuelto();
      } else {
        campoEfectivoRecibidoWrap.classList.add('oculto');
        efectivoRecibidoEl.value = '';
        resultadoVueltoEl.classList.add('oculto');
      }

      actualizarCamposDePagoElectronico();
      ocultarError();
    });
  });

  // ---------- Banco / cuenta / transacción (tarjeta y depósito) ----------

  const campoBancoPagoEl = document.getElementById('campo-banco-pago');
  const bancoSelectEl = document.getElementById('venta-banco-select');
  const botonNuevoBancoEl = document.getElementById('boton-nuevo-banco');
  const campoCuentaClienteEl = document.getElementById('campo-cuenta-cliente');
  const cuentaClienteEl = document.getElementById('venta-cuenta-cliente');
  const campoNumeroTransaccionEl = document.getElementById('campo-numero-transaccion');
  const numeroTransaccionEl = document.getElementById('venta-numero-transaccion');
  let bancos = [];

  async function cargarBancos(idASeleccionar) {
    try {
      bancos = await DB.obtenerTodos(DB.STORES.BANCOS);
      bancos.sort((a, b) => (a.nombre || '').localeCompare(b.nombre || ''));
    } catch (err) {
      bancos = [];
    }
    bancoSelectEl.innerHTML = '<option value="">— Sin especificar —</option>';
    bancos.forEach((b) => {
      const opt = document.createElement('option');
      opt.value = String(b.id);
      opt.textContent = b.nombre;
      bancoSelectEl.appendChild(opt);
    });
    if (idASeleccionar != null) bancoSelectEl.value = String(idASeleccionar);
  }

  function actualizarCamposDePagoElectronico() {
    const esTarjeta = metodoPago === 'tarjeta';
    const esDeposito = metodoPago === 'deposito';
    campoBancoPagoEl.classList.toggle('oculto', !(esTarjeta || esDeposito));
    campoNumeroTransaccionEl.classList.toggle('oculto', !esTarjeta);
    campoCuentaClienteEl.classList.toggle('oculto', !esDeposito);
    if (!esTarjeta) numeroTransaccionEl.value = '';
    if (!esDeposito) cuentaClienteEl.value = '';
    if (!esTarjeta && !esDeposito) bancoSelectEl.value = '';
  }

  botonNuevoBancoEl.addEventListener('click', async () => {
    const nombreIngresado = window.prompt('Nombre del banco:');
    const nombre = nombreIngresado ? nombreIngresado.trim() : '';
    if (!nombre) return;

    const existente = bancos.find((b) => (b.nombre || '').toLowerCase() === nombre.toLowerCase());
    if (existente) {
      bancoSelectEl.value = String(existente.id);
      return;
    }

    try {
      const nuevoId = await DB.agregar(DB.STORES.BANCOS, { nombre });
      await cargarBancos(nuevoId);
    } catch (err) {
      mostrarError('No se pudo guardar el banco.');
    }
  });

  function datosPagoParaGuardar() {
    if (metodoPago !== 'tarjeta' && metodoPago !== 'deposito') return {};
    const bancoId = bancoSelectEl.value ? parseInt(bancoSelectEl.value, 10) : null;
    const banco = bancos.find((b) => b.id === bancoId);
    const datos = { bancoId, bancoNombre: banco ? banco.nombre : '' };
    if (metodoPago === 'deposito') datos.numeroCuenta = cuentaClienteEl.value.trim();
    if (metodoPago === 'tarjeta') datos.numeroTransaccion = numeroTransaccionEl.value.trim();
    return datos;
  }

  function actualizarVuelto() {
    const recibido = parseFloat(efectivoRecibidoEl.value);
    if (isNaN(recibido)) {
      resultadoVueltoEl.classList.add('oculto');
      return;
    }
    const total = calcularTotal();
    const vuelto = recibido - total;

    resultadoVueltoEl.classList.remove('oculto');
    if (vuelto < 0) {
      resultadoVueltoEl.textContent = `Falta ${formatearMoneda(Math.abs(vuelto))}`;
      resultadoVueltoEl.classList.add('resultado-vuelto--falta');
      resultadoVueltoEl.classList.remove('resultado-vuelto--ok');
    } else {
      resultadoVueltoEl.textContent = `Vuelto: ${formatearMoneda(vuelto)}`;
      resultadoVueltoEl.classList.add('resultado-vuelto--ok');
      resultadoVueltoEl.classList.remove('resultado-vuelto--falta');
    }
  }

  efectivoRecibidoEl.addEventListener('input', actualizarVuelto);

  document.querySelectorAll('.chip-billete').forEach((chip) => {
    chip.addEventListener('click', () => {
      const monto = chip.dataset.monto === 'exacto' ? calcularTotal() : parseFloat(chip.dataset.monto);
      efectivoRecibidoEl.value = String(Math.round(monto * 100) / 100);
      actualizarVuelto();
      ocultarError();
    });
  });

  function etiquetaMetodoPago(metodo) {
    switch (metodo) {
      case 'efectivo': return 'Efectivo';
      case 'tarjeta': return 'Tarjeta';
      case 'deposito': return 'Depósito';
      default: return '';
    }
  }

  function mostrarError(mensaje) {
    ventaErrorEl.textContent = mensaje;
    ventaErrorEl.classList.add('visible');
  }

  function ocultarError() {
    ventaErrorEl.classList.remove('visible');
  }

  // ---------- Confirmar venta ----------

  botonConfirmarEl.addEventListener('click', async () => {
    if (carrito.length === 0) {
      mostrarError('Agrega al menos un producto al ticket.');
      return;
    }
    if (!metodoPago) {
      mostrarError('Selecciona un método de pago.');
      return;
    }

    if (metodoPago === 'efectivo') {
      const recibido = parseFloat(efectivoRecibidoEl.value);
      if (isNaN(recibido)) {
        mostrarError('Escribe con cuánto paga el cliente (o toca "Exacto").');
        efectivoRecibidoEl.focus();
        return;
      }
      if (recibido < calcularTotal() - 0.005) {
        mostrarError(`Lo que paga el cliente no alcanza: faltan ${formatearMoneda(calcularTotal() - recibido)}.`);
        efectivoRecibidoEl.focus();
        return;
      }
    }

    // El botón se bloquea ya mismo (antes de pedir el código) para que un
    // doble toque no registre la venta dos veces.
    botonConfirmarEl.disabled = true;

    // Sin códigos de vendedor creados no se puede vender: sin ellos no se
    // sabría quién hizo cada venta (Pin.pedir dejaría pasar con la sesión).
    let hayCodigos = false;
    try {
      hayCodigos = await Auth.hayPinsConfigurados();
    } catch (err) {
      hayCodigos = false;
    }
    if (!hayCodigos) {
      window.alert('No hay códigos de vendedor creados. Crea al menos uno en Usuarios para poder vender.');
      botonConfirmarEl.disabled = false;
      return;
    }

    const vendedor = await Pin.pedir('Confirmar venta');
    if (!vendedor) {
      botonConfirmarEl.disabled = false;
      return;
    }

    try {
      // Se revisan las existencias con los datos más recientes: si otra
      // pestaña o dispositivo vendió mientras tanto, no se deja vender de más.
      const necesarias = new Map();
      carrito.forEach((l) => necesarias.set(l.productoId, (necesarias.get(l.productoId) || 0) + l.factor * l.cantidad));
      const frescos = new Map();
      for (const [id, unidades] of necesarias) {
        const p = await DB.obtenerPorId(DB.STORES.PRODUCTOS, id);
        if (!p) throw new Error(`Un producto del ticket ya no existe en el inventario.`);
        if (U.estadoVencimiento(p) === 'vencido') throw new Error(`"${p.nombre}" está vencido. Quítalo del ticket.`);
        if ((p.stockUnidades || 0) < unidades) {
          throw new Error(`No alcanza "${p.nombre}": quedan ${U.describirStock(p.stockUnidades || 0, p)}.`);
        }
        frescos.set(id, p);
      }

      // Siguiente recibo = mayor número guardado + 1, leído del índice
      // (tiempo constante aunque haya decenas de miles de ventas).
      const ultimoRecibo = await DB.ultimaClaveDeIndice(DB.STORES.VENTAS, 'numeroRecibo');
      const numeroRecibo = (ultimoRecibo || 0) + 1;

      const total = calcularTotal();
      const fecha = Date.now();

      const ventaId = await DB.agregar(DB.STORES.VENTAS, {
        numeroRecibo,
        fecha,
        usuarioId: vendedor.id,
        metodoPago,
        total,
        ganancia: redondear2(carrito.reduce((acc, l) => acc + gananciaLinea(l), 0)),
        cajaId: cajaActiva.id,
        ...datosPagoParaGuardar(),
      });

      for (const linea of carrito) {
        await DB.agregar(DB.STORES.DETALLE_VENTA, {
          ventaId,
          productoId: linea.productoId,
          nombreProducto: linea.nombre,
          tipoPresentacion: linea.tipo,
          presentacion: linea.presNombre,
          unidadesPorPresentacion: linea.factor,
          unidadesTotales: linea.factor * linea.cantidad,
          precioUnitario: linea.precio,
          costoUnitario: linea.costo || 0,
          cantidad: linea.cantidad,
          extra: 0,
          nota: '',
          subtotal: subtotalLinea(linea),
          ganancia: gananciaLinea(linea),
        });
      }

      for (const [id, unidades] of necesarias) {
        const p = frescos.get(id);
        await DB.actualizar(DB.STORES.PRODUCTOS, { ...p, stockUnidades: (p.stockUnidades || 0) - unidades });
      }

      mostrarRecibo({
        numeroRecibo,
        fecha,
        cajero: vendedor.nombre,
        metodoPago,
        lineas: carrito.map((l) => ({
          nombre: l.nombre,
          precio: l.precio,
          cantidad: l.cantidad,
          presentacion: l.presNombre,
          unidadesPorPresentacion: l.factor,
          extra: 0,
          nota: '',
        })),
        total,
        telefonoNegocio,
        direccionNegocio,
      });

      carrito = [];
      metodoPago = null;
      chipsPago.forEach((c) => c.classList.remove('activo'));
      campoEfectivoRecibidoWrap.classList.add('oculto');
      efectivoRecibidoEl.value = '';
      resultadoVueltoEl.classList.add('oculto');
      actualizarCamposDePagoElectronico();
      await cargarProductos();
      renderizarCarrito();
    } catch (err) {
      mostrarError(err && err.message && !/^(Quota|Transaction|Database)/.test(err.message)
        ? err.message
        : 'No se pudo registrar la venta. Intenta de nuevo.');
    } finally {
      botonConfirmarEl.disabled = false;
    }
  });

  // ---------- Recibo ----------

  function textoLineaRecibo(l) {
    return `${l.cantidad} ${U.plural(l.presentacion || 'unidad', l.cantidad)} · ${l.nombre}`;
  }

  function mostrarRecibo(venta) {
    ultimaVentaParaRecibo = venta;
    const fechaTexto = new Date(venta.fecha).toLocaleString('es-GT', { dateStyle: 'medium', timeStyle: 'short' });

    let filasHtml = '';
    venta.lineas.forEach((linea) => {
      filasHtml += `
        <div class="recibo-linea">
          <span>${escaparHtml(textoLineaRecibo(linea))}</span>
          <span>${formatearMoneda(redondear2(linea.precio * linea.cantidad))}</span>
        </div>
      `;
    });

    reciboContenidoEl.innerHTML = `
      <h3 class="recibo-titulo">Farmacia</h3>
      ${venta.direccionNegocio ? `<p class="recibo-meta">${escaparHtml(venta.direccionNegocio)}</p>` : ''}
      ${venta.telefonoNegocio ? `<p class="recibo-meta">Tel: ${escaparHtml(venta.telefonoNegocio)}</p>` : ''}
      <p class="recibo-meta">${fechaTexto}</p>
      <p class="recibo-meta">Recibo #${venta.numeroRecibo}</p>
      <p class="recibo-meta">Atendió: ${escaparHtml(venta.cajero)}</p>
      <hr class="recibo-separador" />
      <div class="recibo-lineas">${filasHtml}</div>
      <hr class="recibo-separador" />
      <div class="recibo-total">
        <span>Total</span>
        <span>${formatearMoneda(venta.total)}</span>
      </div>
      <p class="recibo-metodo">Método de pago: ${etiquetaMetodoPago(venta.metodoPago)}</p>
      <p class="recibo-gracias">¡Gracias por su compra!</p>
    `;

    dibujarReciboCanvas(venta);
    fondoRecibo.classList.remove('oculto');
  }

  function dibujarReciboCanvas(venta) {
    const ancho = 384;
    const margenX = 24;
    const alturaLinea = 24;
    let alturaFija = 220; // encabezado + separadores + total + pie
    if (venta.telefonoNegocio) alturaFija += 20;
    const lineasDireccionNegocio = venta.direccionNegocio ? ImpresoraBLE.partirTexto(venta.direccionNegocio, 44) : [];
    alturaFija += lineasDireccionNegocio.length * 20;
    // Margen extra al final: sin esto, el corte automático de la impresora
    // cae encima del último texto en vez de dejarlo completo antes de cortar.
    const margenInferior = 70;
    const alto = alturaFija + venta.lineas.length * alturaLinea + margenInferior;

    // Se dibuja a 1.5x y se escala el contexto (no las coordenadas de abajo)
    // para que la imagen final tenga ~576px de ancho — la resolución
    // estándar de impresoras térmicas de 80mm a 203dpi.
    const escalaImpresion = 1.5;
    reciboCanvas.width = ancho * escalaImpresion;
    reciboCanvas.height = alto * escalaImpresion;

    const ctx = reciboCanvas.getContext('2d');
    ctx.scale(escalaImpresion, escalaImpresion);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, ancho, alto);
    ctx.fillStyle = '#000000';
    ctx.textBaseline = 'top';

    let y = 20;

    ctx.font = 'bold 20px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('Farmacia', ancho / 2, y);
    y += 30;

    ctx.font = '13px sans-serif';
    for (const lineaDireccion of lineasDireccionNegocio) {
      ctx.fillText(lineaDireccion, ancho / 2, y);
      y += 20;
    }
    if (venta.telefonoNegocio) {
      ctx.fillText(`Tel: ${venta.telefonoNegocio}`, ancho / 2, y);
      y += 20;
    }

    const fechaTexto = new Date(venta.fecha).toLocaleString('es-GT', { dateStyle: 'medium', timeStyle: 'short' });
    ctx.fillText(fechaTexto, ancho / 2, y);
    y += 20;
    ctx.fillText(`Recibo #${venta.numeroRecibo}`, ancho / 2, y);
    y += 20;
    ctx.fillText(`Atendió: ${venta.cajero}`, ancho / 2, y);
    y += 20;

    ctx.textAlign = 'left';
    ctx.strokeStyle = '#cccccc';
    ctx.beginPath();
    ctx.moveTo(margenX, y);
    ctx.lineTo(ancho - margenX, y);
    ctx.stroke();
    y += 14;

    venta.lineas.forEach((linea) => {
      const subtotal = redondear2(linea.precio * linea.cantidad);
      ctx.textAlign = 'left';
      ctx.font = '13px sans-serif';
      ctx.fillText(recortarTexto(ctx, textoLineaRecibo(linea), ancho - margenX * 2 - 70), margenX, y);
      ctx.textAlign = 'right';
      ctx.fillText(formatearMoneda(subtotal), ancho - margenX, y);
      y += alturaLinea;
    });

    ctx.textAlign = 'left';
    ctx.beginPath();
    ctx.moveTo(margenX, y);
    ctx.lineTo(ancho - margenX, y);
    ctx.stroke();
    y += 16;

    ctx.font = 'bold 18px sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('Total', margenX, y);
    ctx.textAlign = 'right';
    ctx.fillText(formatearMoneda(venta.total), ancho - margenX, y);
    y += 30;

    ctx.font = '13px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(`Método de pago: ${etiquetaMetodoPago(venta.metodoPago)}`, ancho / 2, y);
    y += 24;

    ctx.font = 'italic 13px sans-serif';
    ctx.fillText('¡Gracias por su compra!', ancho / 2, y);

    // Las impresoras térmicas solo imprimen blanco o negro puro (sin grises).
    binarizarCanvas(reciboCanvas);
  }

  function binarizarCanvas(canvas) {
    const ctx = canvas.getContext('2d');
    const { width, height } = canvas;
    const imagenDatos = ctx.getImageData(0, 0, width, height);
    const datos = imagenDatos.data;
    const umbral = 180;
    for (let i = 0; i < datos.length; i += 4) {
      const luminancia = 0.299 * datos[i] + 0.587 * datos[i + 1] + 0.114 * datos[i + 2];
      const valor = luminancia < umbral ? 0 : 255;
      datos[i] = valor;
      datos[i + 1] = valor;
      datos[i + 2] = valor;
    }
    ctx.putImageData(imagenDatos, 0, 0);
  }

  function recortarTexto(ctx, texto, maxAncho) {
    if (ctx.measureText(texto).width <= maxAncho) return texto;
    let recortado = texto;
    while (recortado.length > 0 && ctx.measureText(recortado + '…').width > maxAncho) {
      recortado = recortado.slice(0, -1);
    }
    return recortado + '…';
  }

  // Imprime directo por Bluetooth (Web Bluetooth): solo funciona en Bluefy.
  botonImprimirDirecto.addEventListener('click', async () => {
    if (!ultimaVentaParaRecibo) return;
    if (!ImpresoraBLE.disponible()) {
      window.alert('Este navegador no permite imprimir directo. Usa "Compartir imagen" o abre la app en Bluefy.');
      return;
    }
    try {
      await ImpresoraBLE.imprimir(ultimaVentaParaRecibo);
    } catch (error) {
      if (error.name === 'NotFoundError') return; // el usuario canceló la selección
      window.alert(`No se pudo imprimir: ${error.message}`);
    }
  });

  botonCompartirRecibo.addEventListener('click', async () => {
    enlaceDescargaRecibo.classList.add('oculto');

    reciboCanvas.toBlob(async (blob) => {
      if (!blob) return;
      const archivo = new File([blob], `recibo-${Date.now()}.png`, { type: 'image/png' });

      if (navigator.canShare && navigator.canShare({ files: [archivo] }) && navigator.share) {
        try {
          await navigator.share({ files: [archivo], title: 'Recibo' });
          return;
        } catch (err) {
          // el usuario canceló o falló; caemos al método alternativo
        }
      }

      const dataUrl = reciboCanvas.toDataURL('image/png');
      enlaceDescargaRecibo.href = dataUrl;
      enlaceDescargaRecibo.download = `recibo-${Date.now()}.png`;
      enlaceDescargaRecibo.classList.remove('oculto');
    }, 'image/png');
  });

  botonNuevaVenta.addEventListener('click', () => {
    fondoRecibo.classList.add('oculto');
    enlaceDescargaRecibo.classList.add('oculto');
    reciboContenidoEl.innerHTML = '';
  });

  document.getElementById('boton-cerrar-recibo-x').addEventListener('click', () => {
    botonNuevaVenta.click();
  });

  fondoRecibo.addEventListener('click', (e) => {
    if (e.target === fondoRecibo) {
      fondoRecibo.classList.add('oculto');
    }
  });

  await cargarProductos();
  await cargarBancos();
  await cargarAjustes();
  renderizarCarrito();
});
