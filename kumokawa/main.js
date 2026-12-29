{
const $ = s => document.querySelector(s), still = matchMedia('(prefers-reduced-motion:reduce)').matches;
const esc = s => String(s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');

/* 動画とアプリの一覧（data.js） */
const now = Date.now(), out = l => l.filter(v => Date.parse(v.at) <= now).sort((a, b) => Date.parse(b.at) - Date.parse(a.at));
const day = at => { const d = new Date(Date.parse(at) + 9 * 36e5); return `${d.getUTCMonth() + 1}月${d.getUTCDate()}日`; };
const film = (v, word, big) => `<a class="v${big ? ' big' : ''}" href="https://www.youtube.com/watch?v=${esc(v.id)}"><span class="th"><img src="${v.img ? `img/yt/${esc(v.id)}.jpg` : `https://i.ytimg.com/vi/${esc(v.id)}/hqdefault.jpg`}" alt="" width="960" height="540"${big ? '' : ' loading="lazy"'}></span><b>${esc(v.t)}</b><small>${day(v.at)}${word}</small></a>`;
$('#pick').innerHTML = film(SITE.muchan.pick, '公開・3Dの1話目', true);
$('#mv').innerHTML = out(SITE.muchan.list).slice(0, 4).map(v => film(v, '公開')).join('');
$('#hv').innerHTML = out(SITE.henteko.list).slice(0, 3).map(v => film(v, ' 入荷')).join('');
$('#tl').innerHTML = SITE.tools.map(s => `<h3>${esc(s.g)}</h3><div class="apps">${s.apps.map(a => `<a href="https://apps.apple.com/jp/app/id${a[0]}"><img src="img/apps/${a[0]}.webp" alt="" width="64" height="64" loading="lazy"><span><b>${esc(a[1])}</b><span>${esc(a[2])}</span></span></a>`).join('')}</div>`).join('');

/* 雲の上の仲間たち */
const say = (el, t, ms = 1500) => { const s = el.querySelector('.say'); s.textContent = t; el.classList.remove('pop'); void el.offsetWidth; el.classList.add('pop'); clearTimeout(el.t); el.t = setTimeout(() => { s.textContent = ''; el.classList.remove('pop'); }, ms); };
const sky = $('.sky'), wx = $('.wx'), kinds = ['', 'snow', 'rain']; let w = 0, m = 0;
// むーちゃんの表情。ひとりでにも変わり、押すとその顔の声が出る（動きを減らす設定の人には、押したときだけ）
const mu = $('#mu'), voice = { pout: 'むーっ。', happy: 'むー♪', wow: 'むっ！？', kyu: 'むーーっ！', dizzy: 'む〜〜…', sleep: 'むぅ…', smile: 'むー。' };
const face = f => { mu.dataset.e = f; mu.classList.remove('turn'); void mu.offsetWidth; mu.classList.add('turn'); };
const auto = ['smile', 'mu', 'happy', 'mu', 'wow', 'smile', 'sleep', 'mu', 'pout']; let ai = 0, mt, muSeen = true;
const mood = ms => { clearTimeout(mt); if (!still && muSeen) mt = setTimeout(() => { face(auto[ai++ % auto.length]); mood(2600); }, ms); };
const react = (f, t) => { face(f); if (t) { mu.classList.remove('turn'); say(mu, t, 1700); } mood(3200); if (still) { clearTimeout(mt); mt = setTimeout(() => { mu.dataset.e = 'mu'; }, 3200); } };
mu.onclick = () => { const f = Object.keys(voice)[m++ % 7]; react(f, voice[f]); };
new IntersectionObserver(l => { muSeen = l[0].isIntersecting; if (muSeen) mood(1800); else clearTimeout(mt); }).observe(mu);
$('#meso').onclick = e => say(e.currentTarget, 'ぐすん…');
$('#jito').onclick = e => say(e.currentTarget, 'じとーっ');
$('#suya').onclick = e => {
  say(e.currentTarget, 'はっくしょん！');
  w = (w + 1) % 3; react(['happy', 'wow', 'kyu'][w]); sky.classList.remove('snow', 'rain'); wx.className = 'wx ' + kinds[w]; wx.innerHTML = '';
  if (!w) return;
  sky.classList.add(kinds[w]);
  wx.innerHTML = Array.from({ length: 36 }, () => { const t = w === 1 ? 5 + Math.random() * 5 : .7 + Math.random() * .5; return `<i style="left:${Math.random() * 100}%;animation-duration:${t}s;animation-delay:-${Math.random() * t}s;--x:${w === 1 ? Math.random() * 80 - 40 : 0}px${still ? `;top:${Math.random() * 90}%` : ''}"></i>`; }).join('');
};
$('#bird').onclick = e => { const b = e.currentTarget; b.classList.add('joy'); clearTimeout(b.t); b.t = setTimeout(() => b.classList.remove('joy'), 1000); };

/* 高度計 */
const spots = [...document.querySelectorAll('[data-alt]')], g = $('.gauge'); let tick = 0;
const gauge = () => {
  tick = 0; const y = scrollY + innerHeight * .4, tops = spots.map(s => s.getBoundingClientRect().top + scrollY);
  let i = tops.findLastIndex(t => t <= y); if (i < 0) i = 0;
  const a = +spots[i].dataset.alt, n = spots[i + 1], b = n ? +n.dataset.alt : a, end = tops[i + 1] ?? y + 1;
  const v = Math.round(a + (b - a) * Math.min(1, Math.max(0, (y - tops[i]) / (end - tops[i]))));
  g.firstChild.textContent = v < 0 ? `水深 ${-v} m` : `高度 ${v.toLocaleString('ja-JP')} m`;
  g.lastChild.textContent = spots[i].dataset.name; g.classList.toggle('off', scrollY < innerHeight * .5);
};
addEventListener('scroll', () => { tick ||= requestAnimationFrame(gauge); }, { passive: true }); addEventListener('resize', gauge); gauge();

/* 花火 */
const cv = $('canvas'), c = cv.getContext('2d'), sec = $('#hanabi'), cols = ['#ff5a5f', '#4fe08a', '#5fb4ff', '#ffd15c', '#ffffff', '#c58bff'];
let W = 0, H = 0, P = [], on = false, last = 0, next = 0, raf = 0;
const size = () => { const r = Math.min(2, devicePixelRatio || 1); W = sec.clientWidth; H = sec.clientHeight; cv.width = W * r; cv.height = H * r; c.setTransform(r, 0, 0, r, 0, 0); if (still) { P = []; shell(W * .75, 170, 1); P.forEach(p => { p.t = .55; }); draw(); } };
const shell = (x, y, s = .7 + Math.random() * .5) => {
  const R = Math.min(W * .34, 190) * s, a = cols[Math.random() * 6 | 0], b = cols[Math.random() * 6 | 0], d = cols[Math.random() * 6 | 0];
  for (const [f, n, k] of [[1, 34, a], [.64, 22, b], [.3, 12, d]]) for (let i = 0; i < n; i++) { const q = i / n * 6.283 + f; P.push({ x, y, dx: Math.cos(q) * R * f, dy: Math.sin(q) * R * f, k, t: 0 }); }
};
const draw = () => {
  c.clearRect(0, 0, W, H); c.globalCompositeOperation = 'lighter'; c.lineCap = 'round';
  for (const p of P) {
    const e = 1 - (1 - Math.min(1, p.t * 1.5)) ** 3, s = Math.max(0, e - .2), f = p.t < .6 ? 1 : 1 - (p.t - .6) / .4, dr = p.t * p.t * 46;
    const x = p.x + p.dx * e, y = p.y + p.dy * e + dr;
    c.strokeStyle = c.fillStyle = p.k; c.globalAlpha = f * .32; c.lineWidth = 1.6; c.beginPath(); c.moveTo(p.x + p.dx * s, p.y + p.dy * s + dr); c.lineTo(x, y); c.stroke();
    c.globalAlpha = f * .22; c.beginPath(); c.arc(x, y, 7, 0, 7); c.fill(); c.globalAlpha = f; c.beginPath(); c.arc(x, y, 2.5, 0, 7); c.fill();
  }
  c.globalAlpha = 1;
};
const loop = t => {
  const dt = Math.min(.05, (t - last) / 1000); last = t;
  if (on && t > next) { shell(W * (.12 + Math.random() * .76), 60 + Math.random() * H * .5); next = t + 1500 + Math.random() * 1100; }
  P.forEach(p => { p.t += dt / 2.1; }); P = P.filter(p => p.t < 1); draw();
  raf = on || P.length ? requestAnimationFrame(loop) : 0;
};
const wake = () => { if (!raf && !still) { last = performance.now(); raf = requestAnimationFrame(loop); } };
size(); const ro = new ResizeObserver(size); ro.observe(sec);
sec.addEventListener('click', e => { if (e.target.closest('a')) return; const r = sec.getBoundingClientRect(); if (P.length > 700) P.splice(0, 200); shell(e.clientX - r.left, e.clientY - r.top, 1.1); if (still) { P.forEach(p => { p.t = .55; }); draw(); } wake(); });
const io = new IntersectionObserver(l => { on = l[0].isIntersecting; if (on) wake(); }, { rootMargin: '0px 0px -20% 0px' }); io.observe(sec);

/* お手本と自分。そろえると、ジャンプの瞬間が重なる */
const A = $('#va'), B = $('#vb'), btn = $('#sync'), FROM = 1.75, TO = 10.8; let synced = false, seen = false;
const off = () => synced ? 1.6 : .55;
const place = () => { try { B.currentTime = Math.max(0, A.currentTime - off()); } catch {} };
const go = () => { if (!seen) return; A.play().catch(() => {}); B.play().catch(() => {}); };
A.addEventListener('loadedmetadata', () => { A.currentTime = FROM; });
A.addEventListener('timeupdate', () => { if (A.currentTime > TO || A.ended) { A.currentTime = FROM; place(); go(); } else if (Math.abs(A.currentTime - off() - B.currentTime) > .12 && B.readyState > 1 && !B.ended) place(); });
btn.onclick = () => { synced = !synced; btn.setAttribute('aria-pressed', synced); btn.textContent = synced ? 'そろいました。もう一度ずらす' : '始まりをそろえる'; A.currentTime = 3.1; place(); seen = true; go(); };
const vo = new IntersectionObserver(l => { seen = l[0].isIntersecting; if (seen && !still) go(); else { A.pause(); B.pause(); } }, { threshold: .3 }); vo.observe(A);
}
