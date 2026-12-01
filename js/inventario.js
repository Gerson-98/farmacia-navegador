/**
 * inventario.js — Catálogo y existencias (pages/inventario.html).
 * Alta y edición de productos con sus presentaciones (unidad, blíster, caja),
 * y movimientos de existencias: entrada, conteo del estante y baja.
 */

document.addEventListener('DOMContentLoaded', async () => {
  const sesion = Auth.requerirSesion('../index.html');
  if (!sesion) return;

  document.getElementById('nombre-usuario-activo').textContent = sesion.nombre;
  Auth.aplicarPermisosNav(sesion);
  document.getElementById('boton-salir').addEventListener('click', () => {
    // Sin cierre de sesión: el botón del perfil lleva a elegir quién atiende.
    window.location.href = '../index.html?perfil=1';
  });

  const U = FarmaciaUtil;
  const esAdmin = Auth.esAdministrador(sesion);

  // ---------- Elementos ----------
  const listaEl = document.getElementById('lista-productos');
  const estadoVacioEl = document.getElementById('estado-vacio');
  const estadoVacioTextoEl = document.getElementById('estado-vacio-texto');
  const buscadorEl = document.getElementById('buscador-productos');
  const filtrosEl = document.getElementById('inv-filtros');

  const fondoModal = document.getElementById('fondo-modal');
  const formProducto = document.getElementById('form-producto');
  const tituloModal = document.getElementById('titulo-modal');
  const errorProducto = document.getElementById('error-producto');
  const campos = {
    id: document.getElementById('producto-id'),
    nombre: document.getElementById('producto-nombre'),
    principio: document.getElementById('producto-principio'),
    laboratorio: document.getElementById('producto-laboratorio'),
    codigo: document.getElementById('producto-codigo'),
    categoria: document.getElementById('producto-categoria'),
    unidad: document.getElementById('producto-unidad'),
    precioUnidad: document.getElementById('producto-precio-unidad'),
    unidadesBlister: document.getElementById('producto-unidades-blister'),
    precioBlister: document.getElementById('producto-precio-blister'),
    unidadesCaja: document.getElementById('producto-unidades-caja'),
    precioCaja: document.getElementById('producto-precio-caja'),
    costoCaja: document.getElementById('producto-costo-caja'),
    costoUnidad: document.getElementById('producto-costo-unidad'),
    minimo: document.getElementById('producto-minimo'),
    vence: document.getElementById('producto-vence'),
  };

  let todosLosProductos = [];
  let filtroActivo = 'todos';

  UNIDADES_BASE.forEach((u) => {
    const opt = document.createElement('option');
    opt.value = u;
    opt.textContent = u;
    campos.unidad.appendChild(opt);
  });

  if (esAdmin) document.getElementById('inv-valor-wrap').classList.remove('oculto');

  // ---------- Carga y lista ----------

  async function cargarProductos() {
    todosLosProductos = await DB.obtenerTodos(DB.STORES.PRODUCTOS);
    todosLosProductos.sort((a, b) => a.nombre.localeCompare(b.nombre));
    llenarCategorias();
    actualizarResumen();
    renderizarLista();
  }

  function llenarCategorias() {
    const set = new Set();
    todosLosProductos.forEach((p) => p.categoria && set.add(p.categoria));
    const labs = new Set();
    todosLosProductos.forEach((p) => p.laboratorio && labs.add(p.laboratorio));
    const dlLabs = document.getElementById('lista-laboratorios');
    dlLabs.innerHTML = '';
    Array.from(labs).sort().forEach((l) => {
      const opt = document.createElement('option');
      opt.value = l;
      dlLabs.appendChild(opt);
    });
    const dl = document.getElementById('lista-categorias');
    dl.innerHTML = '';
    Array.from(set).sort().forEach((c) => {
      const opt = document.createElement('option');
      opt.value = c;
      dl.appendChild(opt);
    });
  }

  function actualizarResumen() {
    const bajos = todosLosProductos.filter((p) => ['bajo', 'agotado'].includes(U.estadoStock(p))).length;
    const vencen = todosLosProductos.filter((p) => ['porVencer', 'vencido'].includes(U.estadoVencimiento(p))).length;
    document.getElementById('inv-total').textContent = String(todosLosProductos.length);
    document.getElementById('inv-bajos').textContent = String(bajos);
    document.getElementById('inv-vencen').textContent = String(vencen);
    const valor = todosLosProductos.reduce((a, p) => a + (p.stockUnidades || 0) * (p.costoUnidad || 0), 0);
    document.getElementById('inv-valor').textContent = U.formatearMoneda(valor);
  }

  function pasaFiltro(p) {
    switch (filtroActivo) {
      case 'bajos': return ['bajo', 'agotado'].includes(U.estadoStock(p));
      case 'vencen': return ['porVencer', 'vencido'].includes(U.estadoVencimiento(p));
      case 'agotados': return U.estadoStock(p) === 'agotado';
      default: return true;
    }
  }

  filtrosEl.querySelectorAll('.chip-categoria').forEach((chip) => {
    chip.addEventListener('click', () => {
      filtroActivo = chip.dataset.filtro;
      filtrosEl.querySelectorAll('.chip-categoria').forEach((c) => c.classList.toggle('activo', c === chip));
      renderizarLista();
    });
  });
  buscadorEl.addEventListener('input', renderizarLista);

  function etiquetasHtml(p) {
    const out = [];
    const st = U.estadoStock(p);
    if (st === 'agotado') out.push('<span class="etiqueta-stock etiqueta-stock--agotado">Agotado</span>');
    else if (st === 'bajo') out.push('<span class="etiqueta-stock etiqueta-stock--bajo">Por agotarse</span>');
    const ve = U.estadoVencimiento(p);
    if (ve === 'vencido') out.push('<span class="etiqueta-stock etiqueta-stock--agotado">Vencido</span>');
    else if (ve === 'porVencer') out.push('<span class="etiqueta-stock etiqueta-stock--bajo">Por vencer</span>');
    return out.join('');
  }

  function preciosHtml(p) {
    return U.presentaciones(p)
      .map((pr) => `<span class="inv-precio">${U.escaparHtml(pr.nombre)}${pr.factor > 1 ? ` (${pr.factor})` : ''}: <strong>${U.formatearMoneda(pr.precio)}</strong></span>`)
      .join('');
  }

  function renderizarLista() {
    const busqueda = U.normalizarTexto(buscadorEl.value.trim());
    const visibles = todosLosProductos.filter(
      (p) => pasaFiltro(p) && (!busqueda || busqueda.split(/\s+/).every((w) => U.normalizarTexto([p.nombre, p.categoria, p.principioActivo, p.laboratorio, p.codigo].filter(Boolean).join(' ')).includes(w)))
    );

    listaEl.innerHTML = '';
    if (visibles.length === 0) {
      estadoVacioEl.classList.remove('oculto');
      estadoVacioTextoEl.innerHTML = todosLosProductos.length === 0
        ? 'Todavía no has agregado productos.<br />Toca "Nuevo producto" para empezar.'
        : 'No hay productos que coincidan.';
      return;
    }
    estadoVacioEl.classList.add('oculto');

    visibles.forEach((p) => {
      const tarjeta = document.createElement('div');
      tarjeta.className = 'tarjeta-producto inv-tarjeta';
      const venc = U.textoVencimiento(p);
      const meta = [p.principioActivo, p.laboratorio, p.codigo].filter(Boolean).map(U.escaparHtml).join(' · ');
      tarjeta.innerHTML = `
        ${p.foto ? `<img class="inv-foto" src="../${U.escaparHtml(p.foto)}" alt="" loading="lazy" decoding="async" />` : '<span class="inv-foto inv-foto--vacia" aria-hidden="true">💊</span>'}
        <div class="tarjeta-producto__info">
          <p class="tarjeta-producto__nombre">${U.escaparHtml(p.nombre)}</p>
          ${p.categoria ? `<span class="tarjeta-producto__categoria">${U.escaparHtml(p.categoria)}</span>` : ''}
          ${meta ? `<span class="inv-meta">${meta}</span>` : ''}
          <div class="inv-existencias">
            <strong>${U.escaparHtml(U.describirStock(p.stockUnidades, p))}</strong>
            ${(p.unidadesPorBlister > 1 || p.unidadesPorCaja > 1) && p.stockUnidades > 0
              ? `<span class="inv-total-unidades">(${U.escaparHtml(U.textoTotalUnidades(p.stockUnidades, p))})</span>` : ''}
            ${etiquetasHtml(p)}
          </div>
          <div class="inv-precios">${preciosHtml(p)}</div>
          ${venc ? `<small class="inv-vence">${U.escaparHtml(venc)}</small>` : ''}
        </div>
        <div class="tarjeta-producto__acciones inv-acciones">
          <button class="boton boton-primario boton-chico" data-accion="entrada">➕ Entrada</button>
          <button class="boton boton-secundario boton-chico" data-accion="conteo">📋 Contar</button>
          <button class="boton-icono boton-editar" title="Editar">✏️</button>
          <button class="boton-icono boton-icono--eliminar boton-eliminar" title="Eliminar">🗑️</button>
        </div>
      `;
      tarjeta.querySelector('[data-accion="entrada"]').addEventListener('click', () => abrirStock(p, 'entrada'));
      tarjeta.querySelector('[data-accion="conteo"]').addEventListener('click', () => abrirStock(p, 'conteo'));
      tarjeta.querySelector('.boton-editar').addEventListener('click', () => abrirModal(p));
      tarjeta.querySelector('.boton-eliminar').addEventListener('click', () => eliminarProducto(p));
      listaEl.appendChild(tarjeta);
    });
  }

  // ---------- Formulario de producto ----------

  function actualizarEtiquetasUnidad() {
    const u = campos.unidad.value || 'Tableta';
    const plural = U.plural(u, 2);
    const cap = plural.charAt(0).toUpperCase() + plural.slice(1);
    document.getElementById('etiqueta-fila-unidad').textContent = `${u} suelta`;
    document.getElementById('etiqueta-unidades-blister').textContent = `${cap} por blíster`;
    document.getElementById('etiqueta-unidades-caja').textContent = `${cap} por caja`;
    document.getElementById('etiqueta-costo-unidad').textContent = `Costo por ${u.toLowerCase()} (Q)`;
    document.getElementById('etiqueta-minimo').textContent = `Avisar si quedan menos de (${plural})`;
  }
  campos.unidad.addEventListener('change', actualizarEtiquetasUnidad);

  // Con el costo de la caja y las unidades por caja se calcula el costo por unidad.
  function recalcularCostoUnidad() {
    const costoCaja = parseFloat(campos.costoCaja.value);
    const porCaja = parseInt(campos.unidadesCaja.value, 10);
    if (costoCaja > 0 && porCaja > 1) {
      campos.costoUnidad.value = String(Math.round((costoCaja / porCaja) * 10000) / 10000);
    }
  }
  campos.costoCaja.addEventListener('input', recalcularCostoUnidad);
  campos.unidadesCaja.addEventListener('input', recalcularCostoUnidad);

  document.getElementById('boton-nuevo-producto').addEventListener('click', () => abrirModal());
  document.getElementById('boton-cancelar-modal').addEventListener('click', cerrarModal);
  document.getElementById('boton-cerrar-modal-x').addEventListener('click', cerrarModal);
  fondoModal.addEventListener('click', (e) => { if (e.target === fondoModal) cerrarModal(); });

  function mostrarErrorProducto(m) {
    errorProducto.textContent = m;
    errorProducto.classList.add('visible');
  }

  function abrirModal(p = null) {
    formProducto.reset();
    errorProducto.classList.remove('visible');
    campos.unidad.value = 'Tableta';
    document.getElementById('ayuda-stock-nuevo').classList.toggle('oculto', !!p);
    if (p) {
      tituloModal.textContent = 'Editar producto';
      campos.id.value = p.id;
      campos.nombre.value = p.nombre;
      campos.principio.value = p.principioActivo || '';
      campos.laboratorio.value = p.laboratorio || '';
      campos.codigo.value = p.codigo || '';
      campos.categoria.value = p.categoria || '';
      campos.unidad.value = p.unidad || 'Tableta';
      campos.precioUnidad.value = p.precioUnidad || '';
      campos.unidadesBlister.value = p.unidadesPorBlister || '';
      campos.precioBlister.value = p.precioBlister || '';
      campos.unidadesCaja.value = p.unidadesPorCaja || '';
      campos.precioCaja.value = p.precioCaja || '';
      campos.costoUnidad.value = p.costoUnidad || '';
      campos.minimo.value = p.stockMinimo || '';
      campos.vence.value = p.vence || '';
    } else {
      tituloModal.textContent = 'Nuevo producto';
      campos.id.value = '';
    }
    actualizarEtiquetasUnidad();
    fondoModal.classList.remove('oculto');
    campos.nombre.focus();
  }

  function cerrarModal() {
    fondoModal.classList.add('oculto');
  }

  const num = (el) => {
    const v = parseFloat(el.value);
    return isNaN(v) ? 0 : v;
  };

  formProducto.addEventListener('submit', async (e) => {
    e.preventDefault();
    errorProducto.classList.remove('visible');

    const nombre = campos.nombre.value.trim();
    const datos = {
      nombre,
      principioActivo: campos.principio.value.trim(),
      laboratorio: campos.laboratorio.value.trim(),
      codigo: campos.codigo.value.trim(),
      categoria: campos.categoria.value.trim(),
      unidad: campos.unidad.value || 'Tableta',
      precioUnidad: num(campos.precioUnidad),
      unidadesPorBlister: Math.round(num(campos.unidadesBlister)),
      precioBlister: num(campos.precioBlister),
      unidadesPorCaja: Math.round(num(campos.unidadesCaja)),
      precioCaja: num(campos.precioCaja),
      costoUnidad: num(campos.costoUnidad),
      stockMinimo: Math.round(num(campos.minimo)),
      vence: campos.vence.value || '',
    };

    if (!nombre) return mostrarErrorProducto('El nombre es obligatorio.');
    if (datos.precioBlister > 0 && datos.unidadesPorBlister < 2) {
      return mostrarErrorProducto(`Indica cuántas ${U.plural(datos.unidad, 2)} trae un blíster.`);
    }
    if (datos.precioCaja > 0 && datos.unidadesPorCaja < 2) {
      return mostrarErrorProducto(`Indica cuántas ${U.plural(datos.unidad, 2)} trae una caja.`);
    }
    if (!(datos.precioUnidad > 0 || datos.precioBlister > 0 || datos.precioCaja > 0)) {
      return mostrarErrorProducto('Escribe al menos un precio de venta (unidad, blíster o caja).');
    }

    const botonGuardar = formProducto.querySelector('button[type="submit"]');
    if (botonGuardar.disabled) return;
    botonGuardar.disabled = true;
    try {
      const idExistente = campos.id.value ? Number(campos.id.value) : null;
      if (idExistente) {
        const actual = await DB.obtenerPorId(DB.STORES.PRODUCTOS, idExistente);
        await DB.actualizar(DB.STORES.PRODUCTOS, { ...actual, ...datos });
      } else {
        await DB.agregar(DB.STORES.PRODUCTOS, { ...datos, stockUnidades: 0, activo: true, creadoEn: Date.now() });
      }
      cerrarModal();
      await cargarProductos();
    } catch (err) {
      mostrarErrorProducto('No se pudo guardar el producto.');
    } finally {
      botonGuardar.disabled = false;
    }
  });

  async function eliminarProducto(p) {
    if (!window.confirm(`¿Eliminar "${p.nombre}" del inventario?\nLas ventas ya registradas no se borran.`)) return;
    await DB.eliminar(DB.STORES.PRODUCTOS, p.id);
    await cargarProductos();
  }

  // ---------- Movimientos de existencias ----------

  const fondoStock = document.getElementById('fondo-stock');
  const stockCamposEl = document.getElementById('stock-campos');
  const stockResultadoEl = document.getElementById('stock-resultado');
  const stockErrorEl = document.getElementById('stock-error');
  const stockNotaEl = document.getElementById('stock-nota');
  const stockVenceEl = document.getElementById('stock-vence');
  const stockModosEl = document.getElementById('stock-modos');
  let productoStock = null;
  let modoStock = 'entrada';

  const INSTRUCCIONES = {
    entrada: 'Escribe lo que acaba de llegar. Se suma a lo que ya hay.',
    conteo: 'Cuenta lo que hay realmente en el estante. El sistema lo deja exactamente así.',
    baja: 'Escribe lo que se saca del inventario (dañado, vencido o perdido).',
  };

  function crearCamposStock(p) {
    stockCamposEl.innerHTML = '';
    const defs = [];
    if (p.unidadesPorCaja > 1) defs.push(['caja', 'Cajas']);
    if (p.unidadesPorBlister > 1) defs.push(['blister', 'Blísteres']);
    defs.push(['unidad', U.plural(p.unidad || 'Unidad', 2).replace(/^./, (c) => c.toUpperCase())]);
    defs.forEach(([tipo, etiqueta]) => {
      const div = document.createElement('div');
      div.className = 'campo campo--compacto';
      div.innerHTML = `<label for="stock-${tipo}">${etiqueta}</label>
        <input type="number" id="stock-${tipo}" data-tipo="${tipo}" min="0" step="1" inputmode="numeric" placeholder="0" />`;
      stockCamposEl.appendChild(div);
      div.querySelector('input').addEventListener('input', actualizarResultadoStock);
    });
  }

  // Unidades base que representan los números escritos en el formulario.
  function unidadesEscritas() {
    let total = 0;
    stockCamposEl.querySelectorAll('input').forEach((inp) => {
      const n = Math.max(0, Math.round(parseFloat(inp.value) || 0));
      const f = inp.dataset.tipo === 'caja' ? productoStock.unidadesPorCaja
        : inp.dataset.tipo === 'blister' ? productoStock.unidadesPorBlister : 1;
      total += n * f;
    });
    return total;
  }

  function actualizarResultadoStock() {
    const p = productoStock;
    const actual = p.stockUnidades || 0;
    const escritas = unidadesEscritas();
    let despues = actual;
    if (modoStock === 'entrada') despues = actual + escritas;
    else if (modoStock === 'baja') despues = actual - escritas;
    else despues = escritas;
    const dif = despues - actual;
    const difTxt = dif === 0 ? 'sin cambios' : `${dif > 0 ? '+' : '−'}${Math.abs(dif)} ${U.plural(p.unidad || 'Unidad', Math.abs(dif))}`;
    stockResultadoEl.innerHTML = `Quedará: <strong>${U.escaparHtml(U.describirStock(Math.max(0, despues), p))}</strong> <span class="inv-total-unidades">(${difTxt})</span>`;
  }

  async function abrirStock(p, modo) {
    productoStock = p;
    stockErrorEl.classList.remove('visible');
    document.getElementById('stock-titulo').textContent = p.nombre;
    document.getElementById('stock-actual').textContent = `Ahora hay: ${U.describirStock(p.stockUnidades, p)}`;
    stockNotaEl.value = '';
    stockVenceEl.value = '';
    crearCamposStock(p);
    cambiarModo(modo);
    fondoStock.classList.remove('oculto');
    const primero = stockCamposEl.querySelector('input');
    if (primero) primero.focus();
    cargarHistorial(p);
  }

  function cambiarModo(modo) {
    modoStock = modo;
    stockModosEl.querySelectorAll('.chip-categoria').forEach((c) => c.classList.toggle('activo', c.dataset.modo === modo));
    document.getElementById('stock-instruccion').textContent = INSTRUCCIONES[modo];
    document.getElementById('stock-campo-vence').classList.toggle('oculto', modo === 'baja');
    stockCamposEl.querySelectorAll('input').forEach((i) => { i.value = ''; });
    stockErrorEl.classList.remove('visible');
    actualizarResultadoStock();
  }
  stockModosEl.querySelectorAll('.chip-categoria').forEach((chip) => {
    chip.addEventListener('click', () => cambiarModo(chip.dataset.modo));
  });

  function cerrarStock() {
    fondoStock.classList.add('oculto');
    productoStock = null;
  }
  document.getElementById('boton-cancelar-stock').addEventListener('click', cerrarStock);
  document.getElementById('boton-cerrar-stock-x').addEventListener('click', cerrarStock);
  fondoStock.addEventListener('click', (e) => { if (e.target === fondoStock) cerrarStock(); });

  async function cargarHistorial(p) {
    const cont = document.getElementById('stock-historial');
    cont.innerHTML = '';
    try {
      const movs = await DB.obtenerPorIndice(DB.STORES.MOVIMIENTOS, 'productoId', p.id);
      movs.sort((a, b) => b.fecha - a.fecha);
      if (!movs.length) return;
      const nombres = { entrada: 'Entrada', conteo: 'Conteo', baja: 'Baja' };
      cont.innerHTML = '<p class="form-seccion">Últimos movimientos</p>' + movs.slice(0, 4).map((m) => {
        const fecha = new Date(m.fecha).toLocaleString('es-GT', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });
        const dif = m.stockDespues - m.stockAntes;
        return `<div class="stock-historial__fila"><span>${fecha} · ${nombres[m.tipo] || m.tipo}${m.nota ? ' · ' + U.escaparHtml(m.nota) : ''}</span><strong>${dif > 0 ? '+' : ''}${dif}</strong></div>`;
      }).join('');
    } catch (err) { /* sin historial */ }
  }

  document.getElementById('boton-guardar-stock').addEventListener('click', async () => {
    const p = productoStock;
    if (!p) return;
    stockErrorEl.classList.remove('visible');
    const escritas = unidadesEscritas();
    const actual = p.stockUnidades || 0;

    if (modoStock !== 'conteo' && escritas <= 0) {
      stockErrorEl.textContent = 'Escribe cuántas hay.';
      stockErrorEl.classList.add('visible');
      return;
    }
    if (modoStock === 'baja' && escritas > actual) {
      stockErrorEl.textContent = `No puedes dar de baja más de lo que hay (${U.describirStock(actual, p)}).`;
      stockErrorEl.classList.add('visible');
      return;
    }
    const despues = modoStock === 'entrada' ? actual + escritas : modoStock === 'baja' ? actual - escritas : escritas;

    try {
      const fresco = await DB.obtenerPorId(DB.STORES.PRODUCTOS, p.id);
      const actualizado = { ...fresco, stockUnidades: despues };
      if (modoStock !== 'baja' && stockVenceEl.value) actualizado.vence = stockVenceEl.value;
      await DB.actualizar(DB.STORES.PRODUCTOS, actualizado);
      await DB.agregar(DB.STORES.MOVIMIENTOS, {
        fecha: Date.now(),
        productoId: p.id,
        nombreProducto: p.nombre,
        tipo: modoStock,
        unidades: despues - actual,
        stockAntes: actual,
        stockDespues: despues,
        nota: stockNotaEl.value.trim(),
        usuarioId: sesion.id || null,
      });
      cerrarStock();
      await cargarProductos();
    } catch (err) {
      stockErrorEl.textContent = 'No se pudo guardar. Intenta de nuevo.';
      stockErrorEl.classList.add('visible');
    }
  });

  await cargarProductos();
});
