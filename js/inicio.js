/**
 * inicio.js — Pantalla de inicio con botones grandes (pages/inicio.html).
 */

document.addEventListener('DOMContentLoaded', async () => {
  const sesion = Auth.requerirSesion('../index.html');
  if (!sesion) return;

  document.getElementById('nombre-usuario-activo').textContent = sesion.nombre;

  if (typeof VERSION_SW !== 'undefined') {
    document.getElementById('inicio-version').textContent = `Versión ${VERSION_SW}`;
  }

  if (Auth.esAdministrador(sesion)) {
    document.getElementById('boton-inicio-reportes').classList.remove('oculto');
    document.getElementById('boton-inicio-respaldo').classList.remove('oculto');
    document.getElementById('boton-inicio-usuarios').classList.remove('oculto');
    Auth.hayPinsConfigurados()
      .then((hay) => {
        if (!hay) document.getElementById('aviso-codigos').classList.remove('oculto');
      })
      .catch(() => {});
  }

  document.getElementById('boton-salir').addEventListener('click', () => {
    Auth.logout();
    window.location.href = '../index.html';
  });

  const esAdminInicio = Auth.esAdministrador(sesion);
  if (!esAdminInicio) {
    // El cajero no ve el monto vendido: se quita ese dato del resumen.
    const ventasHoyWrap = document.getElementById('resumen-ventas-hoy-wrap');
    if (ventasHoyWrap) ventasHoyWrap.remove();
  }

  await cargarResumenHoy(esAdminInicio);
  await cargarAlertasInventario();
});

// Avisos de lo que necesita atención: vencidos, por vencer y por agotarse.
async function cargarAlertasInventario() {
  const cont = document.getElementById('inicio-alertas');
  if (!cont) return;
  try {
    const productos = (await DB.obtenerTodos(DB.STORES.PRODUCTOS)).filter((p) => p.activo !== false);
    const vencidos = productos.filter((p) => FarmaciaUtil.estadoVencimiento(p) === 'vencido' && (p.stockUnidades || 0) > 0);
    const porVencer = productos.filter((p) => FarmaciaUtil.estadoVencimiento(p) === 'porVencer' && (p.stockUnidades || 0) > 0);
    const agotados = productos.filter((p) => FarmaciaUtil.estadoStock(p) === 'agotado');
    const bajos = productos.filter((p) => FarmaciaUtil.estadoStock(p) === 'bajo');

    const items = [];
    if (vencidos.length) items.push({ icono: '⛔', clase: 'rojo', texto: `${vencidos.length} producto${vencidos.length === 1 ? '' : 's'} vencido${vencidos.length === 1 ? '' : 's'}: sácalo${vencidos.length === 1 ? '' : 's'} del estante` });
    if (porVencer.length) items.push({ icono: '⏳', clase: 'naranja', texto: `${porVencer.length} por vencer en menos de ${DIAS_ALERTA_VENCIMIENTO} días` });
    if (agotados.length) items.push({ icono: '🚫', clase: 'rojo', texto: `${agotados.length} agotado${agotados.length === 1 ? '' : 's'}` });
    if (bajos.length) items.push({ icono: '⚠️', clase: 'naranja', texto: `${bajos.length} por agotarse` });
    if (!items.length) return;

    cont.innerHTML = '<span class="inicio-alertas__titulo">Atención en el inventario</span>' + items.map((i) =>
      `<a href="inventario.html" class="inicio-alerta inicio-alerta--${i.clase}"><span>${i.icono}</span><span>${i.texto}</span></a>`
    ).join('');
    cont.classList.remove('oculto');
  } catch (err) {
    // sin alertas
  }
}

function formatearMoneda(monto) {
  return 'Q ' + monto.toLocaleString('es-GT', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

async function cargarResumenHoy(incluirVentas) {
  const fechaEl = document.getElementById('resumen-fecha-hoy');
  fechaEl.textContent = new Date().toLocaleDateString('es-GT', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  });

  try {
    const todasLasCajas = await DB.obtenerTodos(DB.STORES.CAJAS);
    const hayAbierta = todasLasCajas.some((c) => !c.cerrada);
    const estadoCajaEl = document.getElementById('resumen-estado-caja');
    estadoCajaEl.textContent = hayAbierta ? '🟢 Abierta' : '🔒 Cerrada';
    estadoCajaEl.classList.toggle('resumen-hoy-inicio__valor--ok', hayAbierta);
    estadoCajaEl.classList.toggle('resumen-hoy-inicio__valor--alerta', !hayAbierta);

    if (!incluirVentas) return;

    const inicioHoy = new Date();
    inicioHoy.setHours(0, 0, 0, 0);
    const finHoy = new Date();
    finHoy.setHours(23, 59, 59, 999);

    const todasLasVentas = await DB.obtenerTodos(DB.STORES.VENTAS);
    const ventasHoy = todasLasVentas.filter(
      (v) => !v.cancelada && v.fecha >= inicioHoy.getTime() && v.fecha <= finHoy.getTime()
    );
    const totalHoy = ventasHoy.reduce((acc, v) => acc + (v.total || 0), 0);
    document.getElementById('resumen-ventas-hoy').textContent = formatearMoneda(totalHoy);
  } catch (err) {
    console.error(err);
  }
}
