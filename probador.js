// Una muestra que se puede tocar, con productos del rubro elegido. No es el ERP: son siete cuentas simples
// que reproducen lo que el ERP hace, para que se entienda en segundos qué se va a ver en la demo.
const crear = (t, props = {}, ...h) => { const e = Object.assign(document.createElement(t), props); e.append(...h.filter(x => x != null)); return e; };
const $$ = n => '$ ' + Math.round(n).toLocaleString('es-AR'), num = n => Math.round(n).toLocaleString('es-AR');
const RUBRO = {
  corralon: { de: 'Corralón', cliente: 'Obra Los Tilos', prod: [['Cemento 50 kg', 9800, 281, 320], ['Hierro del 8, barra', 11500, 140, 90], ['Ladrillo hueco 12', 640, 5200, 3000], ['Cal 25 kg', 6200, 75, 80]] },
  mayorista: { de: 'Mayorista', cliente: 'Revendedor Sur', prod: [['Yerba 1 kg, caja x 10', 38000, 210, 150], ['Aceite 1,5 l, caja x 12', 31200, 84, 120], ['Azúcar 1 kg, pack x 10', 11900, 460, 200], ['Fideos, pack x 20', 17800, 190, 160]] },
  ferreteria: { de: 'Ferretería', cliente: 'Beto, plomero', prod: [['Broca widia 8 mm', 4200, 6, 10], ['Tarugos del 8, x 100', 5200, 48, 20], ['Sellador siliconado', 7900, 31, 24], ['Llave francesa 10"', 18600, 9, 6]] },
  logistica: { de: 'Logística', cliente: 'Comercio Alba', prod: [['Flete zona norte', 96000, 12, 8], ['Flete zona sur', 88000, 7, 8], ['Pallet en depósito', 14500, 64, 40], ['Entrega urgente', 42000, 5, 4]] },
  alimentos: { de: 'Distribuidora', cliente: 'Almacén Rosita', prod: [['Leche larga vida x 12', 19800, 140, 90], ['Yogur, pack x 12', 16400, 64, 80], ['Gaseosa 2,25 l x 6', 14900, 320, 150], ['Queso cremoso, horma', 31200, 38, 30]] },
  electricidad: { de: 'Electricidad', cliente: 'Daniel, electricista', prod: [['Cable 2,5 mm, rollo', 115000, 16, 20], ['Térmica 2 x 20 A', 18900, 74, 40], ['Lámpara LED 9 W x 10', 22400, 120, 60], ['Caja de luz x 25', 9800, 45, 30]] },
  repuestos: { de: 'Repuestos', cliente: 'Taller Ruta 8', prod: [['Pastillas de freno', 38500, 22, 30], ['Filtro de aceite', 12800, 96, 50], ['Bomba de agua', 64000, 8, 6], ['Lubricante 4 l', 41200, 57, 40]] },
  pintureria: { de: 'Pinturería', cliente: 'Obra Rivera', prod: [['Látex interior 20 l', 84000, 11, 18], ['Esmalte sintético 4 l', 46500, 42, 25], ['Rodillo de lana', 9700, 88, 40], ['Enduido 20 l', 52300, 19, 15]] },
  agro: { de: 'Agronomía', cliente: 'Raúl, productor', prod: [['Maíz, bolsa 40 kg', 18400, 260, 300], ['Balanceado, bolsa 25 kg', 15900, 180, 120], ['Bidón 20 l', 98000, 14, 10], ['Alambre, rollo 1.000 m', 142000, 27, 20]] },
  maderera: { de: 'Maderera', cliente: 'Obra Rivera', prod: [['Tirante 3 x 3', 12600, 54, 60], ['Placa multilaminado', 48900, 73, 40], ['Tabla para deck', 9400, 310, 200], ['Melamina blanca', 61500, 36, 30]] },
  metalurgica: { de: 'Metalúrgica', cliente: 'Obra Belgrano', prod: [['Chapa 1/8', 41200, 14, 40], ['Caño estructural 40 x 40', 27800, 96, 60], ['Portón corredizo', 1900000, 3, 2], ['Electrodos x 5 kg', 23600, 41, 25]] },
  elaboradora: { de: 'Fábrica', cliente: 'Súper Avenida', prod: [['Pan de molde x 12', 21600, 75, 100], ['Prepizza x 10', 14800, 220, 120], ['Budín x 12', 26400, 90, 60], ['Harina, bolsa 25 kg', 17200, 64, 50]] },
};
RUBRO.otra = { ...RUBRO.mayorista, de: 'Tu negocio' };
const TITULO = { pedidos: 'Pedidos', precios: 'Precios', stock: 'Stock', entregas: 'Entregas', cobranza: 'Cobranzas', numeros: 'Números', flota: 'Flota' };

export function crearProbador(el, { alTocar = () => {} } = {}) {
  let rubro = 'corralon', vista = 'precios', marcadas = [], est = {}, propia = false;
  const tabs = crear('div', { className: 'solapas' }), cuerpo = crear('div', { className: 'tablero' }), de = crear('span');
  tabs.setAttribute('role', 'group'); tabs.setAttribute('aria-label', 'Partes del sistema para probar');
  el.replaceChildren(crear('header', {}, crear('span', { className: 'logo' }, crear('i'), crear('i'), crear('i')), de, crear('small', { textContent: 'Muestra con datos de ejemplo' })), tabs, cuerpo);
  const toco = () => { propia = true; alTocar(vista); };
  const boton = (t, f, c = 'accion') => crear('button', { type: 'button', className: c, textContent: t, onclick: () => { toco(); f(); } });
  const fila = (a, ...b) => crear('div', { className: 'linea' }, crear('span', { textContent: a }), ...b.map(x => typeof x === 'string' ? crear('b', { textContent: x }) : x));
  const barra = (k, alerta) => { const i = crear('i'); i.style.transform = `scaleX(${Math.min(1, Math.max(0, k))})`; return crear('div', { className: 'nivel' + (alerta ? ' alerta' : '') }, i); };
  const aviso = (t, malo) => { const p = crear('p', { className: 'dato' + (malo ? ' malo' : ''), textContent: t }); p.setAttribute('role', 'status'); return p; };
  const VISTAS = {
    pedidos(r) {
      const [p, precio, stock] = r.prod[1], n = est.n ??= 4, menos = boton('−', () => { est.n = Math.max(1, n - 1); pintar(); }, 'paso-n'), mas = boton('+', () => { est.n = Math.min(stock, n + 1); pintar(); }, 'paso-n'); menos.ariaLabel = 'Quitar uno'; mas.ariaLabel = 'Agregar uno';
      return [crear('h3', { textContent: 'Venta para ' + r.cliente }), fila(p, crear('span', { className: 'cuantos' }, menos, crear('b', { textContent: n }), mas)), fila('Precio de su lista', $$(precio)), fila('Total', $$(precio * n)), est.ok ? aviso(`Listo. Depósito ya ve el pedido y el stock pasó de ${num(stock)} a ${num(stock - n)}.`) : boton('Confirmar venta', () => { est.ok = true; pintar(); })];
    },
    precios(r) {
      const p = est.p ??= 8, val = crear('b', { textContent: '+ ' + p + ' %' }), celdas = r.prod.map(([, x]) => crear('b', { textContent: $$(x * (1 + p / 100)) }));
      const mover = crear('input', { type: 'range', min: 0, max: 30, value: p, oninput: e => { est.p = +e.target.value; val.textContent = '+ ' + est.p + ' %'; r.prod.forEach(([, x], i) => { celdas[i].textContent = $$(x * (1 + est.p / 100)); }); }, onchange: toco }); mover.setAttribute('aria-label', 'Aumento en porcentaje');
      return [crear('h3', { textContent: 'Subió el proveedor. ¿Cuánto?' }), crear('label', { className: 'mover' }, mover, val), ...r.prod.map(([n, x], i) => crear('div', { className: 'linea' }, crear('span', { textContent: n }), crear('s', { textContent: $$(x) }), celdas[i]))];
    },
    stock(r) { return [crear('h3', { textContent: 'Qué hay y qué falta pedir' }), ...r.prod.map(([n, , s, m]) => crear('div', { className: 'linea alta' }, crear('span', { textContent: n }), crear('b', { textContent: s < m ? `Pedir ${num(m - s)}` : 'Alcanza' }), barra(s / (m * 2), s < m), crear('small', { textContent: `Hay ${num(s)}. Mínimo ${num(m)}.` })))]; },
    entregas(r) {
      const t = 120, e = est.e ??= 50, f = t - e;
      return [crear('h3', { textContent: `Lo que ${r.cliente} compró y falta entregar` }), fila('Vendido', num(t)), fila('Entregado', num(e)), fila('Falta entregar', num(f)), barra(e / t), f ? boton(`Entregar ${Math.min(30, f)} con remito`, () => { est.e = Math.min(t, e + 30); pintar(); }) : aviso('Entrega completa. Todos los remitos quedaron en la venta.')];
    },
    cobranza(r) {
      const lim = 3000000, s = est.s ??= 2140000, v = 420000;
      return [crear('h3', { textContent: 'Cuenta corriente de ' + r.cliente }), fila('Límite de crédito', $$(lim)), fila('Debe', $$(s)), fila('Disponible', $$(Math.max(0, lim - s))), barra(s / lim, s + v > lim), est.no ? aviso(`Esta venta supera el límite por ${$$(s + v - lim)}. El sistema avisa antes de confirmar.`, true) : boton(`Venderle ${$$(v)} más`, () => { if (s + v > lim) est.no = true; else est.s = s + v; pintar(); }), est.no ? boton('Registrar un pago de $ 1.000.000', () => { est.s = s - 1000000; est.no = false; pintar(); }) : null];
    },
    numeros() {
      const d = [18.4, 21.2, 19.7, 25.1, 28.6, 32.9], m = ['Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic'], i = est.i ??= 5, g = crear('div', { className: 'barras-mes' }, ...d.map((x, k) => { const b = crear('button', { type: 'button', onclick: () => { toco(); est.i = k; pintar(); } }, crear('i'), crear('span', { textContent: m[k] })); b.firstChild.style.height = `calc((100% - 30px) * ${x / 33})`; b.setAttribute('aria-pressed', k === i); b.setAttribute('aria-label', `${m[k]}: ${x.toLocaleString('es-AR')} millones`); return b; }));
      return [crear('h3', { textContent: 'Ventas de los últimos meses' }), g, fila(`Vendido en ${m[i].toLowerCase()}`, `$ ${d[i].toLocaleString('es-AR')} millones`), i ? fila('Contra el mes anterior', `${d[i] >= d[i - 1] ? '+' : '−'} ${Math.abs((d[i] / d[i - 1] - 1) * 100).toFixed(1).replace('.', ',')} %`) : null];
    },
    flota() { return [crear('h3', { textContent: 'Qué vence y cuándo' }), ...[['Camión 3', 'VTV', 21, 0], ['Camión 1', 'Service', 34, 0], ['Utilitario 2', 'Seguro', 68, 0], ['Luis, chofer', 'Licencia', 9, 1]].sort((a, b) => a[2] - b[2]).map(([a, b, n, x]) => crear('div', { className: 'linea alta' }, crear('span', { textContent: `${a}: ${b}` }), crear('b', { textContent: `en ${n} días` }), barra(1 - n / 90, n < 15)))]; },
  };
  function pintar() {
    const r = RUBRO[rubro]; de.textContent = r.de; const foco = cuerpo.contains(document.activeElement);
    tabs.replaceChildren(...Object.keys(TITULO).map(k => { const b = crear('button', { type: 'button', textContent: TITULO[k], onclick: () => { ver(k); toco(); } }); b.setAttribute('aria-pressed', k === vista); b.classList.toggle('marcada', marcadas.includes(k)); return b; }));
    cuerpo.replaceChildren(...VISTAS[vista](r).filter(Boolean)); if (foco) { cuerpo.querySelector('button,input')?.focus({ preventScroll: true }); }
  }
  function ver(k) { const i = [...tabs.children].findIndex(b => b === document.activeElement); vista = k; est = {}; pintar(); if (i >= 0) tabs.children[Object.keys(TITULO).indexOf(k)].focus({ preventScroll: true }); const b = tabs.children[Object.keys(TITULO).indexOf(k)]; tabs.scrollTo({ left: b.offsetLeft - 40 }); }
  pintar();
  return {
    // Sigue al formulario: cambia el rubro y abre lo último que marcó
    actualizar(f, sugerida) {
      const nueva = f.trabas.find(t => !marcadas.includes(t)), otro = f.rubro && f.rubro !== rubro; if (f.rubro) rubro = f.rubro; marcadas = [...f.trabas];
      if (nueva) ver(f.trabas.at(-1)); else if (otro) { est = {}; if (!propia && !marcadas.length) vista = sugerida; pintar(); } else pintar();
    },
  };
}
