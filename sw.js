const CACHE_NAME = 'farmacia-v3';

const ARCHIVOS_ESTATICOS = [
  './',
  './index.html',
  './manifest.json',
  './css/styles.css',
  './js/sha256.js',
  './js/db.js',
  './js/auth.js',
  './js/pin.js',
  './js/app.js',
  './js/inicio.js',
  './js/inventario.js',
  './js/demo-datos.js',
  './js/shell.js',
  './js/farmacia-util.js',
  './creditos.html',
  './js/impresora-ble.js',
  './js/aviso-respaldo.js',
  './js/venta.js',
  './js/reportes.js',
  './js/usuarios.js',
  './js/caja.js',
  './js/respaldo.js',
  './js/registrar-sw.js',
  './pages/inicio.html',
  './pages/inventario.html',
  './pages/venta.html',
  './pages/reportes.html',
  './pages/usuarios.html',
  './pages/caja.html',
  './pages/gastos.html',
  './pages/respaldo.html',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './icons/icon-maskable-512.png',
  './icons/logo.png',
  './img/productos/acetaminofen.webp',
  './img/productos/alcohol-gel.webp',
  './img/productos/amoxicilina.webp',
  './img/productos/antigripal.webp',
  './img/productos/aspirina.webp',
  './img/productos/biberon.webp',
  './img/productos/botiquin.webp',
  './img/productos/cepillo.webp',
  './img/productos/chupete.webp',
  './img/productos/ciprofloxacino.webp',
  './img/productos/complejo-b.webp',
  './img/productos/crema-bebe.webp',
  './img/productos/curitas.webp',
  './img/productos/diclofenaco.webp',
  './img/productos/garganta.webp',
  './img/productos/glucometro.webp',
  './img/productos/gotas.webp',
  './img/productos/hidrocortisona.webp',
  './img/productos/ibuprofeno.webp',
  './img/productos/jabon.webp',
  './img/productos/jarabe-infantil.webp',
  './img/productos/jarabe-tos.webp',
  './img/productos/jeringa.webp',
  './img/productos/loratadina.webp',
  './img/productos/losartan.webp',
  './img/productos/mascarilla.webp',
  './img/productos/metformina.webp',
  './img/productos/multivitaminico.webp',
  './img/productos/omega-3.webp',
  './img/productos/omeprazol.webp',
  './img/productos/panales.webp',
  './img/productos/panuelos.webp',
  './img/productos/pasta-dental.webp',
  './img/productos/suero-oral.webp',
  './img/productos/tensiometro.webp',
  './img/productos/termometro.webp',
  './img/productos/vitamina-c.webp'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(CACHE_NAME)
      .then((cache) => {
        // cache: 'reload' obliga a pedir cada archivo a la red y no al
        // caché HTTP del navegador (GitHub Pages lo deja 10 min), para que
        // la versión nueva nunca se guarde con archivos viejos.
        return Promise.allSettled(
          ARCHIVOS_ESTATICOS.map((url) => cache.add(new Request(url, { cache: 'reload' })))
        );
      })
      // Se activa en cuanto termina de instalar, sin esperar a que iOS suelte
      // la app anterior (a veces la mantiene viva aunque se cierre desde
      // multitarea y la actualización quedaba "en espera" por días).
      // NO se usa clients.claim(): esa combinación sí podía romper una
      // navegación a mitad de camino. Las páginas ya abiertas siguen con su
      // código hasta la siguiente navegación, y desde ahí todo es la versión
      // nueva.
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((nombres) => {
      return Promise.all(
        nombres
          .filter((nombre) => nombre !== CACHE_NAME)
          .map((nombre) => caches.delete(nombre))
      );
    })
  );
});

self.addEventListener('fetch', (event) => {
  const request = event.request;

  if (request.method !== 'GET') return;
  if (new URL(request.url).origin !== self.location.origin) return;

  event.respondWith(
    caches.match(request).then((respuestaCache) => {
      if (respuestaCache) return respuestaCache;

      return fetch(request, { cache: 'no-store' })
        .then((respuestaRed) => {
          // Solo se cachean respuestas 200 completas: una 304 (sin cuerpo)
          // guardada en caché rompería cualquier carga futura de esa URL.
          if (respuestaRed.ok && respuestaRed.status === 200) {
            const copia = respuestaRed.clone();
            event.waitUntil(
              caches.open(CACHE_NAME).then((cache) => cache.put(request, copia))
            );
          }
          return respuestaRed;
        })
        .catch(() => {
          return new Response('', { status: 504, statusText: 'Sin conexión y sin caché disponible' });
        });
    })
  );
});
