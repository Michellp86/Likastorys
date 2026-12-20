/* Likastorys — app de figurinhas para Stories. Tudo roda no navegador; dados ficam no localStorage. */
{
const $ = s => document.querySelector(s);
const $$ = s => [...document.querySelectorAll(s)];
const LS = {
  get(k, d) { try { const v = localStorage.getItem('lk_' + k); return v ? JSON.parse(v) : d; } catch (e) { return d; } },
  set(k, v) { try { localStorage.setItem('lk_' + k, JSON.stringify(v)); } catch (e) {} }
};
const esc = t => String(t).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const toastEl = $('#toast');
let toastT = 0;
function toast(msg) { toastEl.textContent = msg; toastEl.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => toastEl.classList.remove('on'), 2600); }

/* ---------- ícones (grade 24x24) ---------- */
const ICONS = {
  home: 'M3 11L12 3l9 8v10h-7v-6h-4v6H3z',
  key: 'M7 7a5 5 0 110 10A5 5 0 017 7zm0 3.2a1.8 1.8 0 100 3.6 1.8 1.8 0 000-3.6zM11 11h11v3h-2v3h-3v-3h-6z',
  heart: 'M12 21C5 15.5 2 12.3 2 8.5A5 5 0 0112 6a5 5 0 0110 2.5c0 3.8-3 7-10 12.5z',
  star: 'M12 2l3 7 7 .5-5.5 4.5 2 7L12 17l-6.5 4 2-7L2 9.5 9 9z',
  fire: 'M12 2c1 4 6 6 6 12a6 6 0 01-12 0c0-4 3-5 3-9 2 2 2 4 3 5 1-3 0-6 0-8z',
  arrow: 'M12 3l8 8h-5v10H9V11H4z',
  pin: 'M12 22C7 15.5 5 12.3 5 9a7 7 0 0114 0c0 3.3-2 6.5-7 13zm0-15.5a2.5 2.5 0 100 5 2.5 2.5 0 000-5z',
  check: 'M9.5 16.2L4.8 11.5 2.7 13.6l6.8 6.8L21.3 8.6l-2.1-2.1z',
  bag: 'M5 8h14l-1 13H6zm4 0V6.5a3 3 0 016 0V8h-1.8V6.5a1.2 1.2 0 00-2.4 0V8z',
  clock: 'M12 2a10 10 0 110 20 10 10 0 010-20zm-1 4v6.6l5 3 1-1.7-4-2.4V6z',
  chat: 'M3 4h18v12H10l-5 4.5V16H3z',
  sparkle: 'M12 1l2.2 8.8L23 12l-8.8 2.2L12 23l-2.2-8.8L1 12l8.8-2.2z',
  bell: 'M12 2a2 2 0 012 2.2A7 7 0 0119 11v5l2 2v1H3v-1l2-2v-5a7 7 0 015-6.8A2 2 0 0112 2zm-2.5 18h5a2.5 2.5 0 01-5 0z',
  gift: 'M3 9h18v4H3zm1 5h7v7H4zm9 0h7v7h-7zM11 9h2v12h-2zM12 8C10 4 6 4 6.5 6.5S10 8 12 8zm0 0c2-4 6-4 5.5-1.5S14 8 12 8z',
  cup: 'M4 7h13v5a6 6 0 01-6 6h-1a6 6 0 01-6-6zm13 1h1.5a2.5 2.5 0 010 5H17v-2h1.5a.5.5 0 000-1H17zM3 20h16v2H3z',
  bolt: 'M13 2L4 14h6l-1 8 9-12h-6z'
};
const P2 = {};
const path2 = n => P2[n] || (P2[n] = new Path2D(ICONS[n]));
const svgIcon = n => `<svg viewBox="0 0 24 24" aria-hidden="true"><path fill-rule="evenodd" d="${ICONS[n]}"/></svg>`;

/* ---------- paletas e fontes ---------- */
const PAL = {
  rosa: ['#ff2d6f', '#ffffff', '#ffd23f'], sol: ['#ffd23f', '#15121a', '#ff2d6f'], noite: ['#15121a', '#ffffff', '#ffd23f'],
  branco: ['#ffffff', '#15121a', '#ff2d6f'], menta: ['#19c39b', '#ffffff', '#0b3a31'], ceu: ['#2f7bff', '#ffffff', '#ffd23f'],
  laranja: ['#ff7a1a', '#ffffff', '#15121a'], lilas: ['#c9b6ff', '#1d1240', '#ff2d6f'], areia: ['#f3e3c3', '#3b2a14', '#d9412b'],
  vermelho: ['#e8202a', '#ffffff', '#ffd23f'], verde: ['#0f5c46', '#ffffff', '#b8f36b'], bebe: ['#ffd9e4', '#7a1238', '#ff2d6f']
};
const FONTS = {
  forte: { n: 'Forte', f: 'Unbounded', w: 800, k: .86 },
  limpa: { n: 'Limpa', f: 'Inter', w: 800, k: 1 },
  escrita: { n: 'Escrita', f: 'Caveat', w: 700, k: 1.32 },
  elegante: { n: 'Elegante', f: '"DM Serif Display"', w: 400, k: 1.05 }
};
const font = (s, size) => { const F = FONTS[s.font] || FONTS.forte; return `${F.w} ${Math.round(size * F.k)}px ${F.f}, system-ui, sans-serif`; };
const M = document.createElement('canvas').getContext('2d');
const tw = (s, size, t) => { if (!t) return 0; M.font = font(s, size); return M.measureText(t).width; };
function shade(hex, a) {
  const n = parseInt(hex.slice(1), 16); let r = n >> 16, g = n >> 8 & 255, b = n & 255;
  const f = v => Math.max(0, Math.min(255, Math.round(a < 0 ? v * (1 + a) : v + (255 - v) * a)));
  return '#' + [f(r), f(g), f(b)].map(v => v.toString(16).padStart(2, '0')).join('');
}
function contrast(hex) { const n = parseInt(hex.slice(1), 16); const l = (.299 * (n >> 16) + .587 * (n >> 8 & 255) + .114 * (n & 255)); return l > 160 ? '#15121a' : '#ffffff'; }
function rr(c, x, y, w, h, r) { r = Math.min(r, h / 2, w / 2); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }
function icon(c, n, x, y, sz, col) { if (!ICONS[n]) return; c.save(); c.translate(x, y); c.scale(sz / 24, sz / 24); c.fillStyle = col; c.fill(path2(n), 'evenodd'); c.restore(); }
function txt(c, s, t, size, x, y, col, al = 'left', alpha = 1) { if (!t) return; c.save(); c.font = font(s, size); c.fillStyle = col; c.globalAlpha = alpha; c.textAlign = al; c.textBaseline = 'middle'; c.fillText(t, x, y); c.restore(); }

/* ---------- modelos de figurinha ---------- */
const ST = {
  pilula: { n: 'Pílula', lay(s) {
    const z = 54, ic = s.ico ? z + 16 : 0, w = tw(s, z, s.t1) + 76 + ic, h = 112;
    return { w, h, path: c => rr(c, 0, 0, w, h, h / 2), draw: c => { if (s.ico) icon(c, s.ico, 36, (h - z) / 2, z, s.ac); txt(c, s, s.t1, z, 38 + ic, h / 2 + 2, s.fg); } };
  } },
  etiqueta: { n: 'Preço', lay(s) {
    const a = 30, b = 58, top = s.t2 ? s.t1 : '', big = s.t2 || s.t1;
    const w = 76 + Math.max(tw(s, a, top), tw(s, b, big)) + 40, h = top ? 164 : 120;
    return { w, h, rule: 'evenodd',
      path: c => { c.moveTo(50, 0); c.lineTo(w - 22, 0); c.arcTo(w, 0, w, 22, 22); c.lineTo(w, h - 22); c.arcTo(w, h, w - 22, h, 22); c.lineTo(50, h); c.lineTo(0, h / 2); c.closePath(); c.moveTo(44, h / 2); c.arc(33, h / 2, 11, 0, Math.PI * 2); },
      draw: c => { if (top) txt(c, s, top, a, 74, 46, s.fg, 'left', .85); txt(c, s, big, b, 74, top ? 110 : h / 2 + 2, s.fg); } };
  } },
  balao: { n: 'Balão', lay(s) {
    const a = 50, b = 30, w = Math.max(tw(s, a, s.t1), tw(s, b, s.t2)) + 84, bh = s.t2 ? 154 : 112, h = bh + 36;
    return { w, h,
      path: c => { rr(c, 0, 0, w, bh, 36); c.moveTo(56, bh - 4); c.lineTo(108, bh - 4); c.lineTo(38, h); c.closePath(); },
      draw: c => { if (s.t2) { txt(c, s, s.t1, a, w / 2, 58, s.fg, 'center'); txt(c, s, s.t2, b, w / 2, 110, s.fg, 'center', .85); } else txt(c, s, s.t1, a, w / 2, bh / 2 + 2, s.fg, 'center'); } };
  } },
  carimbo: { n: 'Carimbo', lay(s) {
    const a = 44, b = 24, D = Math.max(240, tw(s, a, s.t1) + 96, tw(s, b, s.t2) + 120), r = D / 2;
    return { w: D, h: D,
      path: c => { c.moveTo(D, r); c.arc(r, r, r, 0, Math.PI * 2); },
      draw: c => {
        c.strokeStyle = s.fg; c.lineWidth = 4; c.beginPath(); c.arc(r, r, r - 14, 0, Math.PI * 2); c.stroke();
        c.setLineDash([1, 10]); c.lineCap = 'round'; c.lineWidth = 5; c.beginPath(); c.arc(r, r, r - 27, 0, Math.PI * 2); c.stroke(); c.setLineDash([]);
        icon(c, 'star', r - 13, 38, 26, s.ac);
        txt(c, s, s.t1, a, r, s.t2 ? r - 6 : r + 4, s.fg, 'center'); txt(c, s, s.t2, b, r, r + 40, s.fg, 'center');
      } };
  } },
  faixa: { n: 'Faixa', lay(s) {
    const a = 44, mw = tw(s, a, s.t1) + 90, t = 48, W = mw + 2 * t, H = 122;
    const tails = c => { c.moveTo(0, 22); c.lineTo(t + 20, 22); c.lineTo(t + 20, H); c.lineTo(0, H); c.lineTo(24, 72); c.closePath(); c.moveTo(W, 22); c.lineTo(W - 24, 72); c.lineTo(W, H); c.lineTo(W - t - 20, H); c.lineTo(W - t - 20, 22); c.closePath(); };
    return { w: W, h: H,
      path: c => { c.rect(t, 0, mw, 100); tails(c); },
      draw: c => {
        c.fillStyle = shade(s.bg, -.22); c.beginPath(); tails(c); c.fill();
        c.fillStyle = shade(s.bg, -.45); c.beginPath(); c.moveTo(t, 100); c.lineTo(t + 20, 100); c.lineTo(t + 20, H); c.closePath(); c.moveTo(W - t, 100); c.lineTo(W - t - 20, H); c.lineTo(W - t - 20, 100); c.closePath(); c.fill();
        c.fillStyle = s.bg; c.fillRect(t, 0, mw, 100);
        txt(c, s, s.t1, a, W / 2, 52, s.fg, 'center');
      } };
  } },
  botao: { n: 'Botão', lay(s) {
    const a = 44, w = tw(s, a, s.t1) + 60 + 96, h = 108, cx = w - 52, cy = h / 2;
    return { w, h, path: c => rr(c, 0, 0, w, h, 30),
      draw: c => {
        c.fillStyle = 'rgba(255,255,255,.18)'; c.beginPath(); rr(c, 7, 7, w - 14, h / 2 - 7, 24); c.fill();
        txt(c, s, s.t1, a, 34, h / 2 + 2, s.fg);
        c.fillStyle = s.ac; c.beginPath(); c.arc(cx, cy, 34, 0, Math.PI * 2); c.fill();
        icon(c, s.ico || 'arrow', cx - 19, cy - 19, 38, contrast(s.ac));
      } };
  } },
  contador: { n: 'Contador', lay(s) {
    const a = 28, b = 68, big = s.t2 || s.t1, lab = s.t2 ? s.t1 : '';
    const bw = tw(s, b, big) + 56, w = Math.max(tw(s, a, lab) + 64, bw + 44, 240), h = lab ? 214 : 156, by = lab ? 78 : 24, bh = 108;
    return { w, h, path: c => rr(c, 0, 0, w, h, 32),
      draw: c => {
        txt(c, s, lab, a, w / 2, 44, s.fg, 'center');
        c.fillStyle = s.ac; c.beginPath(); rr(c, (w - bw) / 2, by, bw, bh, 22); c.fill();
        txt(c, s, big, b, w / 2, by + bh / 2 + 3, contrast(s.ac), 'center');
      } };
  } },
  selo: { n: 'Selo', lay(s) {
    const a = 40, b = 24, R = Math.max(132, tw(s, a, s.t1) / 2 + 60, tw(s, b, s.t2) / 2 + 64);
    return { w: 2 * R, h: 2 * R,
      path: c => { const n = 20; for (let i = 0; i < n * 2; i++) { const r = i % 2 ? R * .86 : R, t = i * Math.PI / n - Math.PI / 2; const x = R + r * Math.cos(t), y = R + r * Math.sin(t); i ? c.lineTo(x, y) : c.moveTo(x, y); } c.closePath(); },
      draw: c => { txt(c, s, s.t1, a, R, s.t2 ? R - 14 : R + 2, s.fg, 'center'); txt(c, s, s.t2, b, R, R + 30, s.fg, 'center', .9); } };
  } },
  nota: { n: 'Bilhete', lay(s) {
    const a = 50, b = 32, S = Math.max(250, tw(s, a, s.t1) + 72, tw(s, b, s.t2) + 72), w = S, h = S * .8 + 18;
    const cy = 18 + (h - 18) / 2;
    return { w, h, path: c => c.rect(0, 18, w, h - 18),
      draw: c => {
        c.save(); c.translate(w / 2, 20); c.rotate(-.06); c.fillStyle = 'rgba(255,255,255,.6)'; c.fillRect(-58, -18, 116, 36); c.restore();
        txt(c, s, s.t1, a, w / 2, s.t2 ? cy - 20 : cy, s.fg, 'center'); txt(c, s, s.t2, b, w / 2, cy + 34, s.fg, 'center', .85);
      } };
  } },
  neon: { n: 'Neon', lay(s) {
    const a = 70, b = 28, w = Math.max(tw(s, a, s.t1), tw(s, b, s.t2)) + 90, h = s.t2 ? 184 : 136, y1 = s.t2 ? 70 : h / 2 + 2;
    return { w, h, path: c => rr(c, 0, 0, w, h, 30),
      draw: c => {
        c.strokeStyle = s.ac; c.globalAlpha = .55; c.lineWidth = 3; c.beginPath(); rr(c, 10, 10, w - 20, h - 20, 22); c.stroke(); c.globalAlpha = 1;
        c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round';
        c.save(); c.font = font(s, a); c.shadowColor = s.ac; c.shadowBlur = 24; c.strokeStyle = s.ac; c.lineWidth = 7; c.strokeText(s.t1, w / 2, y1); c.fillStyle = s.fg; c.fillText(s.t1, w / 2, y1); c.restore();
        if (s.t2) { c.save(); c.font = font(s, b); c.shadowColor = s.ac; c.shadowBlur = 10; c.fillStyle = s.ac; c.fillText(s.t2, w / 2, 140); c.restore(); }
      } };
  } }
};

/* desenha a figurinha num canvas transparente; k = escala */
function render(s, k = 1) {
  const L = (ST[s.st] || ST.pilula).lay(s), P = 72, a = (s.rot || 0) * Math.PI / 180;
  const rw = Math.abs(L.w * Math.cos(a)) + Math.abs(L.h * Math.sin(a)), rh = Math.abs(L.w * Math.sin(a)) + Math.abs(L.h * Math.cos(a));
  const cv = document.createElement('canvas');
  cv.width = Math.ceil((rw + P * 2) * k); cv.height = Math.ceil((rh + P * 2) * k);
  const c = cv.getContext('2d');
  c.scale(k, k); c.translate(rw / 2 + P, rh / 2 + P); c.rotate(a); c.translate(-L.w / 2, -L.h / 2);
  const shadow = () => { c.shadowColor = 'rgba(25,8,20,.38)'; c.shadowBlur = 22; c.shadowOffsetY = 10; };
  if (L.body) L.body(c, shadow);
  else {
    if (s.out) { c.save(); if (s.sh) shadow(); c.beginPath(); L.path(c); c.lineJoin = 'round'; c.lineWidth = 18; c.strokeStyle = '#fff'; c.stroke(); c.fillStyle = '#fff'; c.fill(L.rule || 'nonzero'); c.restore(); }
    c.save(); if (s.sh && !s.out) shadow(); if (s.gl) { c.shadowColor = s.ac; c.shadowBlur = 34; c.shadowOffsetY = 0; }
    c.beginPath(); L.path(c); c.fillStyle = s.bg; c.fill(L.rule || 'nonzero'); c.restore();
    c.save(); L.draw(c); c.restore();
  }
  if (s.gl) { c.save(); c.shadowColor = 'rgba(0,0,0,.25)'; c.shadowBlur = 6; icon(c, 'sparkle', L.w - 30, -16, 40, '#fff'); icon(c, 'sparkle', L.w + 4, 20, 20, '#fff'); c.restore(); }
  return cv;
}
const toBlob = cv => new Promise(r => cv.toBlob(r, 'image/png'));

/* ---------- biblioteca ---------- */
const NICHES = [['todas', 'Todas'], ['minhas', 'Minhas'], ['favoritas', 'Favoritas'], ['imoveis', 'Imóveis'], ['beleza', 'Beleza'], ['loja', 'Loja e moda'], ['comida', 'Comida'], ['fitness', 'Fitness'], ['geral', 'Engajamento']];
const D = (n, st, t1, t2, pal, fnt, ico, o = {}) => ({ n, st, t1, t2, bg: PAL[pal][0], fg: PAL[pal][1], ac: PAL[pal][2], font: fnt, ico, out: o.out ?? true, sh: o.sh ?? true, gl: !!o.gl, rot: o.rot ?? 0, pro: !!o.pro });
const PRESETS = [
  D('imoveis', 'faixa', 'Vendido!', '', 'vermelho', 'forte', '', { rot: -6 }),
  D('imoveis', 'pilula', 'Novidade no mercado', '', 'rosa', 'limpa', 'home'),
  D('imoveis', 'etiqueta', 'À venda', 'R$ 890 mil', 'noite', 'limpa', '', { gl: true }),
  D('imoveis', 'botao', 'Agende sua visita', '', 'ceu', 'limpa', 'arrow'),
  D('imoveis', 'carimbo', 'Aluga-se', 'pronto para morar', 'sol', 'forte', '', { rot: -8 }),
  D('imoveis', 'pilula', '3 quartos', '', 'branco', 'limpa', 'home', { pro: true }),
  D('imoveis', 'selo', 'Lançamento', 'na planta', 'laranja', 'forte', '', { pro: true }),
  D('imoveis', 'balao', 'Chave na mão!', 'parabéns aos novos donos', 'menta', 'limpa', ''),
  D('imoveis', 'pilula', 'Aceita financiamento', '', 'verde', 'limpa', 'check', { pro: true }),
  D('imoveis', 'nota', 'Vista para o mar', 'e 2 vagas', 'sol', 'escrita', '', { rot: 4 }),
  D('imoveis', 'contador', 'Visita aberta em', '3 dias', 'noite', 'forte', '', { pro: true }),
  D('imoveis', 'pilula', 'Perto do metrô', '', 'lilas', 'limpa', 'pin'),
  D('beleza', 'neon', 'Agenda aberta', 'chama no direct', 'noite', 'escrita', '', { gl: true }),
  D('beleza', 'pilula', 'Antes e depois', '', 'bebe', 'elegante', 'sparkle'),
  D('beleza', 'etiqueta', 'Promo de terça', '20% off', 'rosa', 'limpa', ''),
  D('beleza', 'balao', 'Últimos horários', 'para sábado', 'lilas', 'limpa', '', { pro: true }),
  D('beleza', 'faixa', 'Novo procedimento', '', 'noite', 'elegante', '', { pro: true }),
  D('beleza', 'nota', 'Unhas do dia', '', 'bebe', 'escrita', '', { rot: -4 }),
  D('loja', 'carimbo', 'Chegou!', 'coleção nova', 'rosa', 'forte', '', { rot: 8 }),
  D('loja', 'selo', 'Frete grátis', 'acima de R$ 199', 'sol', 'forte', ''),
  D('loja', 'pilula', 'Peça única', '', 'noite', 'limpa', 'star'),
  D('loja', 'faixa', 'Liquida 50%', '', 'vermelho', 'forte', '', { rot: -4, pro: true }),
  D('loja', 'botao', 'Link na bio', '', 'rosa', 'limpa', 'bag'),
  D('loja', 'balao', 'Últimas peças', 'corre que acaba', 'laranja', 'limpa', '', { pro: true }),
  D('loja', 'neon', 'Look do dia', '', 'noite', 'escrita', '', { gl: true }),
  D('comida', 'faixa', 'Saindo do forno', '', 'laranja', 'forte', ''),
  D('comida', 'etiqueta', 'Combo', 'R$ 39,90', 'areia', 'forte', ''),
  D('comida', 'botao', 'Peça já', '', 'vermelho', 'limpa', 'arrow'),
  D('comida', 'pilula', 'Delivery aberto', '', 'menta', 'limpa', 'clock'),
  D('comida', 'nota', 'Prato do dia', 'feijoada', 'areia', 'escrita', '', { rot: 3, pro: true }),
  D('comida', 'selo', 'Hoje tem!', '', 'sol', 'forte', '', { pro: true }),
  D('comida', 'pilula', 'Café fresquinho', '', 'areia', 'elegante', 'cup'),
  D('fitness', 'pilula', 'Treino feito', '', 'verde', 'forte', 'check'),
  D('fitness', 'neon', 'Bora treinar', '', 'noite', 'forte', '', { gl: true }),
  D('fitness', 'contador', 'Desafio', '30 dias', 'ceu', 'forte', ''),
  D('fitness', 'balao', 'Dica do dia', 'beba água!', 'menta', 'limpa', '', { pro: true }),
  D('fitness', 'pilula', 'Sem desculpas', '', 'laranja', 'forte', 'bolt', { pro: true }),
  D('geral', 'balao', 'Me conta aqui', '', 'branco', 'limpa', ''),
  D('geral', 'pilula', 'Salva esse story', '', 'sol', 'limpa', 'star'),
  D('geral', 'botao', 'Toque no link', '', 'noite', 'limpa', 'arrow'),
  D('geral', 'nota', 'Bom dia!', '', 'sol', 'escrita', '', { rot: -3 }),
  D('geral', 'faixa', 'Novidade', '', 'rosa', 'forte', ''),
  D('geral', 'contador', 'Faltam', '3 dias', 'rosa', 'forte', '', { pro: true }),
  D('geral', 'pilula', 'Bastidores', '', 'noite', 'limpa', 'fire'),
  D('geral', 'selo', 'Em breve', '', 'lilas', 'forte', '', { pro: true }),
  D('geral', 'neon', 'Obrigado!', 'por tudo', 'noite', 'escrita', '', { gl: true }),
  D('geral', 'pilula', 'Responde aí', '', 'ceu', 'limpa', 'chat'),
  D('geral', 'carimbo', 'Aprovado', 'pelos clientes', 'verde', 'forte', '', { rot: -10, pro: true })
].map((p, i) => ({ ...p, id: 'p' + i }));

const state = {
  niche: 'todas', q: '',
  favs: new Set(LS.get('favs', [])),
  mine: LS.get('mine', []),
  myNiche: LS.get('niche', '')
};
if (state.myNiche) state.niche = state.myNiche;
const thumbs = new Map();
const thumbKey = s => JSON.stringify([s.st, s.t1, s.t2, s.bg, s.fg, s.ac, s.font, s.ico, s.out, s.sh, s.gl, s.rot]);
function thumb(s) { const k = thumbKey(s); if (!thumbs.has(k)) thumbs.set(k, render(s, .5).toDataURL('image/png')); return thumbs.get(k); }
const allStickers = () => [...state.mine, ...PRESETS];
const byId = id => allStickers().find(s => s.id === id);
const norm = t => (t || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');

function listFor(niche, q) {
  let L;
  if (niche === 'minhas') L = state.mine;
  else if (niche === 'favoritas') L = allStickers().filter(s => state.favs.has(s.id));
  else if (niche === 'todas') L = [...state.mine, ...PRESETS.filter(p => !state.myNiche || p.n === state.myNiche), ...PRESETS.filter(p => state.myNiche && p.n !== state.myNiche)];
  else L = PRESETS.filter(p => p.n === niche);
  const nq = norm(q);
  return nq ? L.filter(s => norm(s.t1 + ' ' + s.t2).includes(nq)) : L;
}
function cardHTML(s, withStar = true) {
  const fav = state.favs.has(s.id);
  return `<div class="card-s" role="button" tabindex="0" data-id="${esc(s.id)}" aria-label="${esc(s.t1)}">
    ${s.pro ? '<span class="tag">Pro</span>' : ''}
    <img src="${thumb(s)}" alt="">
    ${withStar ? `<button class="star" data-star="${esc(s.id)}" aria-pressed="${fav}" aria-label="Favoritar">${'<svg viewBox="0 0 24 24"><path d="' + ICONS.star + '"/></svg>'}</button>` : ''}
  </div>`;
}
function drawNiches() {
  $('#niches').innerHTML = NICHES.map(([k, n]) => `<button class="chip" role="tab" data-niche="${k}" aria-pressed="${state.niche === k}">${n}</button>`).join('');
}
function drawGrid() {
  const L = listFor(state.niche, state.q);
  $('#grid').innerHTML = L.map(s => cardHTML(s)).join('');
  $('#empty').hidden = L.length > 0;
  $('#count').textContent = L.length ? `${L.length} figurinha${L.length > 1 ? 's' : ''}` : '';
}
$('#niches').addEventListener('click', e => { const b = e.target.closest('[data-niche]'); if (!b) return; state.niche = b.dataset.niche; drawNiches(); drawGrid(); });
$('#q').addEventListener('input', e => { state.q = e.target.value; drawGrid(); });
function toggleFav(id) {
  state.favs.has(id) ? state.favs.delete(id) : state.favs.add(id);
  LS.set('favs', [...state.favs]);
}
$('#grid').addEventListener('click', e => {
  const st = e.target.closest('[data-star]');
  if (st) { e.stopPropagation(); toggleFav(st.dataset.star); st.setAttribute('aria-pressed', state.favs.has(st.dataset.star)); if (state.niche === 'favoritas') drawGrid(); return; }
  const c = e.target.closest('[data-id]'); if (c) openSheet(c.dataset.id);
});
$('#grid').addEventListener('keydown', e => { if ((e.key === 'Enter' || e.key === ' ') && e.target.matches('.card-s')) { e.preventDefault(); openSheet(e.target.dataset.id); } });

/* ---------- modais ---------- */
function openModal(id) { const m = $('#' + id); m.hidden = false; const f = m.querySelector('.x'); f && f.focus(); }
function closeModal(m) { m.hidden = true; }
$$('.modal').forEach(m => m.addEventListener('click', e => { if (e.target === m || e.target.closest('[data-close]')) closeModal(m); }));
addEventListener('keydown', e => { if (e.key === 'Escape') $$('.modal').forEach(m => m.hidden || closeModal(m)); });
function info(title, text) { $('#dlg-title').textContent = title; $('#dlg-txt').textContent = text; openModal('dlg'); }

/* ---------- usar figurinha: compartilhar, copiar, salvar ---------- */
let DL = null; // capacidade de download quando roda dentro do Claude
try { if (window.claude && window.claude.use) window.claude.use('downloads').then(d => { DL = d; }).catch(() => {}); } catch (e) {}
const slug = t => norm(t).replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'figurinha';
async function saveBlob(blob, name) {
  if (DL) { try { await DL.save({ filename: name, data: blob }); return 'Imagem salva.'; } catch (e) { if (e && e.code === 'declined') return 'Salvamento cancelado.'; } }
  try {
    const url = URL.createObjectURL(blob); const a = document.createElement('a');
    a.href = url; a.download = name; document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 4000);
    return 'Imagem salva nos downloads.';
  } catch (e) { return 'Não deu para salvar aqui. Toque e segure a imagem para salvar.'; }
}
async function shareBlob(blob, name) {
  const file = new File([blob], name, { type: 'image/png' });
  if (navigator.canShare && navigator.canShare({ files: [file] })) {
    try { await navigator.share({ files: [file], title: 'Likastorys' }); return 'Escolha o Instagram na lista para usar no story.'; }
    catch (e) { if (e && e.name === 'AbortError') return ''; }
  }
  return null;
}
function copyBlob(blobP) {
  try {
    if (!window.ClipboardItem || !navigator.clipboard?.write) throw 0;
    return navigator.clipboard.write([new ClipboardItem({ 'image/png': blobP })]).then(() => 'Copiada! No story do Instagram, toque na tela e escolha Colar.');
  } catch (e) { return Promise.reject(e); }
}

let sheetS = null, sheetCv = null;
function openSheet(id) {
  const s = byId(id); if (!s) return;
  sheetS = s; sheetCv = render(s, 1);
  $('#sh-img').src = sheetCv.toDataURL('image/png');
  $('#sh-title').textContent = s.t1;
  $('#sh-status').textContent = '';
  $('#sh-fav').textContent = state.favs.has(s.id) ? 'Tirar dos favoritos' : 'Favoritar';
  $('#sh-del').hidden = !s.mine; $('#sh-fav').hidden = false;
  $('#sh-del').dataset.sure = ''; $('#sh-del').textContent = 'Apagar';
  openModal('sheet');
}
const say = t => { if (t) $('#sh-status').textContent = t; };
$('#sh-share').addEventListener('click', async () => {
  const blob = await toBlob(sheetCv); const name = slug(sheetS.t1) + '.png';
  const r = await shareBlob(blob, name);
  if (r !== null) return say(r);
  say('Este navegador não abre o Instagram direto. Use Copiar ou Salvar imagem e adicione pelo story.');
});
$('#sh-copy').addEventListener('click', () => {
  copyBlob(toBlob(sheetCv)).then(say).catch(() => say('Não deu para copiar aqui. Toque e segure a imagem e escolha Copiar.'));
});
$('#sh-save').addEventListener('click', async () => say(await saveBlob(await toBlob(sheetCv), slug(sheetS.t1) + '.png')));
$('#sh-edit').addEventListener('click', () => { loadDraft(sheetS); closeModal($('#sheet')); go('criar'); });
$('#sh-story').addEventListener('click', () => { addToStory(sheetS); closeModal($('#sheet')); go('story'); toast('Figurinha colocada no story.'); });
$('#sh-fav').addEventListener('click', () => { toggleFav(sheetS.id); $('#sh-fav').textContent = state.favs.has(sheetS.id) ? 'Tirar dos favoritos' : 'Favoritar'; drawGrid(); });
$('#sh-del').addEventListener('click', () => {
  if ($('#sh-del').dataset.sure !== '1') { $('#sh-del').dataset.sure = '1'; $('#sh-del').textContent = 'Toque de novo para apagar'; return; }
  state.mine = state.mine.filter(s => s.id !== sheetS.id); LS.set('mine', state.mine);
  $('#sh-del').dataset.sure = ''; $('#sh-del').textContent = 'Apagar';
  closeModal($('#sheet')); drawGrid(); toast('Figurinha apagada.');
});

/* ---------- editor ---------- */
const BLANK = { st: 'pilula', t1: 'Seu texto aqui', t2: '', bg: PAL.rosa[0], fg: PAL.rosa[1], ac: PAL.rosa[2], font: 'forte', ico: 'star', out: true, sh: true, gl: false, rot: 0 };
let draft = LS.get('draft', null) || { ...PRESETS[1] };
let hist = [];
function cleanDraft(s) { const { id, n, pro, mine, ...rest } = s; return { ...BLANK, ...rest }; }
draft = cleanDraft(draft);
function loadDraft(s) { hist.push(draft); draft = cleanDraft(s); drawEditor(); }
function setDraft(patch, push = true) { if (push) hist.push(draft); if (hist.length > 60) hist.shift(); draft = { ...draft, ...patch }; LS.set('draft', draft); drawPreview(); syncControls(); }
function drawPreview() { const cv = render(draft, 1); const img = new Image(); img.src = cv.toDataURL('image/png'); img.alt = 'Prévia da figurinha'; $('#e-prev').replaceChildren(img); }
function chipRow(el, items, cur, key) { el.innerHTML = items.map(([k, label]) => `<button class="chip" data-${key}="${k}" aria-pressed="${cur === k}" aria-label="${esc(typeof label === 'string' && label.startsWith('<') ? k : label)}">${label}</button>`).join(''); }
function syncControls() {
  chipRow($('#e-st'), Object.entries(ST).map(([k, v]) => [k, v.n]), draft.st, 'st');
  chipRow($('#e-font'), Object.entries(FONTS).map(([k, v]) => [k, v.n]), draft.font, 'font');
  chipRow($('#e-ico'), [['', 'Nenhum'], ...Object.keys(ICONS).map(k => [k, svgIcon(k)])], draft.ico, 'ico');
  $('#e-ico').firstElementChild.style.width = 'auto'; $('#e-ico').firstElementChild.style.padding = '0 14px';
  $('#e-pal').innerHTML = Object.entries(PAL).map(([k, p]) => `<button class="pal" data-pal="${k}" aria-label="Cores ${k}" aria-pressed="${draft.bg === p[0] && draft.fg === p[1]}"><span style="background:${p[0]}"></span><span style="background:${p[2]}"></span></button>`).join('');
  if (document.activeElement !== $('#e-t1')) $('#e-t1').value = draft.t1;
  if (document.activeElement !== $('#e-t2')) $('#e-t2').value = draft.t2;
  $('#e-bg').value = draft.bg; $('#e-fg').value = draft.fg; $('#e-ac').value = draft.ac;
  $('#e-out').checked = draft.out; $('#e-sh').checked = draft.sh; $('#e-gl').checked = draft.gl;
  $('#e-rot').value = draft.rot; $('#e-rotv').textContent = draft.rot + '°';
  $('#e-undo').disabled = !hist.length;
}
function drawEditor() { drawPreview(); syncControls(); }
$('#v-criar .controls').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  if (b.dataset.st !== undefined) setDraft({ st: b.dataset.st });
  else if (b.dataset.font !== undefined) setDraft({ font: b.dataset.font });
  else if (b.dataset.ico !== undefined) setDraft({ ico: b.dataset.ico });
  else if (b.dataset.pal) { const p = PAL[b.dataset.pal]; setDraft({ bg: p[0], fg: p[1], ac: p[2] }); }
});
let typingPushed = false;
['t1', 't2'].forEach(k => {
  const el = $('#e-' + k);
  el.addEventListener('focus', () => { typingPushed = false; });
  el.addEventListener('input', () => { setDraft({ [k]: el.value }, !typingPushed); typingPushed = true; });
});
['bg', 'fg', 'ac'].forEach(k => $('#e-' + k).addEventListener('input', e => setDraft({ [k]: e.target.value })));
['out', 'sh', 'gl'].forEach(k => $('#e-' + k).addEventListener('change', e => setDraft({ [k]: e.target.checked })));
$('#e-rot').addEventListener('input', e => setDraft({ rot: +e.target.value }));
$('#e-undo').addEventListener('click', () => { if (!hist.length) return; draft = hist.pop(); LS.set('draft', draft); drawEditor(); });
$('#e-new').addEventListener('click', () => loadDraft(BLANK));
$('#e-save').addEventListener('click', () => {
  if (!draft.t1.trim()) return toast('Escreva um texto principal.');
  const s = { ...draft, id: 'm' + Date.now(), n: 'minhas', mine: true };
  state.mine.unshift(s); LS.set('mine', state.mine); drawGrid();
  toast('Salva em Minhas figurinhas.');
});
$('#e-use').addEventListener('click', () => {
  const s = { ...draft, id: 'tmp', mine: false }; sheetS = s; sheetCv = render(s, 1);
  $('#sh-img').src = sheetCv.toDataURL('image/png'); $('#sh-title').textContent = s.t1 || 'Figurinha'; $('#sh-status').textContent = '';
  $('#sh-del').hidden = true; $('#sh-fav').hidden = true; openModal('sheet');
});
$('#e-tostory').addEventListener('click', () => { addToStory(draft); go('story'); toast('Figurinha colocada no story.'); });

/* ---------- montagem do story ---------- */
const SC = $('#sc'), sx = SC.getContext('2d');
const BGS = [
  ['rosa', ['#ff2d6f', '#ff9a3c']], ['sol', ['#ffd23f', '#ff7a1a']], ['mar', ['#2f7bff', '#19c39b']],
  ['noite', ['#15121a', '#3b1d33']], ['areia', ['#f3e3c3', '#e9b98a']], ['branco', ['#ffffff', '#f1e9ee']]
];
const story = { bg: LS.get('sbg', 'rosa'), photo: null, items: (LS.get('sitems', []) || []).map(it => ({ ...it, cv: null })), sel: -1 };
let drag = null;
const RK = 2; // figurinhas do story desenhadas em alta resolução
const itemCv = it => it.cv || (it.cv = render(it.s, RK));
function saveStory() { LS.set('sitems', story.items.map(({ cv, ...r }) => r)); LS.set('sbg', story.bg); }
function drawStory(forExport = false) {
  const W = 1080, H = 1920;
  sx.clearRect(0, 0, W, H);
  if (story.photo) {
    const p = story.photo, sc = Math.max(W / p.width, H / p.height), w = p.width * sc, h = p.height * sc;
    sx.drawImage(p, (W - w) / 2, (H - h) / 2, w, h);
  } else {
    const g = (BGS.find(b => b[0] === story.bg) || BGS[0])[1]; const gr = sx.createLinearGradient(0, 0, W, H);
    gr.addColorStop(0, g[0]); gr.addColorStop(1, g[1]); sx.fillStyle = gr; sx.fillRect(0, 0, W, H);
    if (!story.items.length && !forExport) {
      sx.fillStyle = 'rgba(255,255,255,.85)'; sx.font = '600 44px Inter, sans-serif'; sx.textAlign = 'center';
      sx.fillText('Escolha uma foto de fundo', W / 2, H / 2 - 30); sx.fillText('e adicione figurinhas', W / 2, H / 2 + 34);
    }
  }
  story.items.forEach((it, i) => {
    const cv = itemCv(it); sx.save(); sx.translate(it.x, it.y); sx.rotate(it.r * Math.PI / 180); sx.scale(it.sc / RK, it.sc / RK);
    sx.drawImage(cv, -cv.width / 2, -cv.height / 2);
    if (i === story.sel && !forExport) { sx.setLineDash([16, 12]); sx.lineWidth = 5 * RK / it.sc; sx.strokeStyle = '#fff'; const m = 50 * RK; sx.strokeRect(-cv.width / 2 + m, -cv.height / 2 + m, cv.width - 2 * m, cv.height - 2 * m); }
    sx.restore();
  });
}
function addToStory(s) {
  const { id, n, mine, pro, ...clean } = s;
  story.items.push({ s: clean, x: 540, y: 760 + (story.items.length % 5) * 120, sc: 1.4, r: 0, cv: null });
  story.sel = story.items.length - 1; saveStory(); drawStory(); syncSel();
}
function syncSel() {
  const it = story.items[story.sel];
  $('#s-sel').hidden = !it; $('#s-none').hidden = !!it || !story.items.length;
  if (it) { $('#s-size').value = it.sc; $('#s-rot').value = it.r; }
}
function canvasPt(e) { const r = SC.getBoundingClientRect(); return { x: (e.clientX - r.left) * 1080 / r.width, y: (e.clientY - r.top) * 1920 / r.height }; }
function hit(p) {
  for (let i = story.items.length - 1; i >= 0; i--) {
    const it = story.items[i], cv = itemCv(it), a = -it.r * Math.PI / 180;
    const dx = p.x - it.x, dy = p.y - it.y, lx = (dx * Math.cos(a) - dy * Math.sin(a)) * RK / it.sc, ly = (dx * Math.sin(a) + dy * Math.cos(a)) * RK / it.sc;
    if (Math.abs(lx) <= cv.width / 2 - 40 * RK && Math.abs(ly) <= cv.height / 2 - 40 * RK) return i;
  }
  return -1;
}
SC.addEventListener('pointerdown', e => {
  const p = canvasPt(e), i = hit(p); story.sel = i;
  if (i >= 0) { const it = story.items[i]; drag = { dx: p.x - it.x, dy: p.y - it.y, id: e.pointerId }; SC.setPointerCapture(e.pointerId); }
  drawStory(); syncSel();
});
SC.addEventListener('pointermove', e => {
  if (!drag || drag.id !== e.pointerId) return; const p = canvasPt(e), it = story.items[story.sel];
  it.x = Math.max(0, Math.min(1080, p.x - drag.dx)); it.y = Math.max(0, Math.min(1920, p.y - drag.dy)); drawStory();
});
const endDrag = () => { if (drag) { drag = null; saveStory(); } };
SC.addEventListener('pointerup', endDrag); SC.addEventListener('pointercancel', endDrag);
$('#s-size').addEventListener('input', e => { const it = story.items[story.sel]; if (it) { it.sc = +e.target.value; drawStory(); saveStory(); } });
$('#s-rot').addEventListener('input', e => { const it = story.items[story.sel]; if (it) { it.r = +e.target.value; drawStory(); saveStory(); } });
$('#s-del').addEventListener('click', () => { story.items.splice(story.sel, 1); story.sel = -1; saveStory(); drawStory(); syncSel(); });
$('#s-front').addEventListener('click', () => { const [it] = story.items.splice(story.sel, 1); story.items.push(it); story.sel = story.items.length - 1; saveStory(); drawStory(); });
$('#s-clear').addEventListener('click', () => {
  const b = $('#s-clear'); if (!story.items.length && !story.photo) return;
  if (b.dataset.sure !== '1') { b.dataset.sure = '1'; b.textContent = 'Toque de novo'; setTimeout(() => { b.dataset.sure = ''; b.textContent = 'Limpar tudo'; }, 3000); return; }
  story.items = []; story.photo = null; story.sel = -1; b.dataset.sure = ''; b.textContent = 'Limpar tudo'; saveStory(); drawStory(); syncSel();
});
$('#s-bgs').innerHTML = BGS.map(([k, g]) => `<button class="pal" data-bg="${k}" aria-label="Fundo ${k}" aria-pressed="${story.bg === k}" style="background:linear-gradient(135deg,${g[0]},${g[1]})"></button>`).join('');
$('#s-bgs').addEventListener('click', e => {
  const b = e.target.closest('[data-bg]'); if (!b) return; story.bg = b.dataset.bg; story.photo = null;
  $$('#s-bgs .pal').forEach(x => x.setAttribute('aria-pressed', x === b)); saveStory(); drawStory();
});
$('#s-file').addEventListener('change', e => {
  const f = e.target.files[0]; if (!f) return; const img = new Image();
  img.onload = () => { story.photo = img; drawStory(); }; img.onerror = () => toast('Não consegui abrir essa imagem.');
  img.src = URL.createObjectURL(f); e.target.value = '';
});
$('#s-add').addEventListener('click', () => { $('#pk-grid').innerHTML = allStickers().map(s => cardHTML(s, false)).join(''); openModal('picker'); });
$('#pk-grid').addEventListener('click', e => { const c = e.target.closest('[data-id]'); if (!c) return; addToStory(byId(c.dataset.id)); closeModal($('#picker')); });
$('#s-export').addEventListener('click', async () => {
  const keep = story.sel; story.sel = -1; drawStory(true);
  const blob = await toBlob(SC); story.sel = keep; drawStory();
  const name = 'story-likastorys.png';
  const r = await shareBlob(blob, name);
  if (r !== null) { if (r) toast(r); return; }
  toast(await saveBlob(blob, name));
});

/* ---------- agenda ---------- */
const IDEAS = {
  imoveis: ['Tour de 30 segundos pela sala do imóvel da semana', 'Mostre a vista da janela e pergunte: moraria aqui?', 'Conte uma dúvida comum sobre financiamento e responda', 'Bastidores de uma visita: o que você observa primeiro', 'Antes e depois de uma reforma que você vendeu', 'Enquete: casa ou apartamento?', 'Mostre o bairro: padaria, praça e metrô mais perto'],
  beleza: ['Antes e depois do atendimento de hoje', 'Mostre os horários livres da semana', 'Um cuidado simples para fazer em casa', 'Bastidores: como você higieniza o material', 'Enquete: qual cor para o próximo look de unhas?', 'Depoimento de cliente com permissão dela'],
  loja: ['Mostre 3 combinações com a mesma peça', 'Abra a caixa da coleção nova ao vivo', 'Enquete: qual cor você levaria?', 'Conte a história de como a loja começou', 'Peças que estão acabando, com tamanhos', 'Bastidores da embalagem de um pedido'],
  comida: ['Mostre o prato saindo da cozinha', 'Bastidores da preparação da manhã', 'Enquete: doce ou salgado hoje?', 'Combo do dia com preço e horário', 'Apresente alguém da equipe', 'Mostre como chega o delivery'],
  fitness: ['Um exercício de 1 minuto para fazer em casa', 'Mostre seu treino de hoje em 3 partes', 'Mito ou verdade sobre treino em jejum', 'Enquete: treino de manhã ou à noite?', 'Desafio da semana para os seguidores', 'Dica de alimentação pré-treino'],
  geral: ['Mostre sua rotina em 3 stories', 'Responda uma pergunta de seguidor', 'Bastidores do seu trabalho hoje', 'Enquete sobre o próximo conteúdo', 'Conte uma conquista da semana', 'Mostre uma ferramenta que você usa todo dia', 'Agradeça os clientes da semana']
};
const agenda = { items: LS.get('agenda', []), ideaN: 0 };
const ymd = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const parseYmd = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
function ideaList() { return IDEAS[state.myNiche] || IDEAS.geral; }
function drawIdea() {
  const L = ideaList(), now = new Date(), doy = Math.floor((now - new Date(now.getFullYear(), 0, 0)) / 864e5);
  $('#a-idea').textContent = L[(doy + agenda.ideaN) % L.length];
}
const WD = ['dom', 'seg', 'ter', 'qua', 'qui', 'sex', 'sáb'];
function liHTML(it) {
  const d = parseYmd(it.date), today = ymd(new Date());
  const lab = it.date === today ? 'hoje' : WD[d.getDay()];
  return `<li><div class="when"><b>${d.getDate()}</b>${lab}</div><div class="what">${esc(it.title)}<small>${it.time ? esc(it.time) : 'sem horário'}</small></div>
    <button data-done="${esc(it.id)}" aria-label="${it.done ? 'Voltar para próximos' : 'Marcar como feito'}">${it.done ? '↺' : '✓'}</button>
    <button data-rm="${esc(it.id)}" aria-label="Apagar">×</button></li>`;
}
function drawAgenda() {
  const sorted = [...agenda.items].sort((a, b) => (a.date + (a.time || '99')).localeCompare(b.date + (b.time || '99')));
  const open = sorted.filter(i => !i.done), done = sorted.filter(i => i.done).reverse();
  $('#a-list').innerHTML = open.length ? open.map(liHTML).join('') : '<li class="nothing">Nada agendado ainda.</li>';
  $('#a-done').innerHTML = done.map(liHTML).join('');
  $('#a-donehead').hidden = !done.length;
}
function saveAgenda() { LS.set('agenda', agenda.items); drawAgenda(); }
$('#a-date').value = ymd(new Date());
$('#a-form').addEventListener('submit', e => {
  e.preventDefault(); const title = $('#a-title').value.trim(); if (!title) return;
  agenda.items.push({ id: 'a' + Date.now(), title, date: $('#a-date').value || ymd(new Date()), time: $('#a-time').value, done: false, at: Date.now() });
  $('#a-title').value = ''; $('#a-time').value = ''; saveAgenda(); toast('Adicionado na agenda.');
});
$('#a-next').addEventListener('click', () => { agenda.ideaN++; drawIdea(); });
$('#a-use').addEventListener('click', () => { $('#a-title').value = $('#a-idea').textContent; $('#a-title').focus(); });
['#a-list', '#a-done'].forEach(sel => $(sel).addEventListener('click', e => {
  const d = e.target.closest('[data-done]'), r = e.target.closest('[data-rm]');
  if (d) { const it = agenda.items.find(i => i.id === d.dataset.done); it.done = !it.done; saveAgenda(); }
  if (r) { agenda.items = agenda.items.filter(i => i.id !== r.dataset.rm); saveAgenda(); }
}));

/* ---------- plano ---------- */
function drawPlano() {
  $('#p-niche').innerHTML = NICHES.slice(3).map(([k, n]) => `<button class="chip" data-my="${k}" aria-pressed="${state.myNiche === k}">${n}</button>`).join('');
}
$('#p-niche').addEventListener('click', e => {
  const b = e.target.closest('[data-my]'); if (!b) return;
  state.myNiche = state.myNiche === b.dataset.my ? '' : b.dataset.my; LS.set('niche', state.myNiche);
  drawPlano(); drawIdea(); drawGrid(); toast(state.myNiche ? 'Pronto, seu nicho vem primeiro.' : 'Nicho removido.');
});
$('#p-buy').addEventListener('click', () => info('Assinatura em breve', 'O pagamento ainda não está ligado. Nesta versão de teste, todas as figurinhas e recursos estão liberados de graça.'));

/* ---------- navegação ---------- */
const VIEWS = ['figurinhas', 'criar', 'story', 'agenda', 'plano'];
let cur = 'figurinhas';
function go(v, push = true) {
  if (!VIEWS.includes(v)) v = 'figurinhas'; cur = v;
  VIEWS.forEach(k => { $('#v-' + k).hidden = k !== v; });
  $$('.tabs button').forEach(b => b.dataset.go === v ? b.setAttribute('aria-current', 'page') : b.removeAttribute('aria-current'));
  if (v === 'criar') drawEditor();
  if (v === 'story') { drawStory(); syncSel(); }
  if (push && location.hash.slice(1) !== v) { try { history.replaceState(null, '', '#' + v); } catch (e) { location.hash = v; } }
  scrollTo(0, 0);
}
document.addEventListener('click', e => { const b = e.target.closest('[data-go]'); if (b) { e.preventDefault(); go(b.dataset.go); } });
$('.logo').addEventListener('click', e => { e.preventDefault(); go('figurinhas'); });
addEventListener('hashchange', () => go(location.hash.slice(1), false));

/* ---------- início ---------- */
function heroArt() {
  const picks = [PRESETS[0], PRESETS[2], PRESETS[13], PRESETS[19]];
  const pos = [['4%', '6%', '46%'], ['44%', '0%', '50%'], ['10%', '52%', '48%'], ['52%', '50%', '40%']];
  $('#hero-art').innerHTML = picks.map((s, i) => `<img src="${thumb(s)}" alt="" style="left:${pos[i][0]};top:${pos[i][1]};width:${pos[i][2]}">`).join('');
}
function boot() {
  drawNiches(); drawGrid(); heroArt(); drawIdea(); drawAgenda(); drawPlano();
  go(location.hash.slice(1) || 'figurinhas', false);
}
const fontsReady = Promise.all(['800 40px Unbounded', '800 40px Inter', '700 40px Caveat', '40px "DM Serif Display"'].map(f => document.fonts ? document.fonts.load(f).catch(() => {}) : null));
Promise.race([fontsReady, new Promise(r => setTimeout(r, 2500))]).then(() => { thumbs.clear(); boot(); });

/* app instalável e offline quando publicado (GitHub Pages) */
if ('serviceWorker' in navigator && location.protocol === 'https:' && !/claude|claudeusercontent/.test(location.hostname)) {
  try { navigator.serviceWorker.register('sw.js').catch(() => {}); } catch (e) {}
}
}
