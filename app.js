import cfg from './config.js?v=e17a649ee3';
import RUBROS from './rubros.js?v=e17a649ee3';
import { indexar, buscar, plano } from './buscador.js?v=e17a649ee3';
import { crearProbador } from './probador.js?v=e17a649ee3';
import { escenas, escenaGracias } from './escenas/escenas.js?v=e17a649ee3';

const $ = (s, p = document) => p.querySelector(s), $$ = (s, p = document) => [...p.querySelectorAll(s)];
const quieto = matchMedia('(prefers-reduced-motion:reduce)').matches;
const crear = (t, props = {}, ...h) => { const e = Object.assign(document.createElement(t), props); e.append(...h.filter(x => x != null)); return e; };

/* ── Datos de la ficha ─────────────────────────────────────────── */
const OP = {
  rubro: Object.entries(RUBROS).map(([k, r]) => [k, r.chip]),
  trabas: [['pedidos', 'Pedidos'], ['precios', 'Precios'], ['stock', 'Stock'], ['entregas', 'Entregas'], ['cobranza', 'Cobranzas'], ['numeros', 'Números a tiempo'], ['flota', 'Flota']],
  equipo: [['1-10', 'Hasta 10'], ['11-50', '11 a 50'], ['51-200', '51 a 200'], ['200+', 'Más de 200']],
  sistema: [['planillas', 'Planillas y WhatsApp'], ['facturador', 'Un sistema de facturación'], ['erp', 'Otro ERP'], ['medida', 'Un sistema a medida']],
};
const nombre = (g, v) => g === 'rubro' ? RUBROS[v]?.nombre ?? '' : OP[g].find(o => o[0] === v)?.[1] ?? '';
const AREAS = { corralon: ['Ventas', 'Producción e inventarios', 'Finanzas'], mayorista: ['Ventas', 'Logística', 'Finanzas'], ferreteria: ['Ventas', 'Producción e inventarios', 'Compras'], logistica: ['Flota', 'Logística'], alimentos: ['Ventas', 'Producción e inventarios', 'Logística'], electricidad: ['Ventas', 'Producción e inventarios', 'Finanzas'], repuestos: ['Ventas', 'Producción e inventarios', 'Compras'], pintureria: ['Ventas', 'Producción e inventarios', 'Compras'], agro: ['Ventas', 'Logística', 'Finanzas'], maderera: ['Ventas', 'Producción e inventarios', 'Logística'], metalurgica: ['Producción e inventarios', 'Compras', 'Reportes'], elaboradora: ['Producción e inventarios', 'Compras', 'Ventas'], otra: [] };
const PRIMERO = { corralon: 'entregas', mayorista: 'pedidos', ferreteria: 'precios', logistica: 'flota', alimentos: 'stock', electricidad: 'stock', repuestos: 'precios', pintureria: 'precios', agro: 'entregas', maderera: 'pedidos', metalurgica: 'stock', elaboradora: 'stock', otra: 'pedidos' };
const VISIBLES = 6; // rubros a la vista antes de «Ver más rubros»

// Cada visita arranca sin nada elegido. Se borra lo que guardaban las versiones anteriores.
try { localStorage.removeItem('dd-ficha'); } catch {}
const vale = (g, v) => OP[g].some(o => o[0] === v) ? v : null;
const f = { rubro: null, trabas: [], equipo: null, sistema: null, retiro: false, consulta: '' };
const propio = document.documentElement.dataset.rubro; if (propio) f.rubro = vale('rubro', propio) || f.rubro;
let lead = null, editando = null, trabasListas = false, atajo = false, mundo = null;

/* ── Conexión ──────────────────────────────────────────────────── */
const sesion = (() => { try { return sessionStorage.dd ||= crypto.randomUUID(); } catch { return crypto.randomUUID(); } })();
const inicio = Date.now(); let hayServidor = false;
const conexion = fetch('api/estado').then(r => r.ok ? r.json() : null).then(j => { hayServidor = j?.ok === true; }).catch(() => {});
// Sin servidor, cada pedido sale por correo. llega() dice si lo que se envía le llega a alguien
const llega = () => hayServidor || !!cfg.claveCorreo;
async function correo(asunto, datos) {
  const r = await fetch('https://api.web3forms.com/submit', { method: 'POST', headers: { 'content-type': 'application/json', accept: 'application/json' }, body: JSON.stringify({ access_key: cfg.claveCorreo, subject: asunto, from_name: 'Sitio Deploy Data', ...datos }) }), j = await r.json().catch(() => ({}));
  if (!r.ok || !j.success) throw Error('No se pudo enviar. Probá de nuevo en un minuto.');
}
// Lista de email marketing, aparte del pedido de demo: solo recibe el email y el nombre de quien marcó la casilla
const suscribir = (email, nom) => { if (!cfg.novedades) return; const d = new FormData(); d.set('EMAIL', email); d.set('FIRSTNAME', nom); d.set('email_address_check', ''); d.set('locale', 'es'); d.set('html_type', 'simple'); fetch(cfg.novedades, { method: 'POST', mode: 'no-cors', keepalive: true, body: d }).catch(() => {}); };
const visto = new Set();
async function evento(tipo, dato = '') { const k = tipo + dato; if (visto.has(k)) return; visto.add(k); await conexion; if (hayServidor) fetch('api/eventos', { method: 'POST', keepalive: true, headers: { 'content-type': 'application/json' }, body: JSON.stringify({ sesion, tipo, dato }) }).catch(() => {}); }
const origen = (() => { const q = new URLSearchParams(location.search), o = {}; for (const k of ['utm_source', 'utm_medium', 'utm_campaign', 'utm_term', 'utm_content']) if (q.get(k)) o[k] = q.get(k).slice(0, 120); try { if (document.referrer && new URL(document.referrer).host !== location.host) o.referente = new URL(document.referrer).host; } catch {} return o; })();

/* ── Cambios de la ficha: una sola función, todo se entera ─────── */
function cambiar(g, v, { pintar = true } = {}) {
  if (lead) return;
  if (g === 'trabas') f.trabas = f.trabas.includes(v) ? f.trabas.filter(x => x !== v) : [...f.trabas, v]; else f[g] = v;
  evento('respuesta', g);
  if (g === 'rubro' && v) mundo?.saltar();
  if (g === 'trabas') mundo?.marcar(OP.trabas.findIndex(o => o[0] === v), f.trabas.includes(v));
  reflejar(); if (pintar) paso();
}
const SIN_RUBRO = [$('#bajada').innerHTML, $('#pista').innerHTML]; // los textos de la portada antes de elegir
function reflejar() {
  $$('[data-grupo=rubro] .chip').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === f.rubro));
  if (f.rubro) { $('#bajada').textContent = RUBROS[f.rubro].bajada; $('#pista').innerHTML = 'Anotado. Bajá y marcá lo que también te pasa a vos.'; } else [$('#bajada').innerHTML, $('#pista').innerHTML] = SIN_RUBRO;
  $$('.parada').forEach(p => { const si = f.trabas.includes(p.dataset.traba), b = $('.traba', p); b.setAttribute('aria-pressed', si); b.textContent = si ? 'Marcado' : 'Nos pasa'; });
  $$('.area').forEach(a => a.classList.toggle('clave', (AREAS[f.rubro] || []).includes($('h3', a).textContent)));
  verCaso(f.rubro); $$('.pasa').forEach(b => { const si = f.trabas.includes(b.dataset.pasa); b.setAttribute('aria-pressed', si); b.textContent = si ? 'Marcado' : 'Nos pasa'; });
  { const l = f.trabas; $('#nota-demo').replaceChildren(crear('b', { textContent: 'En tu demo' }), ...(l.length ? [] : [crear('p', { textContent: 'Lo que marques con «Nos pasa» se anota acá.' })]), ...l.slice(0, l.length > 4 ? 3 : 4).map(t => crear('span', { textContent: nombre('trabas', t) })), ...(l.length > 4 ? [crear('span', { textContent: `y ${l.length - 3} más` })] : [])); $('#nota-demo').classList.toggle('llena', l.length > 3); }
  $('#quiero-retiro').setAttribute('aria-pressed', f.retiro); $('#quiero-retiro').textContent = f.retiro ? 'Anotado en tu pedido' : 'Me interesa para mi negocio';
  etiqueta(); barra();
}
function verCaso(v) { const elegido = v; // sin elección se ve un ejemplo, pero ningún botón queda marcado
  if (!v || !$('#caso-' + v)) v = $$('.casos').find(c => !c.hidden)?.dataset.casos;
  $$('.casos').forEach(c => { const estaba = !c.hidden; c.hidden = c.dataset.casos !== v; if (!estaba && !c.hidden) $('.dia', c).scrollLeft = 0; }); $$('[data-tab]').forEach(b => b.setAttribute('aria-pressed', b.dataset.tab === elegido)); $('#lugar').textContent = $('#caso-' + v).dataset.lugar;
}

/* ── Portada y recorrido ───────────────────────────────────────── */
// Muestra los primeros rubros y guarda el resto detrás de un botón. El elegido siempre se ve.
function plegar(caja) {
  const cs = $$('.chip', caja), mas = crear('button', { type: 'button', className: 'enlace mas', textContent: 'Ver más rubros', onclick: () => { caja.classList.add('todos'); mas.remove(); cs[VISIBLES].focus({ preventScroll: true }); } });
  cs.forEach((c, i) => c.classList.toggle('extra', i >= VISIBLES)); caja.append(mas); return caja;
}
$('[data-grupo=rubro]').append(...OP.rubro.map(([v, t]) => { const b = crear('button', { type: 'button', className: 'chip', textContent: t, onclick: () => cambiar('rubro', f.rubro === v ? null : v) }); // tocar el elegido lo suelta
  b.dataset.v = v; return b; })); plegar($('[data-grupo=rubro]')); if ($('#tabs-rubro')) plegar($('#tabs-rubro'));
$$('.parada').forEach(p => $('.traba', p).onclick = () => { trabasListas = true; cambiar('trabas', p.dataset.traba); });

$$('[data-tab]').forEach(b => { b.onclick = () => lead ? verCaso(b.dataset.tab) : cambiar('rubro', b.dataset.tab); });
{ // Un día: tocar un objeto lo pasa del papel al sistema. La llave cambia el día entero.
  const llave = $('#llave'), poner = (g, si) => g.setAttribute('aria-pressed', si), ver = () => { const v = $$('.casos:not([hidden]) .giro'); llave.setAttribute('aria-checked', v.every(g => g.getAttribute('aria-pressed') === 'true')); };
  let tocado = false;
  $$('.giro').forEach(g => { g.onclick = () => { if (junto.matches) return; tocado = true; poner(g, g.getAttribute('aria-pressed') !== 'true'); ver(); evento('escena', 'dia'); }; });
  llave.onclick = () => { tocado = true; const si = llave.getAttribute('aria-checked') !== 'true'; llave.setAttribute('aria-checked', si); $$('.casos').forEach(c => $$('.giro', c).forEach((g, i) => setTimeout(() => poner(g, si), quieto ? 0 : i * 110))); evento('escena', 'dia'); };
  $$('.pasa').forEach(b => { b.onclick = () => { trabasListas = true; cambiar('trabas', b.dataset.pasa); }; });
  // Celular: los dos lados se ven juntos, así que las tarjetas no se dan vuelta. Las horas dicen dónde estás y llevan a cada momento
  const junto = matchMedia('(max-width:620px)');
  $$('.casos').forEach(c => {
    const dia = $('.dia', c), es = $$('.escena', dia), borde = () => es[0].offsetLeft, marcar = i => hs.forEach((h, j) => h.setAttribute('aria-current', i === j));
    const hs = es.map((e, i) => crear('button', { type: 'button', textContent: $('time', e).textContent, onclick: () => { dia.scrollTo({ left: e.offsetLeft - borde(), behavior: quieto ? 'auto' : 'smooth' }); } })), horas = crear('div', { className: 'horas' });
    horas.setAttribute('role', 'group'); horas.setAttribute('aria-label', 'Momentos del día'); horas.append(...hs); dia.before(horas); marcar(0);
    dia.addEventListener('scroll', () => { if (!junto.matches) return; const x = dia.scrollLeft + borde(); marcar(es.reduce((m, e, i) => Math.abs(e.offsetLeft - x) < Math.abs(es[m].offsetLeft - x) ? i : m, 0)); if (dia.scrollLeft > 40) evento('escena', 'dia'); }, { passive: true });
  });
  const alternar = () => $$('.giro').forEach(g => { g.dataset.dice ||= g.getAttribute('aria-label'); if (junto.matches) { g.tabIndex = -1; g.setAttribute('role', 'group'); g.removeAttribute('aria-label'); g.removeAttribute('aria-pressed'); } else { g.removeAttribute('tabindex'); g.removeAttribute('role'); g.setAttribute('aria-label', g.dataset.dice); poner(g, false); } });
  const alCambiar = () => { alternar(); if (!junto.matches) llave.setAttribute('aria-checked', false); }; if (junto.matches) alternar(); junto.addEventListener('change', alCambiar);
  // La primera se asoma sola una vez y vuelve, para que se entienda que se puede tocar
  if (!quieto && !junto.matches) new IntersectionObserver(([e], o) => { if (e.isIntersecting) { o.disconnect(); const g = $('.casos:not([hidden]) .giro'); setTimeout(() => { if (!tocado && !junto.matches) poner(g, true); }, 1300); setTimeout(() => { if (!tocado && !junto.matches) poner(g, false); }, 3900); } }, { threshold: .5 }).observe($('.casos:not([hidden]) .giro'));
}
{ // Qué ve cada puesto: ejemplo de permisos
  const R = { Mostrador: 'Facturación, clientes y consulta de stock', Depósito: 'Entregas pendientes, recuentos y transferencias', Chofer: 'Mis viajes, mis repartos y cobranzas en ruta', Dueño: 'Todo, con costos y rentabilidad' };
  const elegir = k => { $$('#roles .chip').forEach(b => b.setAttribute('aria-pressed', b.textContent === k)); $('#ve').textContent = R[k]; };
  $('#roles').append(...Object.keys(R).map(k => crear('button', { type: 'button', className: 'chip', textContent: k, onclick: () => elegir(k) }))); elegir('Mostrador');
  new IntersectionObserver(([e], o) => { if (e.isIntersecting) { $('.pasos').classList.add('va'); o.disconnect(); } }, { threshold: .4 }).observe($('.pasos'));
}
$('#quiero-retiro').onclick = () => cambiar('retiro', !f.retiro);
/* La caja va de puesto en puesto, a medida que se los ve. Es una sola de punta a punta: anda por la cinta de frente y, en el último tramo, despega, gira y se apoya en el escritorio */
{
  const ruta = $('#ruta'), ps = $$('li', ruta), mesa = $('.mostrador svg', ruta), alto = matchMedia('(max-width:860px)');
  $('.bulto', ruta).remove(); // sin JavaScript queda esa, ya apoyada
  ruta.insertAdjacentHTML('beforeend', '<svg class="viaja" aria-hidden="true"><path fill="none"/><path fill="#000b45"/><path fill="#a85f1c"/><path/><path fill="#f0a55c"/><path fill="#a85f1c"/><path fill="#a85f1c"/></svg>');
  const [guia, sombra, lado, frente, tapa, cintaA, cintaB] = $$('.viaja path', ruta);
  // Vértices desde el centro de la caja: arriba (izquierda, adelante, derecha, atrás) y abajo (izquierda, adelante, derecha)
  const ISO = [[-28.1, -14], [1.4, 3.1], [28.1, -12.3], [-1.4, -29.4], [-28.1, 12.4], [1.4, 29.5], [28.1, 14.1]], CENTRO = [150.6, 72.2];
  const lim = x => Math.min(1, Math.max(0, x)), suave = q => q * q * (3 - 2 * q), mezcla = (a, b, q) => a + (b - a) * q, entre = (a, b, q) => [mezcla(a[0], b[0], q), mezcla(a[1], b[1], q)];
  const trazo = (...v) => 'M' + v.map(([x, y]) => x.toFixed(2) + ',' + y.toFixed(2)).join('L') + 'z';
  let en = 0, q = 1, visto = 0, reloj = 0, marco = 0, largo = 0, despegue = 0, escala = 1, fin = [0, 0];
  const lugar = i => { const p = ps[i], t = $('.texto', p); return alto.matches ? [18, t.offsetTop + 14] : [p.offsetLeft + 44, t.offsetTop - 37]; };
  const medir = () => {
    ruta.style.setProperty('--pie', ruta.offsetHeight - $('.texto', ps[0]).offsetTop + 'px');
    const r = ruta.getBoundingClientRect(), m = mesa.getBoundingClientRect(), a = lugar(Math.max(0, en - 1)), b = lugar(en); escala = m.height / 162;
    fin = [m.left - r.left + (CENTRO[0] - 46) * escala, m.top - r.top + (CENTRO[1] - 12) * escala];
    let d = `M${a}L${b}`; despegue = 1;
    if (en === 2) {
      const sale = alto.matches ? [a[0], fin[1] - 84] : [Math.max(ps[2].offsetLeft - 84, $('.cuenta', ruta).getBoundingClientRect().right - r.left + 4), a[1]], recto = `M${a}L${sale}`; guia.setAttribute('d', recto); despegue = guia.getTotalLength();
      d = recto + (alto.matches ? `C${sale[0]},${sale[1] + 56} ${fin[0] - 22},${fin[1] - 84} ${fin}` : `C${sale[0] + 84},${sale[1]} ${fin[0] - 66},${fin[1] - 128} ${fin}`);
    }
    guia.setAttribute('d', d); largo = guia.getTotalLength(); if (en === 2) despegue /= largo;
  };
  const dibujar = () => {
    const s = en ? suave(q) : 1, c = largo ? guia.getPointAtLength(largo * s) : { x: lugar(0)[0], y: lugar(0)[1] }, k = en === 2 ? suave(lim((s - despegue) / (1 - despegue) / .8)) : 0;
    const w = alto.matches ? 18 : 20, h = alto.matches ? 16.5 : 18, plano = [[-w, -h], [w, -h], [w, -h], [-w, -h], [-w, h], [w, h], [w, h]];
    const [I, A, D, T, i, a, d] = plano.map((v, n) => { const [x, y] = entre(v, ISO[n].map(z => z * escala), k); return [c.x + x, c.y + y]; });
    lado.setAttribute('d', trazo(A, D, d, a)); frente.setAttribute('d', trazo(I, A, a, i)); tapa.setAttribute('d', trazo(I, A, D, T));
    frente.setAttribute('fill', `rgb(${mezcla(240, 217, k) | 0},${mezcla(165, 138, k) | 0},${mezcla(92, 63, k) | 0})`);
    cintaA.setAttribute('d', trazo(entre(I, A, .4), entre(I, A, .6), entre(T, D, .6), entre(T, D, .4)));
    cintaB.setAttribute('d', trazo(entre(I, A, .4), entre(I, A, .6), entre(entre(I, A, .6), entre(i, a, .6), .45), entre(entre(I, A, .4), entre(i, a, .4), .45)));
    // La sombra espera sobre el escritorio y se afirma cuando la caja baja
    const z = suave(lim((k - .45) / .55)), g = escala * (.7 + .38 * z), base = [[-28.1, 12.4], [1.4, 29.5], [28.1, 14.1], [-1.4, -3]].map(([x, y]) => [fin[0] + x * g, fin[1] + 13.2 * escala + (y - 13.2) * g]);
    sombra.setAttribute('d', trazo(...base)); sombra.setAttribute('opacity', (.3 * z).toFixed(3));
  };
  const marcar = () => ps.forEach((x, i) => x.classList.toggle('va', i <= en));
  const seguir = () => {
    if (marco || en >= visto) return;
    en++; q = 0; marcar(); medir(); let antes = 0; const dura = en === 2 ? 2300 : 1000;
    const paso = ahora => { q = quieto ? 1 : Math.min(1, q + (antes ? Math.min(50, ahora - antes) : 0) / dura); antes = ahora; dibujar(); marco = q < 1 ? requestAnimationFrame(paso) : 0; if (!marco) reloj = setTimeout(() => { reloj = 0; seguir(); }, quieto ? 0 : 250); };
    marco = requestAnimationFrame(paso);
  };
  const volver = () => { cancelAnimationFrame(marco); clearTimeout(reloj); marco = reloj = en = visto = 0; q = 1; marcar(); medir(); dibujar(); };
  volver(); new ResizeObserver(() => { medir(); dibujar(); }).observe(ruta);
  const o = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { visto = Math.max(visto, ps.indexOf(e.target)); if (!marco) reloj ||= setTimeout(() => { reloj = 0; seguir(); }, quieto ? 0 : 500); } }), { threshold: .7 }); ps.forEach(p => o.observe(p));
  // Quien sube hasta la sección anterior la vuelve a ver desde el principio; quien siguió de largo y vuelve desde abajo la encuentra como la dejó
  new IntersectionObserver(es => { const e = es.at(-1); if (!e.isIntersecting && e.boundingClientRect.top > 0) volver(); }).observe(ruta);
}

const paradas = $$('[data-parada]');
let centros = [], topes = [];
const medir = () => { $('.mundo').style.setProperty('--portada', paradas[0].offsetHeight + 'px'); const c = paradas.map(p => p.getBoundingClientRect()); topes = c.map(b => b.top + scrollY); centros = c.map((b, i) => topes[i] + b.height / 2); };
function alMover() {
  if (innerWidth <= 1000) return moverMovil();
  const y = scrollY + innerHeight / 2; let i = 0; while (i < centros.length - 1 && y > centros[i + 1]) i++;
  const sig = centros[i + 1], k = sig ? Math.min(1, Math.max(0, (y - centros[i]) / (sig - centros[i]))) : 0;
  mundo?.ir(i - 1 + k);
}
// En celular cada escena avanza mientras su hueco sube desde el pie de la pantalla hasta el menú, y la cámara lo acompaña
function moverMovil() {
  const H = innerHeight, lim = x => Math.min(1, Math.max(0, x)), tops = topes.slice(1).map(t => t - scrollY);
  const suma = tops.reduce((a, t) => a + lim(1 - t / H), 0), n = Math.min(tops.length - 1, Math.floor(suma)), f = suma - n;
  const lienzo = $('.lienzo').getBoundingClientRect(), centro = i => Math.max(0, tops[i]) + (H * .46 + 72 * lim(1 - tops[i] / H)) / 2 - lienzo.top;
  const q = n ? lim(f / .65) : 1, s = q * q * (3 - 2 * q), y = (n ? centro(n - 1) * (1 - s) : 0) + centro(n) * s;
  // El recorrido avanza parejo con el dedo, de punta a punta: sin tramos en los que se desliza y nada se mueve
  let i = 0; while (i < topes.length - 2 && scrollY >= topes[i + 1]) i++;
  mundo?.ir(i - 1 + lim((scrollY - topes[i]) / (topes[i + 1] - topes[i])), y / lienzo.height);
}
addEventListener('scroll', alMover, { passive: true }); new ResizeObserver(() => { medir(); alMover(); }).observe(document.body); medir(); alMover();
new IntersectionObserver((es, o) => es.forEach(e => { if (e.isIntersecting) { evento('parada', e.target.dataset.traba || 'portada'); o.unobserve(e.target); } }), { threshold: .4 }).observe(paradas[0]);
{ const o = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { evento('seccion', e.target.dataset.traba || e.target.id); o.unobserve(e.target); } }), { threshold: .3 }); [...paradas.slice(1), $('#rubros'), $('#pantallas'), $('#modulos'), $('#retiro'), $('#demo')].forEach(x => o.observe(x)); }

let intentos = 0;
const armarMundo = () => import('./mundo.js?v=e17a649ee3' + (intentos ? '&r=' + intentos : '')).then(m => {
  const lienzo = $('#escena3d');
  mundo = m.crearMundo(lienzo, { quieto, alPerder: () => { // se perdió la memoria gráfica: imagen fija y, hasta dos veces, un lienzo nuevo
    mundo = null; $('.lienzo').classList.remove('viva'); const otro = lienzo.cloneNode(); otro.removeAttribute('style'); lienzo.replaceWith(otro); if (intentos++ < 2) armarMundo();
  } }); if (location.port === '4804') window.__mundo = mundo;
  f.trabas.forEach(t => mundo.marcar(OP.trabas.findIndex(o => o[0] === t), true)); alMover();
  requestAnimationFrame(() => $('.lienzo').classList.add('viva'));
}).catch(e => { console.warn('Sin 3D, queda la imagen fija.', e); if (intentos++ < 2) setTimeout(armarMundo, 1500 * intentos); });
armarMundo();

/* ── Barra: cuánto falta ───────────────────────────────────────── */
let enDemo = false; const tapa = new Set();
function barra() {
  const b = $('#barra'), hay = f.rubro || f.trabas.length || f.retiro || f.consulta; if (lead || !hay) { b.hidden = true; return; }
  const n = f.trabas.length, partes = [f.rubro && f.rubro !== 'otra' ? nombre('rubro', f.rubro) : '', n ? (n === 1 ? '1 problema marcado' : n + ' problemas marcados') : ''].filter(Boolean);
  $('#barra-texto').textContent = partes.join(' · ') || 'Tu pedido está empezado'; $('#barra-boton').textContent = 'Pedir la demo'; b.hidden = false; b.classList.toggle('lejos', enDemo);
}
{ const o = new IntersectionObserver(es => { es.forEach(e => tapa[e.isIntersecting ? 'add' : 'delete'](e.target)); enDemo = tapa.size > 0; $('#barra').classList.toggle('lejos', enDemo); }, { threshold: .1 }); o.observe($('#demo')); o.observe($('#escenario')); }

/* ── Índice de funciones ───────────────────────────────────────── */
{
  const filas = $$('.area li').map(li => ({ li, nombre: li.textContent, area: $('h3', li.closest('.area')).textContent })), indice = indexar(filas), cuenta = $('#cuenta'); let espera = 0;
  const sumar = texto => crear('button', { type: 'button', className: 'enlace', textContent: f.consulta === texto ? 'Sumado a tu pedido' : 'Preguntarlo en mi demo', onclick: ev => { cambiar('consulta', texto); ev.target.textContent = 'Sumado a tu pedido'; } });
  $('#buscar').oninput = e => {
    const texto = e.target.value.trim(), { vacia, lista } = buscar(indice, texto), hay = new Set(lista.map(r => r.f.li)); clearTimeout(espera);
    $('#indice').classList.toggle('filtrando', !vacia && hay.size > 0);
    filas.forEach(x => x.li.classList.toggle('va', hay.has(x.li))); $$('.area').forEach(a => a.classList.toggle('nada', hay.size > 0 && !$('.va', a)));
    if (vacia) return cuenta.replaceChildren();
    if (!hay.size) {
      cuenta.replaceChildren(crear('p', {}, 'No lo reconocimos con esas palabras. Puede estar con otro nombre: '), sumar(texto));
      // Solo palabras sueltas, sin números ni arrobas: sirve para enseñarle al buscador
      if (/^[\p{L} ]{4,30}$/u.test(texto)) espera = setTimeout(() => evento('sinresultado', plano(texto)), 1500); return;
    }
    const nombres = [...new Set(lista.map(r => r.f.nombre))], top = nombres.slice(0, 3), n = nombres.length;
    cuenta.replaceChildren(crear('p', {}, lista[0].parte < 1 ? 'Lo más parecido que tenemos: ' : lista[0].nombre ? 'Está: ' : 'En el ERP se llama ', crear('b', { textContent: top.join(', ') }), n > 3 ? ` y ${n - 3} más.` : '.'), sumar(texto)); evento('busqueda');
  };
}

/* ── Miralo trabajar: los cuatro pasos seguidos, como un solo video ── */
{
  const vidrio = $('#vidrio'), play = $('#play'), barraV = $('.barra-video'), tiempo = $('#tiempo'), N = escenas.length, capas = [], titulos = escenas.map((e, n) => crear('li', {}, crear('b', { textContent: e.titulo }), crear('span', { textContent: e.bajada })));
  let i = 0, t = 0, anda = !quieto, visible = false, arrastra = false, ultimo = 0, turno = 0, marco = 0;
  $('#pasos-video').append(...titulos);
  async function preparar(e) {
    if (e.modulo) { const m = await import(new URL('escenas/' + e.modulo.replace('./', ''), document.baseURI)); const el = crear('div'); return { el, dur: m.duracion, api: m.montar(el) }; }
    if (e.html) { const el = crear('iframe', { src: e.html, title: e.titulo }); let dur = 10; addEventListener('message', ev => { if (ev.source === el.contentWindow && ev.data?.tipo === 'dd:lista') dur = +ev.data.duracion || dur; }); return { el, get dur() { return dur; }, api: { ir: x => el.contentWindow?.postMessage({ tipo: 'dd:ir', t: x }, '*') } }; }
    if (e.video) { const el = crear('video', { src: e.video, muted: true, playsInline: true, preload: 'auto', poster: e.poster || '' }); el.setAttribute('aria-label', e.titulo); return { el, get dur() { return el.duration || 10; }, video: el, api: { ir: x => { if (Math.abs(el.currentTime - x) > .3) el.currentTime = x; } } }; }
    throw Error('La escena no tiene animación');
  }
  // Cada escena se monta una sola vez y queda en su capa. Cambiar de paso es mostrar otra capa: no hay parpadeo.
  const capa = n => capas[n] ||= preparar(escenas[n]).catch(err => { console.warn('Escena', escenas[n].id, err); return { el: crear('img', { className: 'poster', src: escenas[n].poster, alt: escenas[n].alt }), dur: 6, api: { ir() {} } }; }).then(p => { p.el.classList.add('capa'); vidrio.append(p.el); return capas[n].p = p; });
  const act = () => capas[i]?.p;
  function pintar() {
    const p = act(), k = (i + (p ? Math.min(1, t / p.dur) : 0)) / N, fin = i === N - 1 && k > .999; barraV.style.setProperty('--k', k);
    if (!arrastra) tiempo.value = k * 100 * N; tiempo.setAttribute('aria-valuetext', `Paso ${i + 1} de ${N}: ${escenas[i].titulo}`);
    play.className = fin ? 'otra' : anda ? '' : 'quieto'; play.setAttribute('aria-label', fin ? 'Ver de nuevo' : anda ? 'Pausar' : 'Reproducir'); $('#atras').disabled = !i && t < .1; $('#adelante').disabled = i === N - 1;
    titulos.forEach((x, n) => { if (n === i) x.setAttribute('aria-current', 'step'); else x.removeAttribute('aria-current'); });
  }
  // Va a un momento de un paso: parte es de 0 a 1
  async function irA(n, parte = 0) {
    const yo = ++turno, p = capas[n]?.p || await capa(n); if (yo !== turno) return;
    if (n !== i) act()?.video?.pause(); i = n; t = parte * p.dur; p.api.ir(t); capas.forEach((c, k) => c?.p?.el.classList.toggle('activa', k === n)); if (n + 1 < N) capa(n + 1); pintar(); correr();
  }
  function correr() { cancelAnimationFrame(marco); const p = act(); if (p && anda && visible && !arrastra) { ultimo = performance.now(); p.video?.play().catch(() => {}); marco = requestAnimationFrame(tic); } else p?.video?.pause(); }
  function tic(ms) {
    const p = act(); t = p.video ? p.video.currentTime : t + Math.max(0, Math.min(.1, (ms - ultimo) / 1000)); ultimo = ms; if (!p.video) p.api.ir(Math.min(t, p.dur));
    if (t >= p.dur - .02) { if (i < N - 1) return void irA(i + 1); t = p.dur; anda = false; return pintar(); }
    pintar(); marco = requestAnimationFrame(tic);
  }
  const deUsuario = () => evento('escena', escenas[i].id);
  play.onclick = () => { const p = act(); if (!p) return; if (i === N - 1 && t >= p.dur - .03) { anda = true; irA(0); } else { anda = !anda; pintar(); correr(); } deUsuario(); };
  $('#atras').onclick = () => irA(t > 1.5 ? i : Math.max(0, i - 1)).then(deUsuario); $('#adelante').onclick = () => irA(Math.min(N - 1, i + 1)).then(deUsuario);
  const alValor = () => { const v = tiempo.value / 100, n = Math.min(N - 1, Math.floor(v)); irA(n, v - n); };
  tiempo.oninput = alValor; tiempo.onpointerdown = () => { arrastra = true; correr(); }; tiempo.onchange = () => { arrastra = false; deUsuario(); correr(); }; addEventListener('pointerup', () => { if (arrastra) { arrastra = false; pintar(); correr(); } });
  tiempo.onkeydown = ev => { const d = { ArrowRight: 5, ArrowUp: 5, ArrowLeft: -5, ArrowDown: -5 }[ev.key]; if (d) { ev.preventDefault(); tiempo.value = +tiempo.value + d; alValor(); } };
  new IntersectionObserver(es => { visible = es.at(-1).isIntersecting; correr(); }, { threshold: .35 }).observe($('#escenario'));
  irA(0, quieto ? 1 : 0);
}

/* ── Resumen de lo que ya contó: se corrige tocándolo ──────────── */
const probador = crearProbador($('#ventana'), { alTocar: k => evento('escena', 'probador-' + k) });
function etiqueta() {
  const uno = (g, t) => t ? crear(lead ? 'span' : 'button', { ...(lead ? {} : { type: 'button', ariaLabel: `Cambiar: ${t}`, onclick: () => { editando = g; paso(true); } }), textContent: t }) : null;
  const partes = [uno('rubro', nombre('rubro', f.rubro)), uno('trabas', f.trabas.map(t => nombre('trabas', t)).join(', ')), uno('equipo', f.equipo && nombre('equipo', f.equipo) + ' personas'), uno('sistema', nombre('sistema', f.sistema)), f.retiro ? crear('span', { textContent: 'Pedidos por WhatsApp con retiro' }) : null, f.consulta ? crear('span', { textContent: `Pregunta: ${f.consulta}` }) : null].filter(Boolean);
  $('#resumen').replaceChildren(...(partes.length ? [crear('b', { textContent: lead?.numero ? `Pedido ${lead.numero}` : 'Ya nos contaste' }), ...partes, ...(lead?.horario ? [crear('span', { textContent: 'Prefiere ' + lead.horario })] : [])] : []));
  probador.actualizar(f, PRIMERO[f.rubro]);
}

/* ── Preguntas: solo las que faltan, de a una ──────────────────── */
const PREG = {
  rubro: ['¿Qué negocio tenés?', ''], trabas: ['¿Dónde se te traba la operación?', 'Marcá todas las que quieras.'],
  equipo: ['¿Cuántas personas son?', 'Contando mostrador, depósito, reparto y administración.'], sistema: ['¿Con qué se manejan hoy?', ''],
};
const falta = () => editando || (atajo ? null : ['rubro', 'trabas', 'equipo', 'sistema'].find(g => g === 'trabas' ? !trabasListas : !f[g]));
let ultimoPaso = '';
function paso(enfocar) {
  const p = $('#paso'), g = lead ? 'gracias' : falta() || 'contacto';
  if (g === ultimoPaso && g !== 'trabas' && !enfocar) { if (PREG[g]) $$('.chip', p).forEach(b => b.setAttribute('aria-pressed', b.dataset.v === f[g])); return; }
  if (g === 'trabas' && ultimoPaso === 'trabas') { $$('.chip', p).forEach(b => b.setAttribute('aria-pressed', f.trabas.includes(b.dataset.v))); return; }
  const venia = p.contains(document.activeElement) || enfocar; ultimoPaso = g; p.replaceChildren(PREG[g] ? pregunta(g) : g === 'contacto' ? contacto() : gracias());
  const h = $('h3', p); if (venia && h) { h.tabIndex = -1; h.focus({ preventScroll: true }); h.style.outline = 'none'; const y = h.getBoundingClientRect(); if (y.top < 80 || y.bottom > innerHeight) $('#demo').scrollIntoView({ block: 'start' }); }
}
function pregunta(g) {
  const [t, b] = PREG[g], multi = g === 'trabas', d = crear('div', { className: 'entra' }, crear('h3', { textContent: t }), crear('p', { className: 'chico', textContent: b }));
  d.append(crear('div', { className: 'chips' }, ...OP[g].map(([v, n]) => { const c = crear('button', { type: 'button', className: 'chip', textContent: n, onclick: () => { if (!multi) editando = null; evento('formulario'); cambiar(g, v); } }); c.dataset.v = v; c.setAttribute('aria-pressed', multi ? f.trabas.includes(v) : f[g] === v); return c; }))); if (g === 'rubro') plegar($('.chips', d));
  const s = crear('div', { className: 'sigue' }); if (multi) s.append(crear('button', { type: 'button', className: 'boton', textContent: 'Seguir', onclick: () => { trabasListas = true; editando = null; paso(true); } }));
  if (!editando) s.append(crear('button', { type: 'button', className: 'enlace', textContent: 'Dejar solo mi contacto', onclick: () => { atajo = true; paso(true); } })); d.append(s); return d;
}
const esMail = v => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v), esTel = v => { const n = v.replace(/\D/g, ''); return !/[a-z@]/i.test(v) && n.length >= 10 && n.length <= 15; };
let borrador = { nombre: '', empresa: '', email: '', celular: '', novedades: false };
function contacto() {
  const fo = crear('form', { className: 'entra', noValidate: true });
  fo.innerHTML = `<h3>¿A quién le escribimos?</h3><p class="chico">Con esto alcanza para preparar tu demo.</p>
  <label class="campo"><span>Tu nombre</span><input id="nombre" name="nombre" autocomplete="name" maxlength="80" required><small id="e-nombre"></small></label>
  <label class="campo"><span>Nombre de la empresa <i>(opcional)</i></span><input id="empresa" name="empresa" autocomplete="organization" maxlength="120"></label>
  <label class="campo"><span>Email</span><input id="email" name="email" type="email" inputmode="email" autocomplete="email" maxlength="120" autocapitalize="off" spellcheck="false" required aria-describedby="e-email"><small id="e-email"></small></label>
  <label class="campo"><span>Celular con WhatsApp</span><input id="celular" name="celular" type="tel" inputmode="tel" autocomplete="tel" maxlength="40" required aria-describedby="e-celular"><small id="e-celular"></small></label>
  <label class="acepto"><input type="checkbox" id="novedades" name="novedades"><span>Quiero recibir por email información sobre Deploy Data, novedades y lanzamientos. Puedo darme de baja cuando quiera.</span></label>
  <label class="trampa" aria-hidden="true">Sitio web<input name="web" tabindex="-1" autocomplete="off"></label>
  <button class="boton">Pedir mi demo</button><small id="e-envio" role="alert" class="legal" style="display:block"></small>
  <p class="legal">Usamos estos datos para coordinar la demo y responderte. No los compartimos con terceros para publicidad. <a href="privacidad.html">Privacidad</a></p>`;
  const n = $('#nombre', fo), ma = $('#email', fo), ce = $('#celular', fo), nov = $('#novedades', fo), em = $('#empresa', fo); n.value = borrador.nombre; em.value = borrador.empresa; ma.value = borrador.email; ce.value = borrador.celular; nov.checked = borrador.novedades;
  fo.oninput = () => { borrador = { nombre: n.value, empresa: em.value, email: ma.value, celular: ce.value, novedades: nov.checked }; evento('formulario'); };
  const marcar = (i, msg) => { const l = i.closest('.campo'); l.classList.toggle('mal', !!msg); i.setAttribute('aria-invalid', !!msg); $('small', l).textContent = msg; return !msg; };
  const okN = () => marcar(n, n.value.trim().length < 2 ? 'Escribí tu nombre.' : '');
  const okM = () => { const v = ma.value.trim(); return marcar(ma, !v ? 'Escribí tu email.' : esMail(v) ? '' : 'Revisá el email: parece incompleto.'); };
  const okC = () => { const v = ce.value.trim(); return marcar(ce, !v ? 'Escribí tu celular.' : esTel(v) ? '' : 'Escribí el número con código de área. Ej.: 11 2345 6789.'); };
  const mal = i => i.closest('.campo').classList.contains('mal');
  n.oninput = () => mal(n) && okN(); ma.oninput = () => mal(ma) && okM(); ce.oninput = () => mal(ce) && okC(); ma.onblur = () => ma.value && okM(); ce.onblur = () => ce.value && okC();
  fo.onsubmit = async ev => {
    ev.preventDefault(); const a = okN(), b = okM(), d = okC(); if (!a || !b || !d) { (!a ? n : !b ? ma : ce).focus(); return; }
    const nom = n.value.trim(), emp = em.value.trim(), email = ma.value.trim(), celular = ce.value.trim(), novedades = nov.checked, contacto = [email, celular].filter(Boolean).join(' · ');
    const bt = $('.boton', fo); bt.disabled = true; bt.textContent = 'Enviando…'; $('#e-envio', fo).textContent = '';
    try {
      await conexion; let j = { id: null, numero: null };
      if (hayServidor) { const r = await fetch('api/leads', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ ...f, nombre: nom, empresa: emp, email, celular, novedades, web: fo.web.value, sesion, origen, demora: Date.now() - inicio }) }); j = await r.json().catch(() => ({})); if (!r.ok) throw Error(j.error || 'No se pudo enviar. Probá de nuevo en un minuto.'); }
      else if (cfg.claveCorreo) {
        const ficha = { Nombre: nom, Email: email || '-', Celular: celular || '-', Empresa: emp || '-', ...(!cfg.novedades && { 'Quiere novedades': novedades ? 'Sí' : 'No' }), Rubro: nombre('rubro', f.rubro) || '-', Problemas: f.trabas.map(t => nombre('trabas', t)).join(', ') || '-', Personas: nombre('equipo', f.equipo) || '-', 'Hoy usan': nombre('sistema', f.sistema) || '-', 'Compra por WhatsApp': f.retiro ? 'Le interesa' : '-', Consulta: f.consulta || '-', Origen: Object.values(origen).join(', ') || '-' };
        await correo(`Pedido de demo: ${emp || nom}`, { ...ficha, ...(email && { replyto: email }), ...(fo.web.value && { botcheck: true }) });
      }
      if (novedades && !fo.web.value) suscribir(email, nom);
      lead = { ...j, nombre: nom, empresa: emp, contacto }; editando = null;
      $('#t-demo').textContent = llega() ? 'Tu demo está pedida' : 'Pedí una demo con tu negocio adentro'; $('#facil').hidden = true; reflejar(); paso(true);
    } catch (e) { bt.disabled = false; bt.textContent = 'Pedir mi demo'; $('#e-envio', fo).textContent = e instanceof TypeError ? 'No hay conexión. Tus datos siguen acá: probá de nuevo.' : e.message; }
  }; return fo;
}
const FERIADOS = ['1-1', '24-3', '2-4', '1-5', '25-5', '20-6', '9-7', '8-12', '25-12'];
function proximos(n) { const r = [], d = new Date(); while (r.length < n) { d.setDate(d.getDate() + 1); if (d.getDay() % 6 && !FERIADOS.includes(d.getDate() + '-' + (d.getMonth() + 1))) r.push(new Date(d)); } return r; }
function gracias() {
  const d = crear('div', { className: 'entra' }, crear('h3', { textContent: llega() ? `Listo, ${lead.nombre.split(' ')[0]}. Recibimos tu pedido.` : 'Así termina el pedido. En esta vista previa no se envió nada.' }), crear('p', { className: 'chico', textContent: '¿Cuándo te queda mejor? Es opcional; después confirmamos el horario con vos.' }));
  let dia = null, franja = null; const dias = proximos(5).map(x => x.toLocaleDateString('es-AR', { weekday: 'long', day: 'numeric', month: 'numeric' }).replace(',', '').replace('-', '/'));
  const fila = (op, set) => { const w = crear('div', { className: 'chips', style: 'margin-bottom:14px' }); w.append(...op.map(o => crear('button', { type: 'button', className: 'chip', textContent: o[0].toUpperCase() + o.slice(1), onclick: ev => { $$('.chip', w).forEach(z => z.setAttribute('aria-pressed', z === ev.currentTarget)); set(o); } }))); $$('.chip', w).forEach(z => z.setAttribute('aria-pressed', false)); return w; };
  const emp = crear('input', { id: 'empresa', maxLength: 120, autocomplete: 'organization' }), msg = crear('p', { className: 'legal' }); msg.setAttribute('role', 'status');
  const bt = crear('button', { type: 'button', className: 'boton', textContent: 'Guardar preferencia', onclick: async () => {
    const horario = [dia, franja].filter(Boolean).join(', '); if (!horario && !emp.value.trim()) { msg.textContent = lead.empresa ? 'Elegí un día o un horario.' : 'Elegí un día o escribí el nombre de la empresa.'; return; }
    bt.disabled = true; try { if (hayServidor) { const r = await fetch('api/leads/' + lead.id, { method: 'PATCH', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ token: lead.token, horario, empresa: emp.value.trim() }) }); if (!r.ok) throw 0; } else if (cfg.claveCorreo) await correo(`Horario para la demo: ${lead.empresa || lead.nombre}`, { Nombre: lead.nombre, Contacto: lead.contacto, Empresa: lead.empresa || emp.value.trim() || '-', Horario: horario || '-' }); lead.horario = horario; etiqueta(); msg.textContent = llega() ? 'Guardado. Gracias.' : 'Vista previa: no se guardó.'; } catch { msg.textContent = 'No se pudo guardar, pero tu pedido ya está recibido.'; } bt.disabled = false;
  } });
  d.append(fila(dias, x => dia = x), fila(['por la mañana', 'por la tarde'], x => franja = x), lead.empresa ? '' : crear('label', { className: 'campo' }, crear('span', { textContent: 'Empresa (opcional)' }), emp), bt, msg);
  if (cfg.plazoRespuesta) d.append(crear('p', { className: 'legal', textContent: 'Te respondemos ' + cfg.plazoRespuesta + '.' }));
  if (cfg.whatsapp) d.append(crear('p', { className: 'legal' }, crear('a', { href: `https://wa.me/${cfg.whatsapp}?text=${encodeURIComponent('Hola, pedí una demo de Deploy Data' + (lead.numero ? ' (' + lead.numero + ')' : ''))}`, textContent: 'Escribir por WhatsApp' })));
  if (escenaGracias?.video) d.append(crear('video', { src: escenaGracias.video, controls: true, playsInline: true, style: 'width:100%;border-radius:12px;margin-top:24px' }));
  return d;
}

reflejar(); paso(); evento('visita');
