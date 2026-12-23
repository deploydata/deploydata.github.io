import { tramo, lim, pesos, toque, estilo } from './base.js?v=4ab938fb06';
export const duracion = 12;
const M = [['02/12', 'Venta VTA-2260', 964000], ['15/12', 'Venta VTA-2318', 1176000], ['23/12', 'Transferencia', -1500000]], LIMITE = 3000000, CUANDO = [.6, 2, 7.2];
export function montar(el) {
  el.innerHTML = `<style>${estilo}
  .co{grid-template-columns:1fr 1.08fr}.co .gr{font-size:5cqw;font-weight:760;font-stretch:112%;letter-spacing:-.03em;line-height:1.1;margin:.4cqw 0 1.4cqw}
  .co .m{display:grid;grid-template-columns:auto 1fr auto;gap:0 2cqw;padding:1.35cqw 1cqw;border-top:.15cqw solid #e2e7f6}.co .m.pago{background:#e4f7eb;border-radius:.8cqw;border-color:transparent}.co .rec{margin-top:1.4cqw;border:.25cqw dashed #a85f1c;border-radius:1cqw;padding:1.3cqw 1.8cqw;background:#fff0de;display:flex;justify-content:space-between;gap:2cqw;font-weight:660}
  @container (max-width:560px){.co{grid-template-columns:1fr}.co .gr{font-size:8cqw}.co .m{padding:1.2cqw .6cqw}.co .hoja{padding-block:2.2cqw}}
  </style><div class="es co"><div class="hoja"><div class="cab"><h4>Obra Los Tilos</h4><span class="chapa" data-e></span></div><span class="gris">Saldo</span><div class="gr" data-s></div><div class="niv"><i></i></div><div class="f" style="border:0"><span class="gris">Disponible</span><b data-d></b></div><div class="btn" data-b></div></div>
  <div class="hoja"><h4 style="margin-bottom:1.4cqw">Movimientos</h4>${M.map(([f, n, v], i) => `<div class="m${i > 1 ? ' pago' : ''}" data-m><span class="gris">${f}</span><span>${n}</span><b>${v < 0 ? '− ' : ''}${pesos(Math.abs(v))}</b></div>`).join('')}<div class="rec" data-r><span>Recibo enviado por WhatsApp</span><span>Hoy</span></div></div></div>`;
  const q = s => el.querySelector(s), ms = [...el.querySelectorAll('[data-m]')];
  return { ir(t) {
    const s = M.reduce((a, [, , v], i) => a + v * tramo(t, CUANDO[i], CUANDO[i] + 1.1), 0);
    ms.forEach((m, i) => { const k = tramo(t, CUANDO[i], CUANDO[i] + .6); m.style.opacity = lim(k * 2); m.style.transform = `translateY(${(1 - k) * 2.500}cqw)`; });
    q('[data-s]').textContent = pesos(s); q('[data-d]').textContent = pesos(LIMITE - s); q('.niv i').style.transform = `scaleX(${s / LIMITE})`; q('.niv').classList.toggle('baja', s > LIMITE * .6);
    const e = q('[data-e]'), avisa = t > 3.8 && t < 7.4; e.textContent = t < 3.8 ? 'Al día' : avisa ? 'Vence hoy' : 'Al día'; e.className = 'chapa ' + (avisa ? 'va' : 'ok');
    const b = q('[data-b]'); b.textContent = t > 6.900 ? 'Pago registrado' : 'Registrar un pago'; b.classList.toggle('ok', t > 6.9); b.style.transform = `scale(${toque(t, 6.8)})`;
    const k = tramo(t, 8.8, 9.5), r = q('[data-r]'); r.style.opacity = lim(k * 2); r.style.transform = `scale(${.92 + .08 * k})`;
  }, destruir() { el.replaceChildren(); } };
}
