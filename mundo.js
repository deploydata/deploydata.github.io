// Maqueta de la empresa. Cámara isométrica que acompaña a una caja: el pedido del cliente.
// Todo es azul menos el pedido. u = 0…5 es la posición de la caja a lo largo de las paradas.
//
// En escritorio la maqueta vive en la mitad derecha y nunca se corta: está hecha de unidades
// (un tramo de cinta, una estantería, un pallet) y cada una se arma solo cuando entra completa
// en su mitad. Al avanzar, el camino se arma delante de la caja y se guarda detrás.
import * as T from './vendor/three.module.min.js';

const C = { azul: 0x3452ef, hondo: 0x1f35b8, medio: 0x5b75ff, claro: 0x9fb0ff, palido: 0xdfe5ff, blanco: 0xffffff, noche: 0x0a1766, carton: 0xf0a55c, cinta: 0xa85f1c };
const P = [[0, 0], [15, 0], [15, -15], [27.5, -15], [30, -35], [46, -35]].map(([x, z]) => new T.Vector3(x, 0, z));
// v = -1 es la portada; 0…5 son las paradas.
// x, z: a dónde mira · alto: unidades visibles en celular · ancho: unidades que entran en media pantalla · giro y altura de la cámara
const CAM = [
  { x: 9.5, z: -8, alto: 33, ancho: 31, giro: 45, sube: 44 },
  { x: 2, z: -2.2, alto: 23.5, ancho: 14, giro: 36, sube: 40 },
  { x: 15, z: -2.5, alto: 13.5, ancho: 16, giro: 52, sube: 46 },
  { x: 14.5, z: -15.5, alto: 15, ancho: 19, giro: 42, sube: 48 },
  { x: 29, z: -16.5, alto: 15, ancho: 19, giro: 54, sube: 50 },
  { x: 27, z: -36.4, alto: 15, ancho: 21, giro: 38, sube: 46 },
  { x: 34.6, z: -30.6, alto: 53, ancho: 43, giro: 45, sube: 56 },
];

// Celular y tableta: la escena se ve en el hueco sobre cada texto, casi cuadrado. ancho = cuánto entra a lo ancho.
// Es una sola toma de seguimiento: distancia fija, giro siempre hacia el mismo lado, y un único alejamiento al final.
const CAM_MOVIL = [
  { x: -9.5, z: -2.6, ancho: 17, giro: 46, sube: 47 },
  { x: 4, z: -3.2, ancho: 17, giro: 45, sube: 47 },
  { x: 15, z: -2.6, ancho: 17, giro: 44, sube: 47 },
  { x: 15.5, z: -15.5, ancho: 17, giro: 43, sube: 47 },
  { x: 29, z: -15.5, ancho: 17, giro: 42, sube: 47 },
  { x: 26, z: -36, ancho: 17, giro: 41, sube: 47 },
  { x: 24.2, z: -21.9, ancho: 70, giro: 33, sube: 62 }, // el negocio entero: de la primera caja a las torres
];
const PORTADA_TABLETA = { x: 7, z: -4, ancho: 38, giro: 46, sube: 60 }; // en tableta la escena ya se ve en la portada

export function crearMundo(lienzo, { quieto = false, alPerder } = {}) {
  const r = new T.WebGLRenderer({ canvas: lienzo, antialias: true, alpha: true, powerPreference: 'high-performance' });
  r.shadowMap.enabled = true; r.shadowMap.type = T.PCFSoftShadowMap;
  const s = new T.Scene(), cam = new T.OrthographicCamera(-1, 1, 1, -1, 1, 220);
  s.add(new T.HemisphereLight(0xffffff, 0x5068ff, 2.1));
  const sol = new T.DirectionalLight(0xffffff, 1.9), LADO = innerWidth <= 1000 ? 42 : 36;
  // La luz acompaña a la cámara, pero avanza de a un punto entero del mapa de sombras: si no, el borde de cada sombra vibra
  const haciaSol = new T.Vector3(14, 44, 34), solX = new T.Vector3(0, 1, 0).cross(haciaSol).normalize(), solY = haciaSol.clone().normalize().cross(solX), punto = LADO * 2 / 2048;
  const alumbrar = (x, z) => {
    const p = sol.target.position.set(x, 0, z), a = p.dot(solX), b = p.dot(solY);
    p.addScaledVector(solX, Math.round(a / punto) * punto - a).addScaledVector(solY, Math.round(b / punto) * punto - b); sol.position.copy(p).add(haciaSol);
  };
  sol.castShadow = true; sol.shadow.mapSize.setScalar(2048); sol.shadow.bias = -.0006; sol.shadow.normalBias = .04;
  Object.assign(sol.shadow.camera, { left: -LADO, right: LADO, top: LADO, bottom: -LADO, near: 1, far: 140 });
  s.add(sol, sol.target);

  const mats = {}, M = c => mats[c] ??= new T.MeshLambertMaterial({ color: c });
  const cubo = new T.BoxGeometry(1, 1, 1);
  const caja = (p, c, w, h, d, x, y, z, sombra = true) => { const m = new T.Mesh(cubo, M(c)); m.scale.set(w, h, d); m.position.set(x, y + h / 2, z); m.castShadow = sombra; m.receiveShadow = true; p.add(m); return m; };
  const rueda = (p, c, rad, ancho, x, y, z, eje = 'x') => { const m = new T.Mesh(new T.CylinderGeometry(rad, rad, ancho, 20), M(c)); if (eje === 'x') m.rotation.z = Math.PI / 2; else m.rotation.x = Math.PI / 2; m.position.set(x, y, z); m.castShadow = true; m.receiveShadow = true; p.add(m); return m; };
  const unidades = [];
  const grupo = (x, z) => { const g = new T.Group(); g.position.set(x, 0, z); s.add(g); unidades.push({ g, k: 0, fijas: [] }); return g; };

  const piso = new T.Mesh(new T.PlaneGeometry(400, 400), new T.ShadowMaterial({ color: 0x0a1766, opacity: .3 }));
  piso.rotation.x = -Math.PI / 2; piso.receiveShadow = true; s.add(piso);

  // Cintas transportadoras, en tramos cortos para que se armen de a uno
  const cinta = (a, b) => {
    const largo = a.distanceTo(b) + 2, n = Math.round(largo / 1.3), t = largo / n, enX = Math.abs(a.x - b.x) > .1, sx = Math.sign(b.x - a.x), sz = Math.sign(b.z - a.z);
    for (let i = 0; i < n; i++) {
      const d = -1 + t * (i + .5), g = grupo(a.x + sx * d, a.z + sz * d); if (!enX) g.rotation.y = Math.PI / 2;
      caja(g, C.noche, t, .22, 1.9, 0, .72, 0); caja(g, C.palido, t, .3, .16, 0, .74, 1); caja(g, C.palido, t, .3, .16, 0, .74, -1);
      if (i % 3 === 1) caja(g, C.hondo, .25, .74, 1.6, 0, 0, 0);
    }
  };
  cinta(P[0], P[1]); cinta(P[1], P[2]); cinta(P[2], P[3]);

  // Mercadería de corralón
  const pallet = (x, z) => { const g = grupo(x, z); for (const d of [-.9, 0, .9]) caja(g, C.hondo, 2.7, .22, .3, 0, 0, d); caja(g, C.hondo, 2.7, .12, 2.2, 0, .22, 0); return g; };
  const bolsas = (x, z, capas = 4) => { const g = pallet(x, z); for (let n = 0; n < capas; n++) for (const a of [-.64, .64]) for (const b of [-.5, .5]) caja(g, n % 2 ? C.blanco : C.palido, 1.2, .4, .92, a + (n % 2 ? .05 : -.03), .36 + n * .43, b); return g; };
  const ladrillos = (x, z, capas = 5) => { const g = pallet(x, z); for (let n = 0; n < capas; n++) for (let a = 0; a < 4; a++) for (const b of [-.52, .52]) caja(g, (a + n) % 2 ? C.medio : C.claro, .58, .36, .96, -.93 + a * .62, .36 + n * .39, b); return g; };
  const canos = (x, z) => { const g = grupo(x, z); [[-.95, .36], [-.2, .36], [.55, .36], [-.57, .98], [.18, .98], [-.2, 1.6]].forEach(([a, y], i) => rueda(g, i % 2 ? C.claro : C.palido, .36, 5.4, a, y, 0, 'z')); for (const d of [-1.7, 1.7]) for (const a of [-1.5, 1.1]) caja(g, C.noche, .16, 1.7, .16, a, 0, d); return g; };
  const arido = (x, z, rad, c) => { const g = grupo(x, z), m = new T.Mesh(new T.ConeGeometry(rad, rad * .78, 8), new T.MeshLambertMaterial({ color: c, flatShading: true })); m.position.y = rad * .36; m.castShadow = m.receiveShadow = true; g.add(m); return g; };

  // Solo en celular: un tramo de cinta antes del comienzo, para que la caja ya venga andando cuando aparece la primera escena
  const desde = unidades.length; cinta(new T.Vector3(-19, 0, 0), new T.Vector3(-2, 0, 0)); bolsas(-6.4, -4.4, 3); ladrillos(-10.4, -4.6, 5); bolsas(-14.6, -4.4, 4); ladrillos(-6.8, 3.8, 2);
  const previa = unidades.slice(desde);

  // 0 · El pedido llega por teléfono o por mostrador
  { const g = grupo(-.6, -3.6); caja(g, C.noche, 4.4, 7.6, .5, 0, 0, 0); caja(g, C.palido, 3.9, 6.9, .1, 0, .35, .28, false);
    caja(g, C.blanco, 2.5, .9, .14, -.45, 5.6, .38); caja(g, C.medio, 2.5, .9, .14, .45, 4.4, .38); caja(g, C.blanco, 2.9, 1.5, .14, -.25, 2.6, .38); caja(g, C.medio, 3.3, .7, .14, 0, .8, .38);
    caja(g, C.claro, 2, .12, .05, -.55, 3.6, .47, false); caja(g, C.claro, 1.3, .12, .05, -.9, 3.2, .47, false); }
  { const g = grupo(5.6, -4); caja(g, C.blanco, 4.6, 2.1, 1.5, 0, 0, 0); caja(g, C.palido, 5, .22, 1.9, 0, 2.1, 0); caja(g, C.medio, 4.62, .5, .06, 0, .8, .76, false);
    caja(g, C.noche, .5, .5, .3, .9, 2.32, -.2); caja(g, C.noche, 1.7, 1.2, .16, .9, 2.8, -.2); caja(g, C.claro, 1.45, .95, .04, .9, 2.92, -.1, false); caja(g, C.medio, .8, .5, .7, -1.3, 2.32, 0); }

  // 1 · Precios: la etiquetadora y el cartel que se actualiza
  const prod = grupo(15, 0);
  caja(prod, C.blanco, .9, 5.4, .9, -1.9, 0, -1.9); caja(prod, C.blanco, .9, 5.4, .9, -1.9, 0, 1.9); caja(prod, C.medio, 1.7, 1.5, 5.2, -1.9, 5.4, 0); caja(prod, C.noche, 1.74, .35, 3, -1.9, 6, 0, false);
  const piston = caja(prod, C.noche, .7, 2, .7, -1.9, 3.6, 0), plato = caja(prod, C.claro, 1.5, .35, 1.8, -1.9, 3.4, 0);
  const cartel = grupo(19.6, -1.6); for (const a of [-1.7, 1.7]) caja(cartel, C.blanco, .3, 2.4, .3, a, 0, 0);
  caja(cartel, C.noche, 4.4, 3.6, .4, 0, 2.2, 0); caja(cartel, C.medio, 4.6, .9, .56, 0, 5.8, 0);
  const precios = [0, 1, 2, 3].map(i => { caja(cartel, C.claro, 1.5, .34, .06, -1.1, 4.95 - i * .8, .22, false); return caja(cartel, C.blanco, 1.5, .46, .08, 1.1, 4.89 - i * .8, .22, false); });
  bolsas(9.6, -4); bolsas(12.6, -5.2, 3); ladrillos(19.4, 3.4, 4);

  // 2 · Depósito y patio
  const azar = (n => () => (n = (n * 16807) % 2147483647) / 2147483647)(77);
  for (const [gx, gz] of [[8, -14.4], [8, -20], [16.6, -21]]) {
    const g = grupo(gx, gz);
    for (let k = 0; k < 4; k++) for (const lado of [-1, 1]) caja(g, C.blanco, .22, 7.4, .22, -3.3 + k * 2.2, 0, lado * .85);
    for (let n = 0; n < 3; n++) { caja(g, C.hondo, 6.9, .16, 1.9, 0, .5 + n * 2.3, 0); for (let k = 0; k < 6; k++) if (azar() > .2) { const w = .82 + azar() * .14, h = .8 + azar() * .85; caja(g, [C.medio, C.claro, C.palido, C.hondo][azar() * 4 | 0], w, h, 1.35, -2.75 + k * 1.1, .66 + n * 2.3, 0); } }
  }
  const auto = grupo(12, -17.6);
  caja(auto, C.blanco, 1.8, 1, 1.3, 0, .35, 0); caja(auto, C.noche, .9, 1.1, 1.1, -.3, 1.35, 0); caja(auto, C.noche, .16, 3.2, 1.1, 1, .2, 0); caja(auto, C.palido, 1.3, .1, 1, 1.7, .5, 0); caja(auto, C.claro, 1, .9, 1, 1.75, .6, 0);
  for (const x of [-.6, .6]) for (const z of [-.6, .6]) rueda(auto, C.noche, .32, .22, x, .32, z, 'z');
  ladrillos(18.6, -10.6); ladrillos(21.8, -10.4, 3); bolsas(19.4, -6.8, 5); arido(9.4, -9, 2.3, C.claro); arido(5.4, -9.6, 1.7, C.palido);

  // 3 · Carga, calle y ciudad
  for (let z = -20; z <= 20; z += 2.5) { const g = grupo(31, -31 + z); caja(g, C.hondo, 5, .06, 2.5, 0, 0, 0, false); caja(g, C.claro, .16, .02, 1.1, 0, .06, 0, false); }
  const muelle = grupo(25, -20); caja(muelle, C.blanco, 6, 4.2, 5, 0, 0, 0); caja(muelle, C.palido, 6.3, .4, 5.3, 0, 4.2, 0); for (const z of [-1.2, 1.2]) caja(muelle, C.noche, .1, 2.6, 1.8, 3, 0, z, false);
  canos(35.6, -14.6); bolsas(26.6, -11); ladrillos(23.4, -7.2, 4); arido(38.6, -9.4, 1.9, C.claro);
  // Las casas van de altas (al fondo) a bajas (adelante), para que ninguna tape a otra
  for (const [x, z, h, c] of [[36.6, -20.4, 4.8, C.claro], [36.6, -26.6, 3.6, C.medio], [42.4, -20.4, 2.4, C.hondo], [21.4, -30.6, 2.6, C.medio]]) { const g = grupo(x, z); caja(g, c, 2.9, h, 3.3, 0, 0, 0); caja(g, C.palido, 3.1, .16, 3.5, 0, h, 0); for (let y = .7; y < h - .6; y += 1.1) for (const a of [-.8, .1, 1]) caja(g, C.noche, .5, .55, .05, a, y, 1.66, false); }
  const CX = 30, CZ = -15.35, camion = grupo(CX, CZ); // CX: carril junto a la cinta
  caja(camion, C.noche, 2.1, .3, 6, 0, .72, .2); caja(camion, C.medio, 2.12, .08, 4.5, 0, 1.02, .4); caja(camion, C.blanco, 2.3, 2.3, 1.7, 0, .8, -3.3); caja(camion, C.noche, 1.9, .8, .1, 0, 2, -4.12, false); caja(camion, C.noche, .06, .8, 1, 1.15, 2, -3.4, false);
  for (const x of [-1.1, 1.1]) caja(camion, C.palido, .12, .6, 4.6, x, 1.02, .4); caja(camion, C.palido, 2.3, .6, .12, 0, 1.02, 2.7);
  const ruedas = []; for (const z of [-3, 1, 2.3]) for (const x of [-1, 1]) ruedas.push(rueda(camion, C.noche, .5, .34, x, .5, z));
  for (let n = 0; n < 3; n++) for (const a of [-.52, .52]) caja(camion, n % 2 ? C.palido : C.blanco, .98, .36, 1.3, a, 1.1 + n * .38, -1.2); for (const a of [-.52, .52]) caja(camion, C.claro, .98, .4, .9, a, 1.1, 2.1);

  // 4 · El comercio que recibe, o el mostrador donde se retira
  const com = grupo(24.1, -38.6);
  caja(com, C.blanco, 7.4, 4.2, 4.6, 0, 0, -1); caja(com, C.palido, 7.8, .4, 5, 0, 4.2, -1); caja(com, C.noche, 4.3, 2, .1, -1.2, .7, 1.32, false); caja(com, C.noche, 1.5, 2.8, .1, 2.4, 0, 1.32, false); caja(com, C.azul, 5, .8, .2, 0, 4.7, 1.1);
  for (let i = 0; i < 9; i++) { const t = caja(com, i % 2 ? C.blanco : C.medio, .82, .12, 1.7, -3.3 + i * .825, 3.1, 2.1); t.rotation.x = .32; }
  caja(com, C.medio, 7.8, .16, 3.6, 0, 0, 3.2, false);

  // 5 · Tres torres: la marca, vista desde arriba, crece cuando los datos llegan
  const torres = grupo(48, -34); caja(torres, C.hondo, 13, .5, 6.4, 0, 0, 0);
  const alto = [8, 14, 11], torre = alto.map((h, i) => { const m = caja(torres, C.blanco, 2.5, 1, 2.5, -4 + i * 4, .5, 0); return [m, h]; });

  // La caja: lo único cálido
  const pedido = new T.Group(); s.add(pedido);
  caja(pedido, C.carton, 1.45, 1.1, 1.3, 0, 0, 0); caja(pedido, C.cinta, 1.47, .02, .24, 0, 1.1, 0, false); caja(pedido, C.cinta, .02, .4, .24, .73, .7, 0, false); caja(pedido, C.blanco, .55, .42, .02, -.25, .35, .66, false);

  // Banderas en las paradas marcadas por el visitante
  const lugares = [[2.4, 2.6], [16.8, 2.8], [18.2, -13], [34.2, -10.4], [23.6, -33.2], [43.4, -28.6]];
  const banderas = lugares.map(([x, z]) => { const g = new T.Group(); g.position.set(x, 0, z); s.add(g); caja(g, C.blanco, .14, 3.4, .14, 0, 0, 0); caja(g, C.carton, 1.5, .95, .1, .8, 2.4, 0); g.scale.setScalar(.0001); g.visible = false; g.userData.hay = 0; return g; });

  // Medida de cada unidad. Lo que no se mueve por su cuenta se dibuja junto: de cientos de llamadas a la GPU pasa a dos.
  const lotes = [];
  {
    s.updateMatrixWorld(true); const sueltas = new Set([auto, camion, piston, plato, ...precios, ...torre.map(x => x[0])]), listas = { true: [], false: [] };
    for (const u of unidades) {
      const b = new T.Box3(); if (u.g === torres) alto.forEach((h, i) => { torre[i][0].scale.y = h; torre[i][0].position.y = .5 + h / 2; }); u.g.updateMatrixWorld(true); b.setFromObject(u.g);
      u.medio = b.getCenter(new T.Vector3()).sub(u.g.position); u.semi = b.getSize(new T.Vector3()).multiplyScalar(.5);
      u.g.traverse(m => { if (!m.isMesh || m.geometry !== cubo) return; for (let a = m; a; a = a.parent) if (sueltas.has(a)) return; listas[m.castShadow].push([m, u]); });
    }
    for (const k in listas) { const l = listas[k], im = new T.InstancedMesh(cubo, new T.MeshLambertMaterial(), l.length); l.forEach(([m, u], i) => { im.setColorAt(i, m.material.color); u.fijas.push([im, i, m.matrixWorld.clone()]); m.removeFromParent(); }); im.castShadow = k === 'true'; im.receiveShadow = true; im.frustumCulled = false; s.add(im); lotes.push(im); }
  }
  const mk = new T.Matrix4(), mt = new T.Matrix4();
  // Escala la unidad completa desde su base
  function armar(u, k) {
    if (Math.abs(k - (u.hecho ?? -1)) < .0005) return; u.hecho = k; const e = Math.max(.0001, k), p = u.g.position;
    u.g.scale.setScalar(e); u.g.visible = k > .004; if (!u.fijas.length) return;
    mk.makeTranslation(p.x, 0, p.z).scale(new T.Vector3(e, e, e)).multiply(mt.makeTranslation(-p.x, 0, -p.z));
    for (const [im, i, m] of u.fijas) { im.setMatrixAt(i, mt.multiplyMatrices(mk, m)); im.instanceMatrix.needsUpdate = true; }
  }

  let v = -1, meta = -1, salto = 0, vivo = true, raf = 0, antes = 0, W = 1, H = 1, movil = false, nitidez = 1.75, salteo = false, roto = false, lentos = 0, centro = .27, centroMeta = .27, px = 0, py = 0, dx = 0, dy = 0;
  const lerp = (a, b, k) => a + (b - a) * k, suave = k => k * k * (3 - 2 * k), lim = (x, a, b) => Math.min(b, Math.max(a, x));
  const der = new T.Vector3(), arr = new T.Vector3(), atr = new T.Vector3(), foco = new T.Vector3();

  function medir() {
    const b = lienzo.parentElement.getBoundingClientRect(); W = b.width || 1; H = b.height || 1; movil = innerWidth <= 1000;
    r.setPixelRatio(Math.min(devicePixelRatio, movil ? nitidez : 1.75)); r.setSize(W, H, false);
  }
  // Pone la caja y el camión en el punto u del recorrido y devuelve la altura de la caja. parejo = sin frenar en cada parada
  function mover(u, parejo) {
    const i = lim(Math.floor(u), 0, 4), k = parejo ? u - i : suave(lim((u - i) * 1.25 - .12, 0, 1));
    let y = .96;
    // Un solo recorrido sin saltos: cinta, camión, vereda. Al subir y bajar, la caja se levanta antes de cruzar la baranda.
    const viaje = lim(u - 3, 0, 1), llega = suave(lim(viaje / .6, 0, 1)), baja = lim((viaje - .6) / .24, 0, 1), sigue = suave(lim((viaje - .84) / .16, 0, 1));
    camion.position.z = CZ - 20.4 * llega - 3 * sigue; const carga = [CX, 1.1, camion.position.z + 3 * sigue + .3];
    const pasar = (de, a, q, techo = 3.1, hz) => { const h = suave(lim((q - .24) / .52, 0, 1)); pedido.position.set(lerp(de[0], a[0], h), 0, lerp(de[2], a[2], hz ?? h)); y = q < .5 ? lerp(de[1], techo, suave(lim(q / .36, 0, 1))) : lerp(techo, a[1], suave(lim((q - .66) / .34, 0, 1))); };
    if (i < 2) pedido.position.lerpVectors(P[i], P[i + 1], k);
    else if (u < 3) { const e = lim(k / .62, 0, 1); if (k < .62) pedido.position.lerpVectors(P[2], P[3], e); else pasar([P[3].x, .96, P[3].z], carga, (k - .62) / .38); }
    else pasar(carga, [25.6, .16, -34.6], baja, 2, suave(lim((baja - .2) / .22, 0, 1))); // primero se aparta del toldo, después cruza
    return y;
  }
  // En celular la caja ya viene andando cuando aparece la primera escena: viene por el tramo previo (u negativo)
  const marcha = q => q < 0 ? -.8 + (q + 1) * .97 : q < 1 ? .17 + q * .83 : Math.min(5, q);
  // El camino que sigue la cámara en celular: el de la caja, con las esquinas y los frenos suavizados. Va de v = -1 a v = 5
  const FINO = 80, crudo = Array.from({ length: 6 * FINO + 1 }, (_, j) => { mover(marcha(j / FINO - 1), true); return [pedido.position.x, pedido.position.z]; });
  const camino = crudo.map((_, j) => { let x = 0, z = 0, w = 0; for (let d = -60; d <= 60; d++) { const g = Math.exp(-d * d / 968), q = crudo[lim(j + d, 0, 6 * FINO)]; x += q[0] * g; z += q[1] * g; w += g; } return [x / w, z / w]; });
  const enCamino = (u, e) => { const j = lim(u + 1, 0, 6) * FINO, a = Math.min(6 * FINO - 1, Math.floor(j)); return lerp(camino[a][e], camino[a + 1][e], j - a); };

  // dt = Infinity deja todo en su lugar final, sin transición
  function posar(t, dt = Infinity) {
    const y = movil ? mover(marcha(Math.max(-1, v)), true) : mover(lim(v, 0, 5));
    pedido.position.y = y + Math.sin(Math.min(1, salto) * Math.PI) * 1.5;
    pedido.rotation.y = salto < 1 ? suave(salto) * Math.PI * 2 : 0;
    for (const w of ruedas) w.rotation.x = camion.position.z / .5;
    const golpe = quieto ? .3 : Math.pow(Math.max(0, Math.sin(t * 2.1)), 3), prensa = v > .55 && v < 1.4 ? golpe * .7 : golpe;
    piston.position.y = 4.9 - prensa * .9; plato.position.y = 3.6 - prensa * .9;
    if (!quieto) {
      precios.forEach((m, j) => { m.scale.y = .46 * Math.max(.06, Math.abs(Math.cos(Math.PI * suave(lim((t * .5 - j * .12) % 2.4, 0, 1))))); });
      auto.position.x = 12.2 + Math.sin(t * .45) * 1.6; // va y vuelve marcha atrás: girar en la punta se veía como un salto
    }
    const sube = v < 0 ? .5 : suave(lim((v - 4.15) / .7, 0, 1));
    torre.forEach(([m, h], j) => { const e = Math.max(.4, h * suave(lim(sube * 1.5 - j * .22, 0, 1))); m.scale.y = e; m.position.y = .5 + e / 2; });

    // Cámara: gira y cambia de altura entre paradas
    const c = lim(v + 1, 0, 6), n = Math.min(5, Math.floor(c)), f = !movil ? suave(c - n) : n < 5 ? c - n : lerp(c - n, suave(c - n), .5), K = movil ? CAM_MOVIL : CAM, asp = W / H, A = movil && !n && asp > .6 ? PORTADA_TABLETA : K[n], B = K[n + 1], en = q => lerp(A[q], B[q], f), portada = 1 - lim(c, 0, 1);
    // Celular: la cámara va con la caja; de una parada a otra solo cambia, de a poco, el encuadre. Escritorio: va con el camión mientras anda
    const guia = (e, q) => enCamino(v, e) + lerp(A[q] - enCamino(n - 1, e), B[q] - enCamino(n, e), f);
    const sigo = v > 3 && v < 4 ? suave(Math.min(1, Math.sin((v - 3) * Math.PI) * 1.6)) : 0, tx = movil ? guia(0, 'x') : lerp(en('x'), 28, sigo), tz = movil ? guia(1, 'z') : lerp(en('z'), camion.position.z - .6, sigo); let alto, corre = 0;
    // En celular la distancia no cambia hasta el último tramo: ahí se aleja una sola vez, hasta mostrar el negocio entero
    if (movil) alto = A.ancho * (B.ancho / A.ancho) ** f * Math.max(1 / asp, (n === 5 ? lerp(.8, .55, f) : .8) / Math.max(.2, .46 - 72 / H)); // el negocio entero es más ancho que alto
    else alto = Math.max(en('ancho') + Math.sin(f * Math.PI) * 2.5, 13 * (W / 2) / (H - 84)) * H / (W / 2);
    cam.top = alto / 2; cam.bottom = -alto / 2; cam.right = alto * asp / 2; cam.left = -cam.right;
    if (movil) { centro = dt === Infinity ? centroMeta : lerp(centro, centroMeta, 1 - Math.exp(-dt * 14)); cam.setViewOffset(W, H, 0, H * (.5 - centro), W, H); }
    else { corre = -W / 4; cam.setViewOffset(W, H, corre, -34, W, H); }
    dx = lerp(dx, px, .06); dy = lerp(dy, py, .06);
    const g = (en('giro') + dx * 6) * Math.PI / 180; foco.set(tx, 2, tz);
    cam.position.set(tx + 70 * Math.sin(g), en('sube') + dy * 4, tz + 70 * Math.cos(g)); cam.lookAt(foco); cam.updateProjectionMatrix(); cam.updateMatrixWorld();
    alumbrar(tx, tz);

    // Qué unidades entran completas en su mitad
    cam.matrixWorld.extractBasis(der, arr, atr); const px1 = H / alto, L = W / 2 + 14, R = W - 14, S = 78, I = H - 14, paso = dt === Infinity ? 1 : 1 - Math.exp(-dt * 8);
    for (const q of previa) q.fuera = !movil || v > 1.8; // lejos de la vista, y así no aparece al mostrar el negocio entero
    unidades.find(q => q.g === cartel).fuera = !movil && v > 1.55; // tapa el depósito
    const entra = (p, m, q, dentro) => {
      const X = der.x * (p.x + m.x - foco.x) + der.y * (m.y - foco.y) + der.z * (p.z + m.z - foco.z), Y = arr.x * (p.x + m.x - foco.x) + arr.y * (m.y - foco.y) + arr.z * (p.z + m.z - foco.z);
      const ex = Math.abs(der.x) * q.x + Math.abs(der.y) * q.y + Math.abs(der.z) * q.z, ey = Math.abs(arr.x) * q.x + Math.abs(arr.y) * q.y + Math.abs(arr.z) * q.z;
      const sx = W * .75 + X * px1, sy = H / 2 + 34 - Y * px1; const h = dentro ? 10 : 0; // margen para salir: sin él, una pieza justo en el borde titila
      return sx - ex * px1 > L - h && sx + ex * px1 < R + h && sy - ey * px1 > S - h && sy + ey * px1 < I + h;
    };
    for (const q of unidades) { const va = !q.fuera && !(movil && asp > .6 && v < .1 && q.g.position.z < -5) && (movil || entra(q.g.position, q.medio, q.semi, q.k > .5)) ? 1 : 0; q.k = Math.abs(va - q.k) < .003 ? va : lerp(q.k, va, paso); armar(q, q.k); }
    for (const b2 of banderas) { const q = b2.userData, va = q.hay && (movil || entra(b2.position, { x: .4, y: 1.7, z: 0 }, { x: 1, y: 1.7, z: .1 }, q.k > .5)) ? 1 : 0; q.k = lerp(q.k ?? 0, va, quieto ? 1 : Math.min(paso, .3)); b2.visible = q.k > .01; b2.scale.setScalar(Math.max(.0001, q.k)); }
  }
  function cuadro(ms) {
    raf = 0; if (roto) return;
    // Quieta en una parada solo se mueven detalles: en celular alcanza con la mitad de los cuadros, y el teléfono no se calienta
    const calma = movil && Math.abs(v - meta) < .002 && Math.abs(centro - centroMeta) < .002 && !(salto > 0 && salto < 1);
    if (calma && !quieto && (salteo = !salteo)) { if (vivo) pedir(); return; }
    const t = ms / 1000, dt = Math.min(.25, Math.max(0, t - antes) || .016); antes = t;
    v = quieto ? meta : lerp(v, meta, 1 - Math.exp(-dt * 7)); if (salto < 1 && salto > 0) salto = Math.min(1, salto + dt * 1.5);
    posar(t, quieto ? Infinity : dt); r.render(s, cam);
    // Si el celular no llega a dibujar a tiempo, se baja la nitidez: importa más que se mueva parejo
    if (movil && nitidez > 1.25 && !calma && dt < .24) { lentos = dt > .038 ? lentos + 1 : Math.max(0, lentos - .5); if (lentos > 24) { nitidez = 1.25; lentos = 0; medir(); posar(t); r.render(s, cam); } }
    if (vivo && !quieto) pedir();
  }
  // El celular a veces descarta un cuadro ya pedido (al cambiar de aplicación, por ejemplo). Si no llegó en medio segundo, se pide otro
  let pedido3 = 0; const pedir = () => { const ya = performance.now(); if (raf && ya - pedido3 > 500) { cancelAnimationFrame(raf); raf = 0; } if (!raf && !roto) { pedido3 = ya; raf = requestAnimationFrame(cuadro); } };
  const despertar = () => { if (document.hidden) return; cancelAnimationFrame(raf); raf = 0; pedir(); };
  // El celular también puede quitarle la memoria gráfica a la página. Si la devuelve, se sigue; si no, quien usa la maqueta arma otra
  let espera = 0; const perdio = e => { e.preventDefault(); roto = true; clearTimeout(espera); espera = setTimeout(() => { if (roto) { parar(); alPerder?.(); } }, 1200); };
  const volvio = () => { clearTimeout(espera); roto = false; medir(); posar(antes); r.render(s, cam); despertar(); };
  lienzo.addEventListener('webglcontextlost', perdio); lienzo.addEventListener('webglcontextrestored', volvio);
  addEventListener('pageshow', despertar); document.addEventListener('visibilitychange', despertar);
  medir(); v = meta; posar(0); r.render(s, cam); pedir();
  // Cambiar el tamaño borra el dibujo: solo si de verdad cambió
  const talla = new ResizeObserver(() => { const b = lienzo.parentElement.getBoundingClientRect(); if (roto || (Math.abs(b.width - W) < 1 && Math.abs(b.height - H) < 1 && movil === innerWidth <= 1000)) return; medir(); posar(antes); r.render(s, cam); }); talla.observe(lienzo.parentElement);
  // Con un desplazamiento rápido llegan varios avisos juntos: vale el último
  const vista = new IntersectionObserver(es => { vivo = es.at(-1).isIntersecting; if (vivo) pedir(); }); vista.observe(lienzo.parentElement);
  const parar = () => { roto = true; vivo = false; cancelAnimationFrame(raf); raf = 0; talla.disconnect(); vista.disconnect(); removeEventListener('pageshow', despertar); document.removeEventListener('visibilitychange', despertar); lienzo.removeEventListener('webglcontextlost', perdio); lienzo.removeEventListener('webglcontextrestored', volvio); r.dispose(); };
  if (!quieto && matchMedia('(pointer:fine)').matches) addEventListener('pointermove', e => { px = e.clientX / innerWidth - .5; py = e.clientY / innerHeight - .5; }, { passive: true });
  return {
    // y: a qué altura del lienzo va el centro de la escena, de 0 a 1 (solo celular)
    ir(x, y) { if (Number.isFinite(x)) meta = x; if (Number.isFinite(y)) centroMeta = y; pedir(); },
    saltar() { if (!quieto) { salto = .001; pedir(); } },
    marcar(i, si) { if (banderas[i]) { banderas[i].userData.hay = si ? 1 : 0; pedir(); } },
    get dibujos() { return r.info.render.calls; },
    // Para revisar la maqueta: pares de unidades que ocupan el mismo lugar
    choques() { const o = []; for (let a = 0; a < unidades.length; a++) for (let b = a + 1; b < unidades.length; b++) { const A = unidades[a], B = unidades[b], d = ['x', 'y', 'z'].map(e => A.semi[e] + B.semi[e] - Math.abs(A.g.position[e] + A.medio[e] - B.g.position[e] - B.medio[e])); if (Math.min(d[0], d[2]) > .05 && d[1] > .1) o.push([A, B].map(q => q.g.position.x.toFixed(1) + ',' + q.g.position.z.toFixed(1)).join(' con ')); } return o; },
    // Para encuadrar todo: bordes de la maqueta vistos desde un giro y una altura, y el punto del piso que queda en el medio
    limites(giro, sube) {
      const g = giro * Math.PI / 180, a = Math.atan2(sube - 2, 70), D = [Math.cos(g), 0, -Math.sin(g)], A = [-Math.sin(g) * Math.sin(a), Math.cos(a), -Math.cos(g) * Math.sin(a)], b = [1e9, -1e9, 1e9, -1e9];
      for (const u of unidades) for (let i = 0; i < 8; i++) { const q = ['x', 'y', 'z'].map((e, j) => u.g.position[e] + u.medio[e] + u.semi[e] * (i >> j & 1 ? 1 : -1)), X = q[0] * D[0] + q[2] * D[2], Y = q[0] * A[0] + (q[1] - 2) * A[1] + q[2] * A[2]; b[0] = Math.min(b[0], X); b[1] = Math.max(b[1], X); b[2] = Math.min(b[2], Y); b[3] = Math.max(b[3], Y); }
      const X = (b[0] + b[1]) / 2, Z = -(b[2] + b[3]) / 2 / Math.sin(a); return { ancho: b[1] - b[0], alto: b[3] - b[2], x: X * Math.cos(g) + Z * Math.sin(g), z: -X * Math.sin(g) + Z * Math.cos(g) };
    },
    // Para medir la cámara: a dónde mira, cuánto abarca y dónde queda la caja en pantalla
    camara(x, w, h) { v = meta = x; W = w; H = h; movil = w <= 1000; posar(1); const q = pedido.position.clone().setY(1).project(cam), o = { x: foco.x, z: foco.z, ancho: cam.right * 2, giro: Math.atan2(cam.position.x - foco.x, cam.position.z - foco.z) * 180 / Math.PI, cajaX: (q.x + 1) / 2 * w, cajaY: (1 - q.y) / 2 * h }; medir(); return o; },
    // Imagen fija de una parada. angosto = encuadre de celular
    foto(x, w = 1600, h = 900, angosto = w <= 1000) { v = meta = x; W = w; H = h; movil = angosto; r.setPixelRatio(1); r.setSize(w, h, false); posar(1); r.render(s, cam); const u = lienzo.toDataURL('image/png'); medir(); return u; },
  };
}
