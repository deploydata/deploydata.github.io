// Herramientas comunes de las escenas. ir(t) siempre dibuja un instante: por eso se pueden pausar, retroceder y arrastrar.
export const lim = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const tramo = (t, a, b) => 1 - Math.pow(1 - lim((t - a) / (b - a)), 3);
export const parejo = (t, a, b) => lim((t - a) / (b - a));
export const escribir = (txt, t, a, porSeg = 16) => txt.slice(0, Math.max(0, Math.floor((t - a) * porSeg)));
export const num = n => Math.round(n).toLocaleString('es-AR');
export const pesos = n => '$ ' + num(n);
export const toque = (t, a) => 1 - .06 * Math.max(0, 1 - Math.abs(t - a) * 5); // el botón se hunde al tocarlo
// El cartón marca siempre lo que acaba de cambiar por el pedido
export const estilo = `
.es{background:#f6f7fb;color:#0a1450;height:100%;padding:4.6cqh 4cqw;display:grid;gap:3cqw;align-items:center;font-size:2.2cqw;line-height:1.35;font-variant-numeric:tabular-nums}
.es h4{margin:0;font-size:3cqw;line-height:1.15;font-weight:720;font-stretch:110%;letter-spacing:-.02em}
.es .hoja{background:#fff;border-radius:1.6cqw;padding:2.6cqw 2.8cqw;box-shadow:0 .7cqw 0 #dfe5ff}
.es .cab{display:flex;flex-wrap:nowrap;justify-content:space-between;align-items:center;gap:2cqw;margin:0 0 1.6cqw}
.es .chapa{border-radius:9cqw;padding:.45cqw 1.3cqw;flex:none;background:#e6ebff;color:#2038c0;font-weight:660;font-size:1.75cqw;white-space:nowrap}
.es .chapa.va{background:#f0a55c;color:#000b45}.es .chapa.ok{background:#dcf6e6;color:#0b6534}
.es .f{display:flex;justify-content:space-between;gap:2cqw;padding:1.25cqw 0;border-top:.15cqw solid #e2e7f6}.es .f b{font-weight:720;white-space:nowrap}.es h4{white-space:nowrap}
.es .btn{margin-top:1.4cqw;background:#3452ef;color:#fff;border-radius:1cqw;padding:1.5cqw 2cqw;text-align:center;font-weight:680}.es .btn.ok{background:#0b7a40}
.es .niv{height:1.3cqw;border-radius:1cqw;background:#dfe5ff;overflow:hidden;position:relative}.es .niv i{display:block;height:100%;background:#3452ef;transform-origin:left}.es .niv.baja i{background:#c2701f}
.es .gris{color:#4d5784}
@container (max-width:560px){.es{font-size:3.6cqw;padding:3cqh 4cqw;gap:3cqw;align-content:center}.es h4{font-size:4.8cqw}.es .chapa{font-size:3.1cqw}.es .niv{height:2cqw}}`;
