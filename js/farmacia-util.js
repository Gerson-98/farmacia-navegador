/**
 * farmacia-util.js — Reglas de negocio compartidas (presentaciones,
 * existencias y vencimientos). Las existencias se guardan SIEMPRE en la
 * unidad más pequeña (una tableta, un sobre, un frasco...), así una caja,
 * un blíster o una tableta suelta descuentan del mismo número.
 *
 * Producto:
 *   { id, nombre, categoria, unidad, unidadesPorBlister, unidadesPorCaja,
 *     precioUnidad, precioBlister, precioCaja, costoUnidad,
 *     stockUnidades, stockMinimo, vence, activo }
 */

const DIAS_ALERTA_VENCIMIENTO = 60;

const UNIDADES_BASE = ['Tableta', 'Cápsula', 'Sobre', 'Ampolla', 'Frasco', 'Tubo', 'Pieza'];

const FarmaciaUtil = {
  formatearMoneda(monto) {
    return 'Q ' + (monto || 0).toLocaleString('es-GT', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  },

  redondear2(n) {
    return Math.round((n + Number.EPSILON) * 100) / 100;
  },

  escaparHtml(texto) {
    const div = document.createElement('div');
    div.textContent = texto == null ? '' : String(texto);
    return div.innerHTML;
  },

  normalizarTexto(texto) {
    return String(texto || '')
      .normalize('NFD')
      .replace(/[̀-ͯ]/g, '')
      .toLowerCase();
  },

  // "Tableta" -> "tabletas"; "Frasco" -> "frascos"; "Pieza" -> "piezas".
  plural(palabra, cantidad) {
    const p = String(palabra).toLowerCase();
    if (cantidad === 1) return p;
    if (p === 'blíster') return 'blísteres';
    return /[aeiou]$/.test(p) ? p + 's' : p + 'es';
  },

  // Formas en que se puede vender un producto, de la más chica a la más grande.
  presentaciones(p) {
    const lista = [];
    const unidad = p.unidad || 'Unidad';
    if (p.precioUnidad > 0) lista.push({ tipo: 'unidad', nombre: unidad, factor: 1, precio: p.precioUnidad });
    if (p.precioBlister > 0 && p.unidadesPorBlister > 1) {
      lista.push({ tipo: 'blister', nombre: 'Blíster', factor: p.unidadesPorBlister, precio: p.precioBlister });
    }
    if (p.precioCaja > 0 && p.unidadesPorCaja > 1) {
      lista.push({ tipo: 'caja', nombre: 'Caja', factor: p.unidadesPorCaja, precio: p.precioCaja });
    }
    return lista;
  },

  // Nombre de una presentación según la cantidad ("2 blísteres", "1 caja").
  etiquetaCantidad(tipo, cantidad, p) {
    const base = tipo === 'unidad' ? (p.unidad || 'Unidad') : tipo === 'blister' ? 'Blíster' : 'Caja';
    return `${cantidad} ${this.plural(base, cantidad)}`;
  },

  // "3 cajas · 2 blísteres · 4 tabletas" a partir de las unidades guardadas.
  describirStock(unidades, p) {
    const total = Math.max(0, Math.round(unidades || 0));
    if (total === 0) return '0';
    let resto = total;
    const partes = [];
    if (p.unidadesPorCaja > 1) {
      const cajas = Math.floor(resto / p.unidadesPorCaja);
      if (cajas) partes.push(this.etiquetaCantidad('caja', cajas, p));
      resto -= cajas * p.unidadesPorCaja;
    }
    if (p.unidadesPorBlister > 1) {
      const blisters = Math.floor(resto / p.unidadesPorBlister);
      if (blisters) partes.push(this.etiquetaCantidad('blister', blisters, p));
      resto -= blisters * p.unidadesPorBlister;
    }
    if (resto || !partes.length) partes.push(this.etiquetaCantidad('unidad', resto, p));
    return partes.join(' · ');
  },

  // Total en unidades base, por si hay que mostrarlo junto al desglose.
  textoTotalUnidades(unidades, p) {
    const total = Math.max(0, Math.round(unidades || 0));
    return `${total} ${this.plural(p.unidad || 'Unidad', total)}`;
  },

  hoyISO() {
    const d = new Date();
    d.setMinutes(d.getMinutes() - d.getTimezoneOffset());
    return d.toISOString().slice(0, 10);
  },

  // Días que faltan para vencer (negativo = ya venció, null = sin fecha).
  diasParaVencer(p) {
    if (!p.vence) return null;
    const [a, m, d] = p.vence.split('-').map(Number);
    const fin = new Date(a, m - 1, d).getTime();
    const hoy = new Date();
    hoy.setHours(0, 0, 0, 0);
    return Math.round((fin - hoy.getTime()) / 86400000);
  },

  estadoVencimiento(p) {
    const dias = this.diasParaVencer(p);
    if (dias === null) return 'sinFecha';
    if (dias < 0) return 'vencido';
    if (dias <= DIAS_ALERTA_VENCIMIENTO) return 'porVencer';
    return 'ok';
  },

  textoVencimiento(p) {
    const dias = this.diasParaVencer(p);
    if (dias === null) return '';
    const fecha = new Date(p.vence + 'T00:00:00').toLocaleDateString('es-GT', { day: 'numeric', month: 'short', year: 'numeric' });
    if (dias < 0) return `Venció el ${fecha}`;
    if (dias === 0) return 'Vence hoy';
    if (dias <= DIAS_ALERTA_VENCIMIENTO) return `Vence en ${dias} día${dias === 1 ? '' : 's'} (${fecha})`;
    return `Vence: ${fecha}`;
  },

  estadoStock(p) {
    const s = p.stockUnidades || 0;
    if (s <= 0) return 'agotado';
    if (p.stockMinimo > 0 && s <= p.stockMinimo) return 'bajo';
    return 'ok';
  },

  // Unidades que descuenta una venta de `cantidad` de esa presentación.
  unidadesDe(presentacion, cantidad) {
    return presentacion.factor * cantidad;
  },

  // Costo de una presentación (para calcular la ganancia).
  costoDe(p, presentacion) {
    return this.redondear2((p.costoUnidad || 0) * presentacion.factor);
  },
};

window.FarmaciaUtil = FarmaciaUtil;
window.UNIDADES_BASE = UNIDADES_BASE;
