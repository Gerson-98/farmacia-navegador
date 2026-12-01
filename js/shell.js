/**
 * shell.js — Barra superior común a todas las pantallas: marca, pestañas
 * (Venta, Inventario, Caja, Reportes, Respaldo, Usuarios), estado de la caja y
 * botón de perfil. En tablet vertical las pestañas pasan a una barra inferior.
 *
 * Se carga después de auth.js y ANTES del script de cada página: así los
 * elementos #nombre-usuario-activo y #boton-salir ya existen cuando la página
 * les pone el nombre y el evento de "Cambiar perfil".
 */
var FarmaciaShell = window.FarmaciaShell || {
  inicial(nombre) {
    const t = String(nombre || '?').trim().charAt(0).toUpperCase();
    return t.replace(/[<>&"]/g, '');
  },
};
window.FarmaciaShell = FarmaciaShell;

(() => {
  const header = document.getElementById('app-header');
  if (!header) return;

  const ICONOS = {
    venta: '<path d="M3 4h2l2.4 10.2a1 1 0 0 0 1 .8h8.9a1 1 0 0 0 1-.8L20 7H6.2"/><circle cx="9" cy="19.5" r="1.5"/><circle cx="17" cy="19.5" r="1.5"/>',
    inventario: '<path d="M21 8 12 3 3 8v8l9 5 9-5z"/><path d="m3 8 9 5 9-5M12 13v8"/>',
    caja: '<rect x="2.5" y="6" width="19" height="12" rx="2"/><circle cx="12" cy="12" r="2.6"/><path d="M6 9.5v5M18 9.5v5"/>',
    reportes: '<path d="M4 20V10M10 20V4M16 20v-7M21 20H3"/>',
    respaldo: '<path d="M7 18a4.5 4.5 0 0 1-.6-9 6 6 0 0 1 11.4 1.6A3.8 3.8 0 0 1 17.5 18z"/><path d="m9.5 13.5 2.5-2.5 2.5 2.5M12 11v6"/>',
    usuarios: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20a6.5 6.5 0 0 1 13 0M16 4.6a3.5 3.5 0 0 1 0 6.8M18.5 14a6 6 0 0 1 3 6"/>',
  };
  const svg = (k) => `<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONOS[k]}</svg>`;

  const PESTANAS = [
    { k: 'venta', href: 'venta.html', texto: 'Venta' },
    { k: 'inventario', href: 'inventario.html', texto: 'Inventario' },
    { k: 'caja', href: 'caja.html', texto: 'Caja' },
    { k: 'reportes', href: 'reportes.html', texto: 'Reportes', id: 'nav-reportes' },
    { k: 'respaldo', href: 'respaldo.html', texto: 'Respaldo', id: 'nav-respaldo' },
    { k: 'usuarios', href: 'usuarios.html', texto: 'Usuarios', id: 'nav-usuarios' },
  ];

  const archivo = (location.pathname.split('/').pop() || '').replace('.html', '');
  const sesion = Auth.obtenerSesion();
  const esAdmin = Auth.esAdministrador(sesion);

  const pestanasHtml = PESTANAS
    .filter((p) => esAdmin || !p.id)
    .map((p) => `<a href="${p.href}" class="pestana${p.k === archivo ? ' activa' : ''}"${p.id ? ` id="${p.id}"` : ''}${p.k === archivo ? ' aria-current="page"' : ''}>${svg(p.k)}<span>${p.texto}</span></a>`)
    .join('');

  header.innerHTML = `
    <a href="venta.html" class="marca">
      <img src="../icons/logo.png" alt="" class="marca__logo" />
      <span class="marca__texto"><strong>Farmacia San Rafael</strong><small>Ventas · Caja · Inventario</small></span>
    </a>
    <nav class="pestanas" aria-label="Secciones">${pestanasHtml}</nav>
    <div class="barra__derecha">
      <a href="caja.html" class="estado-caja oculto" id="shell-estado-caja"></a>
      <button type="button" class="boton-perfil" id="boton-salir" title="Cambiar de perfil">
        <span class="boton-perfil__avatar" id="shell-avatar">${sesion ? FarmaciaShell.inicial(sesion.nombre) : '?'}</span>
        <span class="boton-perfil__texto"><span id="nombre-usuario-activo"></span><small>Cambiar perfil</small></span>
      </button>
    </div>
  `;
  document.body.classList.add('con-shell');

  // Estado de la caja (abierta/cerrada) a la vista en todas las pantallas.
  DB.obtenerTodos(DB.STORES.CAJAS)
    .then((cajas) => {
      const abierta = cajas.some((c) => !c.cerrada);
      const el = document.getElementById('shell-estado-caja');
      el.textContent = abierta ? 'Caja abierta' : 'Caja cerrada';
      el.classList.toggle('estado-caja--abierta', abierta);
      el.classList.toggle('estado-caja--cerrada', !abierta);
      el.classList.remove('oculto');
    })
    .catch(() => {});
})();
