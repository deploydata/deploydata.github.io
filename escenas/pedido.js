// Escena de ejemplo. Copiá este archivo para hacer las tuyas.
// Contrato: exportar `duracion` (segundos) y `montar(el)`, que devuelve { ir(t), destruir() }.
// ir(t) dibuja el instante t. Al no depender del reloj, la escena se puede pausar y rebobinar.
export const duracion = 13;

const tramo = (t, a, b) => { const k = Math.min(1, Math.max(0, (t - a) / (b - a))); return 1 - Math.pow(1 - k, 3); };
const escribir = (txt, t, a, porSeg = 16) => txt.slice(0, Math.max(0, Math.floor((t - a) * porSeg)));
const pesos = n => '$ ' + n.toLocaleString('es-AR', { maximumFractionDigits: 0 });

export function montar(el) {
  el.innerHTML = `
  <style>
    .ep{background:#f6f7fb;font-size:2.35cqw;line-height:1.35;display:grid;grid-template-columns:58% 1fr;gap:3.4cqw;padding:5cqh 4cqw;height:100%;align-items:center}
    .ep .hoja{background:#fff;border-radius:1.6cqw;padding:3cqw;box-shadow:0 1cqw 3cqw -1.5cqw #0a145040;position:relative}
    .ep h4{margin:0 0 2cqw;font-size:3.5cqw;font-weight:720;font-stretch:110%;letter-spacing:-.02em}
    .ep .c{border:.2cqw solid #cfd6ee;border-radius:1cqw;padding:1.2cqw 1.6cqw;margin-bottom:1.4cqw;min-height:6.1cqw}
    .ep .c.on{border-color:#3452ef;box-shadow:0 0 0 .5cqw #3452ef22}
    .ep .c.on::after{content:"";display:inline-block;width:.25cqw;height:2.4cqw;background:#3452ef;vertical-align:-.4cqw;margin-left:.2cqw}
    .ep .f{display:flex;justify-content:space-between;padding:1.4cqw 0;border-top:.15cqw solid #e2e7f6;font-variant-numeric:tabular-nums}
    .ep .tot{font-weight:760;font-size:2.9cqw}
    .ep .ok{margin-top:1.4cqw;background:#3452ef;color:#fff;border-radius:1cqw;padding:1.5cqw;text-align:center;font-weight:680}
    .ep .lado{display:grid;gap:1.7cqw}
    .ep .av{background:#fff;border-radius:1.4cqw;padding:1.7cqw 2.1cqw;position:relative}
    .ep .av b{display:block;font-weight:680;font-size:2.3cqw}.ep .av span{color:#4d5784;font-variant-numeric:tabular-nums}
    .ep .av::before{content:"";position:absolute;left:-3.4cqw;top:50%;height:.45cqw;width:calc(3.4cqw*var(--k,0));background:#f0a55c}
    .ep .av i{position:absolute;right:1.8cqw;top:1.9cqw;width:2.2cqw;height:2cqw;border-radius:.3cqw;background:#f0a55c;transform:scale(var(--k,0))}
    @container (max-width:560px){.ep{grid-template-columns:1fr;font-size:3.5cqw;gap:3cqw;padding:3cqw;align-content:center}.ep h4{font-size:4.4cqw}.ep .c{padding:1cqw 2cqw;min-height:0}.ep .lado{grid-template-columns:1fr 1fr}.ep .av b{font-size:3.4cqw}.ep .av::before{display:none}.ep .tot{font-size:3.8cqw}}
  </style>
  <div class="ep"><div class="hoja"><h4>Nuevo pedido</h4><div class="c" data-a></div><div class="c" data-b></div>
    <div class="f"><span>Lista mayorista × <span data-n>0</span></span><span>$ 9.800 c/u</span></div>
    <div class="f tot"><span>Total</span><span data-t></span></div><div class="ok" data-ok>Confirmar pedido</div></div>
    <div class="lado">${[['Depósito', 's'], ['Reposición', 'p'], ['Entregas', 'r'], ['Cuenta corriente', 'c']].map(([n, k]) => `<div class="av" data-av><i></i><b>${n}</b><span data-${k}></span></div>`).join('')}</div></div>`;
  const q = s => el.querySelector(s), av = [...el.querySelectorAll('[data-av]')];
  return {
    ir(t) {
      q('[data-a]').textContent = escribir('Obra Los Tilos', t, .5) || (t < .5 ? 'Cliente' : '');
      q('[data-b]').textContent = escribir('Cemento, bolsa de 50 kg', t, 2.4) || (t < 2.4 ? 'Producto' : '');
      q('[data-a]').classList.toggle('on', t > .4 && t < 2.2); q('[data-b]').classList.toggle('on', t > 2.3 && t < 4);
      const n = Math.round(120 * tramo(t, 4, 5.4)); q('[data-n]').textContent = n; q('[data-t]').textContent = pesos(n * 9800);
      const ok = q('[data-ok]'); ok.style.transform = `scale(${1 - .05 * Math.max(0, 1 - Math.abs(t - 6.3) * 5)})`; ok.textContent = t > 6.4 ? 'Venta VTA-2318 confirmada' : 'Confirmar pedido'; ok.style.background = t > 6.4 ? '#0b7a40' : '';
      const k = av.map((_, i) => tramo(t, 6.9 + i * .9, 7.7 + i * .9)); av.forEach((a, i) => a.style.setProperty('--k', k[i]));
      q('[data-s]').textContent = `Cemento: ${401 - Math.round(120 * k[0])} bolsas`;
      q('[data-p]').textContent = k[1] > .1 ? 'Pedir 39 bolsas' : 'Nada para pedir';
      q('[data-r]').textContent = k[2] > .1 ? '120 bolsas por entregar' : 'Sin pendientes';
      q('[data-c]').textContent = 'Saldo: ' + pesos(964000 + 1176000 * k[3]);
    },
    destruir() { el.replaceChildren(); },
  };
}
