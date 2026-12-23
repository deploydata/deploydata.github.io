import { tramo, parejo, lim, estilo } from './base.js?v=4ab938fb06';
export const duracion = 13;
const P = [['Obra Los Tilos', '40 bolsas', 150, 78], ['Ferretería Paz', '6 cajas', 268, 150], ['Corralón Norte', '2 pallets', 356, 62]], RUTA = 'M40 196H150V78H268V150H356V62', LLEGA = [5.2, 7.7, 10.2];
export function montar(el) {
  el.innerHTML = `<style>${estilo}
  .rr{grid-template-columns:1fr 1.08fr}.rr .pa{display:grid;grid-template-columns:auto 1fr auto;gap:0 1.6cqw;align-items:center;padding:1.3cqw 0;border-top:.15cqw solid #e2e7f6}
  .rr .pa u{text-decoration:none;width:3.6cqw;height:3.6cqw;border-radius:.8cqw;display:grid;place-items:center;font-weight:720;background:#e6ebff;color:#2038c0}.rr .pa.ok u{background:#0b7a40;color:#fff}.rr .pa b{display:block;font-weight:680;line-height:1.2}.rr .pa span{color:#4d5784}
  .rr svg{width:100%;display:block;border-radius:1.6cqw;background:#dfe5ff}
  @container (max-width:560px){.rr{grid-template-columns:1fr}.rr .pa{padding:.8cqw 0}.rr .pa u{width:6cqw;height:6cqw}.rr svg{height:43cqh}.rr .cab{margin-bottom:.8cqw}}
  </style><div class="es rr"><div class="hoja"><div class="cab"><h4>Reparto norte</h4><span class="chapa" data-e></span></div>${P.map(([n, c], i) => `<div class="pa" data-p><u>${i + 1}</u><b>${n}</b><span data-c>${c}</span></div>`).join('')}<div class="f"><span class="gris">Camión 3, Luis</span><b data-r></b></div></div>
  <svg viewBox="0 0 400 236" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><g fill="#c9d3ff"><rect x="20" y="20" width="110" height="78" rx="6"/><rect x="20" y="118" width="110" height="58" rx="6"/><rect x="170" y="20" width="78" height="38" rx="6"/><rect x="170" y="98" width="78" height="118" rx="6"/><rect x="288" y="20" width="48" height="110" rx="6"/><rect x="288" y="170" width="92" height="46" rx="6"/></g>
  <path d="${RUTA}" fill="none" stroke="#fff" stroke-width="16" stroke-linejoin="round" stroke-linecap="round"/><path data-l d="${RUTA}" fill="none" stroke="#3452ef" stroke-width="6" stroke-linejoin="round" stroke-linecap="round"/><rect x="24" y="180" width="32" height="32" rx="6" fill="#000b45"/>
  ${P.map(([, , x, y], i) => `<g data-m transform="translate(${x} ${y})"><circle r="13" fill="#fff" stroke="#000b45" stroke-width="4"/><text text-anchor="middle" y="5.500" font-size="15" font-weight="720" fill="#000b45">${i + 1}</text></g>`).join('')}
  <g data-v><rect x="-13" y="-11" width="26" height="22" rx="4" fill="#f0a55c" stroke="#fff" stroke-width="3"/><rect x="-2.500" y="-9.500" width="5" height="9" fill="#a85f1c"/></g></svg></div>`;
  const q = s => el.querySelector(s), l = q('[data-l]'), v = q('[data-v]'), pa = [...el.querySelectorAll('[data-p]')], ma = [...el.querySelectorAll('[data-m]')], L = l.getTotalLength(), en = [110 + 118, 110 + 118 + 118 + 72, L];
  l.style.strokeDasharray = L;
  return { ir(t) {
    pa.forEach((p, i) => { const k = tramo(t, .4 + i * .6, 1.1 + i * .6), ok = t > LLEGA[i]; p.style.opacity = lim(k * 2); p.style.transform = `translateX(${(1 - k) * -4}cqw)`; p.classList.toggle('ok', ok); p.querySelector('[data-c]').textContent = ok ? 'Entregado' : P[i][1]; });
    ma.forEach((m, i) => { const ok = t > LLEGA[i], c = m.firstChild; m.style.opacity = tramo(t, .6 + i * .6, 1 + i * .6); c.setAttribute('fill', ok ? '#0b7a40' : '#fff'); m.lastChild.setAttribute('fill', ok ? '#fff' : '#000b45'); });
    l.style.strokeDashoffset = L * (1 - tramo(t, 2.4, 3.6));
    let s = 0; [[3.8, 5.1], [6, 7.6], [8.500, 10.1]].forEach(([a, b], i) => { const k = parejo(t, a, b), d = i ? en[i - 1] : 0; if (k > 0) s = d + (en[i] - d) * k * k * (3 - 2 * k); });
    const p = l.getPointAtLength(s); v.setAttribute('transform', `translate(${p.x} ${p.y})`); v.style.opacity = tramo(t, 3.2, 3.6);
    const n = LLEGA.filter(x => t > x).length, e = q('[data-e]'); e.textContent = t < 3.7 ? 'Armando' : n < 3 ? 'En camino' : 'Completo'; e.className = 'chapa ' + (t < 3.7 ? '' : n < 3 ? 'va' : 'ok'); q('[data-r]').textContent = `${n} de 3`;
  }, destruir() { el.replaceChildren(); } };
}
