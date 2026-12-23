import { tramo, lim, num, toque, estilo } from './base.js?v=4ab938fb06';
export const duracion = 12;
const P = [['Cemento 50 kg', 401, 281, 320], ['Hierro del 8', 190, 140, 90], ['Ladrillo hueco 12', 6100, 5200, 3000], ['Cal 25 kg', 118, 96, 80]];
export function montar(el) {
  el.innerHTML = `<style>${estilo}
  .rp{grid-template-columns:1.35fr 1fr}
  .rp .p{padding:1.15cqw 1.2cqw;border-radius:1cqw;display:grid;grid-template-columns:1fr auto;gap:.6cqw 2cqw}.rp .p .niv{grid-column:1/-1;overflow:visible}.rp .p .niv i{border-radius:1cqw}
  .rp .p .niv::after{content:"";position:absolute;left:calc(var(--m)*100%);top:-.5cqw;bottom:-.5cqw;width:.35cqw;background:#0a1450}
  .rp .p.falta{background:#fff0de}.rp .oc{transform-origin:50% 100%}
  @container (max-width:560px){.rp{grid-template-columns:1fr}.rp .p{padding:1cqw}.rp .oc h4,.rp .largo{display:none}}
  </style><div class="es rp"><div class="hoja"><div class="cab"><h4>Stock mínimo</h4><span class="chapa" data-e></span></div>${P.map(([n, , , m], i) => `<div class="p" data-p style="--m:${m / P[i][1] * .86}"><span>${n}</span><b data-n></b><div class="niv"><i></i></div></div>`).join('')}</div>
  <div class="hoja oc" data-oc><div class="cab"><h4>Compra</h4><span class="chapa" data-oe></span></div><div class="f"><span>Cemento 50 kg</span><b data-c></b></div><div class="f largo"><span>Proveedor</span><b>Cementera del Sur</b></div><div class="f largo"><span>Destino</span><b>Depósito central</b></div><div class="btn" data-b></div></div></div>`;
  const q = s => el.querySelector(s), fs = [...el.querySelectorAll('[data-p]')];
  return { ir(t) {
    const venta = tramo(t, .8, 3.6), llega = tramo(t, 9.2, 10.6), baja = t > 3 && t < 10.6;
    fs.forEach((f, i) => { const [, a, b, m] = P[i], n = a + (b - a) * venta + (i ? 0 : 39 * llega); f.querySelector('[data-n]').textContent = num(n); f.querySelector('i').style.transform = `scaleX(${n / a * .86})`; f.classList.toggle('falta', !i && baja); f.querySelector('.niv').classList.toggle('baja', n < m - .5); });
    const e = q('[data-e]'); e.textContent = t < 3 ? 'Se está vendiendo' : baja ? 'Falta 1 producto' : 'Todo cubierto'; e.className = 'chapa ' + (t < 3 ? '' : baja ? 'va' : 'ok');
    const k = tramo(t, 4, 4.8), o = q('[data-oc]'); o.style.opacity = lim(k * 2); o.style.transform = `translateY(${(1 - k) * 5}cqw)`;
    q('[data-c]').textContent = num(39 * tramo(t, 4.8, 5.8)) + ' bolsas'; const oe = q('[data-oe]'); oe.textContent = t < 6.8 ? 'Sugerida' : t < 9.2 ? 'Enviada' : 'Recibida'; oe.className = 'chapa ' + (t < 6.8 ? 'va' : t < 9.2 ? '' : 'ok');
    const b = q('[data-b]'); b.textContent = t < 6.8 ? 'Generar la compra' : t < 9.2 ? 'Esperando mercadería' : 'Ingresó al depósito'; b.classList.toggle('ok', t >= 9.2); b.style.transform = `scale(${toque(t, 6.7)})`;
  }, destruir() { el.replaceChildren(); } };
}
