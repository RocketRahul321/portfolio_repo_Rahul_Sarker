{
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const root = document.documentElement;
const calm = matchMedia('(prefers-reduced-motion: reduce)');
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const store = {
  get(k) { try { return localStorage.getItem(k); } catch { return null; } },
  set(k, v) { try { localStorage.setItem(k, v); } catch {} }
};

/* ---------- Theme and effects panel ---------- */
const look = $('#look'), panel = $('#panel');
const open = on => { panel.hidden = !on; look.setAttribute('aria-expanded', on); };
look.addEventListener('click', () => open(panel.hidden));
addEventListener('keydown', e => { if (e.key === 'Escape' && !panel.hidden) { open(false); look.focus(); } });
document.addEventListener('pointerdown', e => { if (!panel.hidden && !panel.contains(e.target) && !look.contains(e.target)) open(false); });
function setTheme(t) {
  root.dataset.theme = t;
  $$('[name=theme]').forEach(r => { r.checked = r.value === t; });
  $('meta[name=theme-color]').content = getComputedStyle(root).getPropertyValue('--a').trim();
}
setTheme(root.dataset.theme);
$$('[name=theme]').forEach(r => r.addEventListener('change', () => { setTheme(r.value); store.set('theme', r.value); }));

/* ---------- Particles: one canvas, stopped whenever nothing is showing ---------- */
const cv = $('#fx'), g = cv.getContext('2d');
const on = new Set((store.get('fx') || '').split(',').filter(Boolean));
let cityLeaves = false, parts = [], raf = 0, last = 0, W = 0, H = 0;
const tint = ['#d98a3d', '#c4632f', '#9a9a45', '#e0b252'];
const R = (a, b) => a + Math.random() * (b - a);
const make = {
  leaves: () => ({ k: 'leaves', x: R(-W * .2, W), y: R(-60, H), v: R(50, 130), s: R(6, 13), a: R(0, 6), w: R(1, 2.4), c: tint[Math.random() * 4 | 0] }),
  rain: () => ({ k: 'rain', x: R(0, W * 1.2), y: R(-H, H), v: R(850, 1250), s: R(12, 24) }),
  stars: i => ({ k: 'stars', x: R(0, W), y: R(-H * .3, H * .3), v: R(500, 800), wait: i * 2.2 + R(0, 3) })
};
function size() {
  const d = Math.min(devicePixelRatio || 1, 2);
  W = innerWidth; H = innerHeight; cv.width = W * d; cv.height = H * d; g.setTransform(d, 0, 0, d, 0, 0);
}
function refill() {
  const few = W < 700 ? .5 : 1, want = [];
  if (!calm.matches) {
    if (on.has('leaves') || cityLeaves) want.push(['leaves', 30 * few]);
    if (on.has('rain')) want.push(['rain', 130 * few]);
    if (on.has('stars')) want.push(['stars', 3]);
  }
  parts = want.flatMap(([k, n]) => parts.some(p => p.k === k) ? parts.filter(p => p.k === k) : Array.from({ length: n }, (_, i) => make[k](i)));
  if (parts.length && !raf && !document.hidden) { last = performance.now(); raf = requestAnimationFrame(tick); }
  if (!parts.length) g.clearRect(0, 0, W, H);
}
function tick(now) {
  const dt = Math.min(.05, (now - last) / 1000); last = now;
  g.clearRect(0, 0, W, H);
  const gust = 1 + .7 * Math.sin(now / 2600);
  g.beginPath();
  for (const p of parts) if (p.k === 'rain') {
    p.y += p.v * dt; p.x -= p.v * .16 * dt;
    if (p.y > H) { p.y = -30; p.x = R(0, W * 1.2); }
    g.moveTo(p.x, p.y); g.lineTo(p.x - p.s * .16, p.y + p.s);
  }
  g.strokeStyle = '#ffffff66'; g.lineWidth = 1.2; g.stroke();
  for (const p of parts) {
    if (p.k === 'leaves') {
      p.a += p.w * dt; p.x += p.v * gust * dt; p.y += (28 + 26 * Math.sin(p.a)) * dt;
      if (p.x > W + 30 || p.y > H + 30) { p.x = R(-120, W * .3); p.y = R(-60, H * .7); }
      g.save(); g.translate(p.x, p.y); g.rotate(p.a); g.scale(1, .35 + .65 * Math.abs(Math.cos(p.a * 1.3)));
      g.fillStyle = p.c; g.beginPath(); g.moveTo(-p.s, 0); g.quadraticCurveTo(0, -p.s * .8, p.s, 0); g.quadraticCurveTo(0, p.s * .8, -p.s, 0); g.fill(); g.restore();
    } else if (p.k === 'stars') {
      if ((p.wait -= dt) > 0) continue;
      p.x += p.v * dt; p.y += p.v * .45 * dt;
      const t = g.createLinearGradient(p.x, p.y, p.x - 150, p.y - 67); t.addColorStop(0, '#fff'); t.addColorStop(1, '#fff0');
      g.strokeStyle = t; g.lineWidth = 2; g.beginPath(); g.moveTo(p.x, p.y); g.lineTo(p.x - 150, p.y - 67); g.stroke();
      if (p.x > W + 160 || p.y > H + 80) Object.assign(p, make.stars(0), { wait: R(2, 7) });
    }
  }
  raf = parts.length && !document.hidden ? requestAnimationFrame(tick) : 0;
}
document.addEventListener('visibilitychange', refill);
$$('[name=fx]').forEach(b => {
  b.checked = on.has(b.value);
  b.addEventListener('change', () => { b.checked ? on.add(b.value) : on.delete(b.value); store.set('fx', [...on].join()); root.classList.toggle('night', on.has('night')); refill(); });
});
root.classList.toggle('night', on.has('night'));
addEventListener('pointermove', e => { if (on.has('night')) { root.style.setProperty('--mx', e.clientX + 'px'); root.style.setProperty('--my', e.clientY + 'px'); } }, { passive: true });

/* ---------- Dhaka through time: scrolling moves the camera ---------- */
const city = $('#city'), skies = $$('.skies i'), years = $$('.years button');
const eras = [
  [1800, 'Boats, thatched houses and Mughal mosques line the Buriganga.'],
  [1900, 'Ahsan Manzil faces the river, gas lamps are lit and steamers have arrived.'],
  [2000, 'The National Parliament, concrete blocks, buses and rickshaws.'],
  [2100, 'Imagined: planted towers, solar shade and trains above the streets.'],
  [3000, 'Imagined: a city of spires, floating districts and a ring in orbit.']
];
let art = null, shown = -1, queued = false, wide = 0;
function pan() {
  queued = false;
  if (!art) return;
  const box = city.getBoundingClientRect();
  if (box.top > H || box.bottom < 0) return;
  const raw = clamp(-box.top / (box.height - H)) * 4, base = Math.min(3, Math.floor(raw)), f = clamp((raw - base - .18) / .64);
  const pos = base + f * f * (3 - 2 * f);           // hold on each year, glide between them
  art.layers.forEach((row, k) => row.forEach((svg, i) => {
    const w = wide * art.ratio[k], x = (i - pos) * w + (W - w) / 2, hide = x > W || x + w < 0;
    svg.style.visibility = hide ? 'hidden' : 'visible';
    if (!hide) svg.style.transform = `translate3d(${x.toFixed(1)}px,0,0)`;
  }));
  skies.forEach((s, i) => { s.style.opacity = i <= pos ? 1 : clamp(pos - i + 1); });
  const near = Math.round(pos), a = eras[base][0], b = eras[base + 1][0];
  $('#year').textContent = Math.round(a + (b - a) * (pos - base));
  if (near !== shown) { shown = near; $('#note').textContent = eras[near][1]; years.forEach((y, i) => y.setAttribute('aria-current', i === near)); }
}
function layout() {
  size();
  wide = Math.max(W, H * 1.65);
  if (art) art.layers.forEach((row, k) => row.forEach(s => { s.style.width = wide * art.ratio[k] + 'px'; }));
  pan(); refill();
}
years.forEach((y, i) => y.addEventListener('click', () => scrollTo({ top: city.offsetTop + (city.offsetHeight - H) * i / 4 })));
addEventListener('scroll', () => { if (!queued) { queued = true; requestAnimationFrame(pan); } }, { passive: true });
addEventListener('resize', layout);
new IntersectionObserver((es, ob) => {
  if (!es[0].isIntersecting) return;
  ob.disconnect();
  const s = document.createElement('script'); s.src = 'city.js';
  s.onload = () => { art = drawCity($('#scene')); layout(); };
  document.head.append(s);
}, { rootMargin: '1200px' }).observe(city);
new IntersectionObserver(es => { cityLeaves = es[0].isIntersecting; refill(); }, { rootMargin: '-49% 0px' }).observe(city);
layout();

/* ---------- Clock, date and the daily note ---------- */
const dhaka = o => new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Dhaka', ...o });
const time = dhaka({ hour: 'numeric', minute: '2-digit', second: '2-digit', hour12: true });
const clock = () => { $('#clock').textContent = time.format(new Date()); };
clock(); setInterval(clock, 1000);
$('#date').textContent = dhaka({ weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }).format(new Date()) + '.';
function note(d, by) {
  $('#d-title').textContent = d.title; $('#d-tip').textContent = d.tip; $('#d-q').textContent = d.question; $('#d-a').textContent = d.answer;
  $('#by').textContent = by;
}
const day = Math.floor((Date.now() + 6 * 36e5) / 864e5);
fetch('daily.json').then(r => r.json()).then(list => note(list[day % list.length], 'From a rotating set of notes.')).catch(() => { $('#today').hidden = true; })
  .then(() => fetch('/api/daily')).then(r => r.status === 200 ? r.json() : null).then(d => {
    if (!d || !['title', 'tip', 'question', 'answer'].every(k => typeof d[k] === 'string')) return;
    $('#today').hidden = false; note(d, 'Written by AI today, so check it before relying on it.');
    if (!store.get('theme') && $$('[name=theme]').some(r => r.value === d.theme)) setTheme(d.theme);
  }).catch(() => {});

/* ---------- SQL injection demo (nothing leaves the page) ---------- */
const user = $('#user'), sql = $('#sql'), out = $('#out'), lab = $('.lab');
const people = ['admin', 'rahul', 'guest'];
function verdict(v, safe) {
  if (safe) return [true, 'Login refused', v.includes("'")
    ? 'The driver sends the text separately from the query, so the quote is only a character in a strange name. No such user exists.'
    : 'Wrong password, so no row comes back. That is what should happen.'];
  const cut = v.match(/^([^']*)'(.*?)(--|#)/);
  if (cut) {
    const cond = cut[2].trim(), name = cut[1].trim().toLowerCase();
    if (/^or\s+(?:(\d+)\s*=\s*\1|'([^']*)'\s*=\s*'\2'|true)$/i.test(cond))
      return [false, 'Logged in as admin', 'The quote closes the name early, OR makes the test true for every row, and the dashes comment out the password check. The app takes the first row, which is the admin.'];
    if (!cond) return people.includes(name)
      ? [false, `Logged in as ${name}`, 'The quote closes the name and the dashes comment out the password check. No password was needed.']
      : [false, 'No such user, but still open', 'The password check is gone. Put a real username before the quote and you are in.'];
    return [false, 'The database read your text as SQL', 'This condition did not open the door, but running user input as code is a reportable flaw on its own.'];
  }
  if ((v.match(/'/g) || []).length % 2)
    return [false, 'Database error', 'One stray quote broke the query. For a tester this is the first sign that the field is injectable.'];
  return [!v.includes("'"), 'Login refused', v.includes("'")
    ? 'The quotes balance, so the query runs, and the password check still applies. Try ending with two dashes.'
    : 'Wrong password, so no row comes back. Nothing looks wrong yet, which is why testing matters.'];
}
function run() {
  const v = user.value, safe = $('#m-good').checked;
  const mark = document.createElement('mark'); mark.textContent = v || ' ';
  sql.replaceChildren();
  if (safe) sql.append('SELECT * FROM users\nWHERE name = ?\n  AND password = ?\n\nname = ', mark);
  else {
    const rest = "'\n  AND password = '•••••'";
    sql.append("SELECT * FROM users\nWHERE name = '", mark);
    if (/'.*(--|#)/.test(v)) { const s = document.createElement('s'); s.textContent = rest; sql.append(s); } else sql.append(rest);
  }
  const [ok, title, why] = verdict(v, safe);
  lab.classList.toggle('ok', ok);
  const b = document.createElement('strong'), p = document.createElement('p');
  b.textContent = title; p.textContent = why; out.replaceChildren(b, p);
}
user.addEventListener('input', run);
$$('[name=mode]').forEach(r => r.addEventListener('change', run));
$$('.try button').forEach(b => b.addEventListener('click', () => { user.value = b.dataset.v; run(); }));
run();

/* ---------- Animated line icons ---------- */
const icons = {
  code: '<path class="d" d="M20 16 6 30l14 14M40 16l14 14-14 14"/><path class="d a" d="m34 12-8 36"/>',
  server: '<rect class="d" x="8" y="10" width="44" height="17" rx="4"/><rect class="d" x="8" y="33" width="44" height="17" rx="4"/><path class="d a" d="M17 18.5h6M17 41.5h6"/>',
  database: '<ellipse class="d" cx="30" cy="14" rx="20" ry="7"/><path class="d" d="M10 14v32c0 4 9 7 20 7s20-3 20-7V14"/><path class="d a" d="M10 30c0 4 9 7 20 7s20-3 20-7"/>',
  shield: '<path class="d" d="M30 6c7 5 13 7 20 7 0 20-4 33-20 41C14 46 10 33 10 13c7 0 13-2 20-7Z"/><path class="d a" d="m21 30 7 7 12-14"/>',
  game: '<path class="d" d="M18 18h24c8 0 12 8 12 17 0 10-8 12-13 5l-2-3H21l-2 3c-5 7-13 5-13-5 0-9 4-17 12-17Z"/><path class="d a" d="M20 24v8M16 28h8M39 26v.1M44 31v.1"/>',
  terminal: '<rect class="d" x="6" y="10" width="48" height="40" rx="5"/><path class="d a" d="m15 22 8 8-8 8M29 39h14"/>',
  linkedin: '<rect class="d" x="7" y="7" width="46" height="46" rx="8"/><path class="d a" d="M19 26v17M19 18v.1M29 43V26M29 34c0-10 13-10 13 0v9"/>',
  github: '<circle class="d" cx="16" cy="13" r="6"/><circle class="d" cx="16" cy="47" r="6"/><circle class="d a" cx="44" cy="20" r="6"/><path class="d" d="M16 19v22M44 26c0 9-28 4-28 15"/>',
  phone: '<path class="d" d="M20 8 11 10c-2 20 18 42 39 39l2-9-11-6-5 5c-6-2-12-9-14-15l5-5Z"/><path class="d a" d="M36 10c8 1 13 6 14 14"/>',
  cv: '<path class="d" d="M10 36v12c0 3 2 5 5 5h30c3 0 5-2 5-5V36"/><path class="d a" d="M30 7v31M19 27l11 11 11-11"/>'
};
// Line icon first; the Lottie version replaces it once its file and the player have loaded.
let player;
const loadPlayer = () => player ??= new Promise((ok, no) => {
  const s = document.createElement('script'); s.src = 'assets/vendor/lottie_light.min.js';
  s.onload = () => ok(window.lottie); s.onerror = no; document.head.append(s);
});
async function animate(el) {
  const [lottie, data] = await Promise.all([loadPlayer(), fetch(`assets/icons/${el.dataset.ic}.json`).then(r => r.ok ? r.json() : Promise.reject())]);
  el.replaceChildren();
  const a = lottie.loadAnimation({ container: el, renderer: 'svg', loop: false, autoplay: false, animationData: data });
  const rest = () => a.goToAndStop(a.totalFrames * .6, true);   // a frame where the drawing is complete
  if (calm.matches) return rest();
  a.addEventListener('complete', rest);
  a.goToAndPlay(0, true);
  el.closest('a,.con,.proj').addEventListener('pointerenter', () => { if (a.isPaused) a.goToAndPlay(0, true); });
}
const seen = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { seen.unobserve(e.target); animate(e.target).catch(() => {}); } }), { rootMargin: '0px 0px -10% 0px' });
$$('.ic').forEach(el => {
  el.setAttribute('aria-hidden', 'true');
  el.innerHTML = `<svg viewBox="0 0 60 60">${icons[el.dataset.ic]}</svg>`;
  seen.observe(el);
});

/* ---------- Copy email ---------- */
$('#copy').addEventListener('click', async e => {
  const b = e.currentTarget;
  try { await navigator.clipboard.writeText($('#mail').textContent); b.textContent = 'Copied'; }
  catch { getSelection().selectAllChildren($('#mail')); b.textContent = 'Selected, press copy'; }
  setTimeout(() => { b.textContent = 'Copy email'; }, 2000);
});

// Game scenes open in a viewer; without it the link opens the picture
const view = $('#view');
$$('.art a').forEach(a => a.onclick = e => {
  if (!view.showModal || e.ctrlKey || e.metaKey || e.shiftKey) return;
  e.preventDefault();
  view.querySelector('img').src = a.href;
  view.querySelector('p').textContent = a.textContent.trim();
  view.showModal();
});
view.onclick = e => { if (e.target === view || e.target.closest('button')) view.close(); };
}
