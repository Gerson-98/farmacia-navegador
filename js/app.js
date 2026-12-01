/**
 * app.js — Entrada de la app (index.html). No hay pantalla de inicio de sesión:
 * la app abre directo en Vender con el perfil de administración.
 *
 * - La primera vez crea los perfiles de demostración y carga la farmacia de
 *   ejemplo (medicinas con foto, existencias, 15 días de ventas y caja abierta).
 * - Si el catálogo de demostración cambió de versión, lo vuelve a cargar.
 * - Con ?perfil=1 muestra la lista de perfiles para cambiar quién atiende.
 */

document.addEventListener('DOMContentLoaded', async () => {
  const params = new URLSearchParams(window.location.search);
  const quiereCambiarPerfil = params.has('perfil');
  const cargandoEl = document.getElementById('entrada-cargando');
  const mensajeEl = document.getElementById('entrada-mensaje');
  const perfilesEl = document.getElementById('entrada-perfiles');
  const listaEl = document.getElementById('lista-perfiles');
  const errorEl = document.getElementById('entrada-error');

  const DESTINO = 'pages/venta.html';

  try {
    await prepararDemostracion();
  } catch (err) {
    console.error(err);
    errorEl.textContent = 'No se pudo preparar la base de datos de este dispositivo.';
    errorEl.classList.add('visible');
  }

  const usuarios = (await Auth.listarUsuarios().catch(() => [])).filter((u) => u.activo !== false);

  if (!quiereCambiarPerfil) {
    const sesion = Auth.obtenerSesion();
    const sigueExistiendo = sesion && usuarios.some((u) => u.id === sesion.id);
    if (!sigueExistiendo) {
      const admin = usuarios.find((u) => Auth.esAdministrador(u)) || usuarios[0];
      if (admin) Auth.entrarComo(admin);
    }
    window.location.replace(DESTINO);
    return;
  }

  // ---- Elegir perfil ----
  cargandoEl.classList.add('oculto');
  perfilesEl.classList.remove('oculto');
  const actual = Auth.obtenerSesion();
  const ETIQUETA_ROL = { administrador: 'Administración · acceso completo', 'dueña': 'Administración · acceso completo', cajero: 'Caja y ventas', vendedor: 'Ventas' };

  usuarios
    .sort((a, b) => (Auth.esAdministrador(b) ? 1 : 0) - (Auth.esAdministrador(a) ? 1 : 0))
    .forEach((u) => {
      const boton = document.createElement('button');
      boton.type = 'button';
      boton.className = 'perfil-opcion' + (actual && actual.id === u.id ? ' perfil-opcion--actual' : '');
      const inicial = (u.nombre || '?').trim().charAt(0).toUpperCase();
      boton.innerHTML = `
        <span class="perfil-opcion__avatar">${FarmaciaUtil.escaparHtml(inicial)}</span>
        <span class="perfil-opcion__texto">
          <strong>${FarmaciaUtil.escaparHtml(u.nombre)}</strong>
          <small>${FarmaciaUtil.escaparHtml(ETIQUETA_ROL[u.rol] || u.rol)}</small>
        </span>
        ${actual && actual.id === u.id ? '<span class="perfil-opcion__marca">Actual</span>' : ''}
      `;
      boton.addEventListener('click', () => {
        Auth.entrarComo(u);
        window.location.replace(DESTINO);
      });
      listaEl.appendChild(boton);
    });

  async function prepararDemostracion() {
    if (!(await Auth.existeAlgunUsuario())) {
      mensajeEl.textContent = 'Preparando la farmacia de demostración…';
      await Auth.crearUsuario({ nombre: 'Administración', usuario: 'admin', password: '12345', rol: 'administrador' });
      await Auth.crearUsuario({ nombre: 'Andrea (caja)', usuario: 'andrea', password: '1234', rol: 'cajero' });
    }

    let versionCargada = null;
    try { versionCargada = localStorage.getItem('farmacia_demo_version'); } catch (e) { /* sin almacenamiento */ }
    if (versionCargada !== DemoDatos.VERSION) {
      mensajeEl.textContent = 'Cargando medicinas, ventas y caja de ejemplo…';
      await DemoDatos.cargar();
      const ajustes = (await DB.obtenerPorId(DB.STORES.AJUSTES, 1)) || { id: 1 };
      await DB.actualizar(DB.STORES.AJUSTES, {
        ...ajustes,
        id: 1,
        telefonoNegocio: ajustes.telefonoNegocio || '2222-3344',
        direccionNegocio: ajustes.direccionNegocio || '6a. avenida 10-25, zona 1, Ciudad de Guatemala',
      });
      try { localStorage.setItem('farmacia_ultimo_respaldo', String(Date.now())); } catch (e) { /* sin almacenamiento */ }
    }
  }
});
