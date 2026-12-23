// ─────────────────────────────────────────────────────────────────────────
// ESPACIOS PARA TUS VIDEOS Y ANIMACIONES EN CÓDIGO
//
// Cada entrada es un paso de la sección «Miralo trabajar». Se reproducen seguidos, solos.
// Los cuatro ya tienen su animación. Para cambiar una, dejá UNA de estas tres líneas:
//
//   modulo: './reparto.js?v=e17a649ee3'          animación en JavaScript (ver pedido.js)
//   html:   'escenas/reparto.html'  página propia: HTML, CSS, Lottie, Rive…
//   video:  'escenas/reparto.mp4'   video exportado
//
// Medida del espacio: 16:9 en escritorio, 1:1 en celular.
// La barra sigue sola el avance de cualquiera de los tres. El poster aparece solo si algo no carga.
// ─────────────────────────────────────────────────────────────────────────
export const escenas = [
  { id: 'pedido', titulo: 'Cargar un pedido', bajada: 'Lo cargás una vez y todos se enteran.', poster: 'img/pantalla-pedido.jpg', alt: 'Pantalla de pedidos del ERP',
    modulo: './pedido.js?v=e17a649ee3' },
  { id: 'reposicion', titulo: 'Reponer a tiempo', bajada: 'El sistema ve qué falta y arma la compra.', poster: 'img/pantalla-reposicion.jpg', alt: 'Pantalla de stock mínimo y reposición del ERP',
    modulo: './reposicion.js?v=e17a649ee3' },
  { id: 'reparto', titulo: 'Armar el reparto', bajada: 'Cada parada con su carga y su estado.', poster: 'img/pantalla-reparto.jpg', alt: 'Pantalla de logística y reparto del ERP',
    modulo: './reparto.js?v=e17a649ee3' },
  { id: 'cobranza', titulo: 'Seguir una cuenta', bajada: 'Cuánto debe, qué pagó y cuánto más puede comprar.', poster: 'img/pantalla-cobranza.jpg', alt: 'Pantalla de cuenta corriente de un cliente del ERP',
    modulo: './cobranza.js?v=e17a649ee3' },
];

// Espacio extra: aparece después de enviar el pedido, cuando la persona ya dejó sus datos.
// Ideal para «qué vas a ver en la demo». Con null no se muestra nada.
export const escenaGracias = null; // { id: 'gracias', titulo: 'Qué vas a ver', video: 'escenas/gracias.mp4' }
