const $ = (s, el = document) => el.querySelector(s), $$ = (s, el = document) => [...el.querySelectorAll(s)];
// aparece ao rolar
const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('on'); io.unobserve(e.target) } }), { threshold: .12 });
$$('.reveal').forEach(el => io.observe(el));

// ---------- chat ----------
(() => {
  const msgs = $$('#msgs .m'), passos = $$('#passos li'), dig = $('#digita'), pt = $('#passoTxt'), v = $('#msgs video');
  const nomes = ['Instale a skill', 'Mande o assunto ou o vídeo', 'Receba o reel pronto'];
  const TXT = 'Faz um vídeo de 40 s sobre brinquedo com IA…';
  const espera = ms => new Promise(r => setTimeout(r, ms));
  let rodando = false;
  const passo = i => { passos.forEach((p, k) => p.classList.toggle('on', k === i)); pt.innerHTML = `<b>Passo ${i + 1} de 3</b> · ${nomes[i]}` };
  async function ciclo() {
    rodando = true;
    while (true) {
      msgs.forEach(m => { m.classList.remove('on'); m.style.display = 'none' }); passo(0); dig.textContent = 'Responder ao Claude…';
      for (const i of [0, 1, 2]) { msgs[i].style.display = ''; await espera(60); msgs[i].classList.add('on'); await espera(i === 1 ? 1900 : 1100) }
      passo(1); await espera(500);
      for (let k = 1; k <= TXT.length; k++) { dig.textContent = TXT.slice(0, k); await espera(28) }
      await espera(400); dig.textContent = 'Responder ao Claude…';
      msgs[3].style.display = ''; await espera(60); msgs[3].classList.add('on'); await espera(1200);
      passo(2); msgs[4].style.display = ''; await espera(60); msgs[4].classList.add('on'); v.preload = 'auto'; v.play().catch(() => {});
      await espera(7500);
    }
  }
  new IntersectionObserver(es => { if (es[0].isIntersecting && !rodando) ciclo() }, { threshold: .3 }).observe($('#app'));
})();

// ---------- linha do tempo (modo edição) ----------
(() => {
  const voz = $('#fVoz'), cena = $('#fCena'), leg = $('#fLeg'), sfx = $('#fSfx'), cab = $('#cab'), lt = $('#lt'), ets = $$('.et'), dur = $('#dur'), pv = $('#painel video');
  // trechos [início, fim] em % da faixa, com silêncios entre eles
  const falas = [[0, 17], [24, 41], [50, 66], [73, 92]], sil = [[17, 24], [41, 50], [66, 73]];
  const juntas = [[0, 22], [22, 44], [44, 65], [65, 89]];
  const palavras = ['Você manda', 'o vídeo cru', 'e recebe', 'editado'];
  const mk = (pai, cls, a, b, txt = '') => { const s = document.createElement('i'); s.className = 'seg ' + cls; s.style.left = a + '%'; s.style.width = (b - a) + '%'; s.textContent = txt; pai.appendChild(s); return s };
  const F = falas.map(([a, b]) => mk(voz, '', a, b)), S = sil.map(([a, b]) => mk(voz, 'silencio', a, b)), C = falas.map(([a, b]) => mk(cena, '', a, b)), CS = sil.map(([a, b]) => mk(cena, '', a, b));
  CS.forEach(s => s.style.opacity = .35);
  const L = juntas.map(([a, b], i) => mk(leg, '', a + .5, b - .5, palavras[i])), X = [3, 22, 44, 65, 86].map(a => mk(sfx, '', a, a + 1));
  const espera = ms => new Promise(r => setTimeout(r, ms));
  const cabeca = p => { const r = lt.getBoundingClientRect(), f = voz.getBoundingClientRect(); cab.style.left = (f.left - r.left + f.width * p / 100) + 'px' };
  const etapa = i => ets.forEach((e, k) => e.classList.toggle('on', k === i));
  let rodando = false;
  async function ciclo() {
    rodando = true; pv.preload = 'auto'; pv.play().catch(() => {});
    while (true) {
      // estado inicial
      F.forEach((s, i) => { s.style.left = falas[i][0] + '%'; s.style.width = (falas[i][1] - falas[i][0]) + '%' });
      C.forEach((s, i) => { s.style.left = falas[i][0] + '%'; s.style.width = (falas[i][1] - falas[i][0]) + '%' });
      S.forEach(s => s.style.opacity = 1); CS.forEach(s => s.style.opacity = .35); L.forEach(s => s.classList.remove('on')); X.forEach(s => s.classList.remove('on'));
      etapa(-1); dur.textContent = '14,0 s'; cab.style.transition = 'none'; cabeca(0); await espera(900); cab.style.transition = 'left .1s linear';
      // 1. varre e acha as pausas
      etapa(0);
      for (let p = 0; p <= 100; p += 1) { cabeca(p); await espera(22) }
      S.forEach(s => s.style.opacity = .0); CS.forEach(s => s.style.opacity = 0); await espera(500);
      // 2. emenda as falas
      etapa(1);
      F.forEach((s, i) => { s.style.left = juntas[i][0] + '%'; s.style.width = (juntas[i][1] - juntas[i][0]) + '%' });
      C.forEach((s, i) => { s.style.left = juntas[i][0] + '%'; s.style.width = (juntas[i][1] - juntas[i][0]) + '%' });
      for (let k = 0; k <= 10; k++) { dur.textContent = (14 - 2.4 * k / 10).toFixed(1).replace('.', ',') + ' s'; await espera(60) }
      await espera(600);
      // 3. legenda e efeitos
      etapa(2); cab.style.transition = 'none'; cabeca(0); await espera(50); cab.style.transition = 'left .1s linear';
      for (let p = 0; p <= 89; p += 1) { cabeca(p); L.forEach((s, i) => s.classList.toggle('on', p >= juntas[i][0])); X.forEach((s, i) => s.classList.toggle('on', p >= [3, 22, 44, 65, 86][i])); await espera(26) }
      await espera(2600);
    }
  }
  new IntersectionObserver(es => { if (es[0].isIntersecting && !rodando) ciclo() }, { threshold: .3 }).observe($('#painel'));
  addEventListener('resize', () => cabeca(0));
})();

// ---------- vitrine ----------
(() => {
  const A = [
    { v: 'novo-3d', chip: 'CENAS 3D', h: 'Do assunto ao<br>reel em 3D.', p: 'Você escreve uma frase. A IA faz o roteiro com gancho, a narração, as cenas em 3D, a legenda e os efeitos.', l: ['Roteiro com gancho e CTA', 'Uma cena vira a outra, sem corte seco', 'Legenda palavra por palavra'] },
    { v: 'novo-telas', chip: 'TELAS DE PRODUTO', h: 'Telas que parecem<br>app de verdade.', p: 'Quando o vídeo mostra um produto ou um processo, a IA monta janelas, checklists, cursor clicando e carimbos.', l: ['Celular, chat e checkout animados', 'Contadores e passo a passo na tela', 'Ideal para VSL e oferta'] },
    { v: 'novo-historia', chip: 'HISTÓRIAS', h: 'Conta qualquer<br>história em cena.', p: 'Notícia, curiosidade ou tutorial: os personagens atuam, os objetos aparecem na palavra certa e a música acompanha o clima.', l: ['Música que muda com o clima', 'Efeitos sonoros na hora certa', 'Volume no padrão das redes'] },
  ];
  const vid = $('#vVid'), txt = $('#vTxt'), chip = $('#vChip'), tt = $('#vT'), td = $('#vD'), bts = $$('#abas button');
  let i = 0;
  const ck = '<svg><use href="#ck"/></svg>';
  function mostra(k) {
    i = k; bts.forEach((b, n) => { b.classList.toggle('on', n === k); b.querySelector('b').style.width = '0' });
    txt.style.opacity = 0; setTimeout(() => { txt.innerHTML = `<h3>${A[k].h}</h3><p>${A[k].p}</p><ul>${A[k].l.map(x => `<li>${ck}${x}</li>`).join('')}</ul>`; txt.style.opacity = 1 }, 250);
    chip.textContent = A[k].chip; vid.poster = `assets/${A[k].v}.jpg`; vid.src = `assets/${A[k].v}.mp4`; vid.play().catch(() => {});
  }
  bts.forEach((b, n) => b.onclick = () => mostra(n));
  vid.addEventListener('loadedmetadata', () => { td.textContent = '0:' + String(Math.floor(vid.duration)).padStart(2, '0') });
  vid.addEventListener('timeupdate', () => { const d = vid.duration || 9; tt.textContent = '0:' + String(Math.floor(vid.currentTime)).padStart(2, '0'); bts[i].querySelector('b').style.width = (vid.currentTime / d * 100) + '%' });
  vid.addEventListener('ended', () => mostra((i + 1) % A.length));
  mostra(0); vid.pause();
  new IntersectionObserver(es => { es[0].isIntersecting ? vid.play().catch(() => {}) : vid.pause() }, { threshold: .4 }).observe(vid);
})();

// ---------- esteira de capas ----------
(() => {
  const C = [['brinquedo', 'ALERTA'], ['casamento', 'HISTÓRIA'], ['corte', 'BASTIDOR'], ['camera', 'NOTÍCIA'], ['comissao', 'TENDÊNCIA'], ['atendentes', 'CASO REAL'], ['vsl', 'ESTA VSL']];
  const html = C.map(([n, t]) => `<figure><img src="assets/novo-capa-${n}.webp" alt="Capa de reel feito com o AutoRells: ${t.toLowerCase()}" width="720" height="1280" loading="lazy"><figcaption>${t}</figcaption></figure>`).join('');
  $('#trilho').innerHTML = html + html;
})();

// ---------- extras animados ----------
(() => {
  const lis = $$('#jan li'), dm = $('#dm'); let k = 0;
  setInterval(() => { k = (k + 1) % (lis.length + 3); lis.forEach((l, i) => l.classList.toggle('on', i < k)); dm.classList.toggle('on', k % 7 > 2) }, 700);
})();
