/* Draws Dhaka in five periods as layered silhouettes. Loaded only when the section is near.
   1800-2000 are stylised from real landmarks; 2100 and 3000 are imagined. */
{
let seed = 7;
const rnd = (a, b) => { seed = (seed * 16807) % 2147483647; return a + (b - a) * seed / 2147483647; };
const p = (d, f, x = '') => `<path d="${d}" fill="${f}" ${x}/>`;
const line = (d, c, w) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
const at = (x, y, s, body) => `<g transform="translate(${x} ${y}) scale(${s})">${body}</g>`;

function blocks(W, base, lo, hi, wlo, whi, fill, lit, density = .3) {
  let d = '', w = '';
  for (let x = -20; x < W;) {
    const bw = rnd(wlo, whi), h = rnd(lo, hi), top = base - h;
    d += `M${x | 0} ${base}V${top | 0}h${bw | 0}V${base}Z`;
    if (rnd(0, 1) > .6) d += `M${x + bw * .3 | 0} ${top + 1 | 0}v-14h${bw * .25 | 0}v14Z`;
    if (lit) for (let yy = top + 12; yy < base - 18; yy += 17) for (let xx = x + 8; xx < x + bw - 9; xx += 14) if (rnd(0, 1) < density) w += `M${xx | 0} ${yy | 0}h6v8h-6Z`;
    x += bw + rnd(0, 6);
  }
  return p(d, fill) + (w ? p(w, lit) : '');
}
function trees(W, base, h, fill) {
  let d = `M0 ${base}`;
  for (let x = 0; x < W; x += 46) d += `q23 ${-rnd(h * .5, h)} 46 0`;
  return p(d + 'V600H0Z', fill);
}
const palm = (x, y, s, c) => at(x, y, s, p('M-5 0Q4-70-3-140l6 0Q12-70 6 0Z', c) + line('M0-140q-34-26-62 0M0-140q-22-38-54-32M0-140q8-36 42-38M0-140q34-24 62 4M0-140q-26-4-42 30M0-140q28 2 40 34', c, 9));
const boat = (x, y, s, c, sail) => at(x, y, s, (sail ? p('M-6-14V-120Q60-86 52-20Z', sail) + line('M-6-10V-128', c, 5) : '') + p('M-96-16Q0 18 96-22q-16 40-52 42h-92Q-80 18-96-16Z', c) + p('M-62-8q28-36 58-2Z', c));
const dome = (x, y, r, c) => p(`M${x - r * .8} ${y}q${-r * .45} ${-r * .75} ${r * .3} ${-r * 1.15}q${r * .42} ${-r * .28} ${r * .5} ${-r * .6}q${r * .08} ${r * .32} ${r * .5} ${r * .6}q${r * .75} ${r * .4} ${r * .3} ${r * 1.15}Z`, c);
const arches = (x, y, n, w, h, gap, c) => { let d = ''; for (let i = 0; i < n; i++) { const X = x + i * (w + gap); d += `M${X} ${y}v${-h + w / 2}a${w / 2} ${w / 2} 0 0 1 ${w} 0V${y}Z`; } return p(d, c); };
const minaret = (x, y, h, c) => p(`M${x - 9} ${y}V${y - h}h18V${y}ZM${x - 14} ${y - h}h28v-8h-28ZM${x - 7} ${y - h - 8}v-18h14v18Z`, c) + dome(x, y - h - 26, 9, c);
const water = (W, y, c, glint) => { let d = ''; for (let i = 0; i < 26; i++) d += `M${rnd(0, W) | 0} ${rnd(y + 14, 594) | 0}h${rnd(30, 130) | 0}`; return p(`M0 ${y}h${W}V600H0Z`, c) + `<path d="${d}" stroke="${glint}" stroke-width="2.500" opacity=".5"/>`; };
const mover = (body, cls = '', delay = 0) => `<g class="drift ${cls}" style="animation-delay:${delay}s">${body}</g>`;

/* each period returns [far 1600, mid 2000, near 2560] at 600 high */
const eras = [
  () => {
    const f = '#a3997f', m = '#63604f', d = '#5b5848', n = '#2c2f2a';
    const hut = (x, y, s) => at(x, y, s, p('M-58 0v-46H58V0Z', d) + p('M-82-40Q-40-62 0-100 40-62 82-40 0-54-82-40Z', m) + p('M-12 0v-34h24V0Z', n));
    const mosque = p('M790 470V360h420v110Z', m) + [860, 1000, 1140].map((x, i) => dome(x, 362, i === 1 ? 62 : 48, m)).join('') + [784, 1216].map(x => minaret(x, 470, 176, m)).join('') + arches(828, 470, 5, 52, 84, 21, n);
    return [`<circle cx="1120" cy="250" r="46" fill="#fff3d2"/>` + trees(1600, 470, 120, '#b9ad90') + trees(1600, 490, 70, f),
      trees(2000, 474, 90, '#837d68') + mosque + [250, 420, 560, 1390, 1560, 1760].map((x, i) => hut(x, 476, .8 + i % 3 * .14)).join('') + [660, 1310, 1660, 120].map((x, i) => palm(x, 480, 1.1 + i * .12, d)).join('') + p('M0 470h2000v130H0Z', d),
      water(2560, 512, '#7e7a69', '#f0dcb0') + mover(boat(0, 540, .8, n, '#d9c7a0'), 'slow', -40) + boat(1500, 568, 1.1, n, '#e7d6b0') + boat(930, 556, .8, n) + palm(300, 606, 2.1, n) + palm(2230, 606, 2.3, n) + p('M0 600v-30q200-30 460 30ZM2060 600q240-54 500-24v24Z', n)];
  },
  () => {
    const m = '#7d4a4d', d = '#5b343c', n = '#33202a', l = '#ffdca6';
    const palace = p('M640 470V372h720v98Z', m) + p('M632 372h736v-12H632ZM880 372v-66h240v66ZM872 306h256v-12H872Z', m) + p('M940 296v-34h120v34Z', d) + dome(1000, 264, 66, m)
      + arches(664, 462, 6, 22, 40, 12, l) + arches(1140, 462, 6, 22, 40, 12, l) + arches(664, 412, 6, 22, 32, 12, d) + arches(1140, 412, 6, 22, 32, 12, d) + arches(898, 366, 5, 28, 46, 16, l) + arches(905, 456, 5, 26, 66, 15, d) + p('M900 470h200l46 34H854Z', d);
    const lamp = x => line(`M${x} 512V420`, n, 5) + p(`M${x - 9} 420h18l-4-24h-10Z`, l) + p(`M${x - 11} 396h22l-11-12Z`, n);
    const steamer = p('M-170 0h330q-10 34-40 36h-250q-30-4-40-36ZM-120-4v-34h220v34ZM-96-42v-24h160v24Z', n) + p('M-20-66v-58h26v58Z', d) + arches(-108, -10, 8, 14, 20, 11, l) + p('M-8-130q-10-34-60-34 10-26-40-32-60-4-80-34 60 4 100 8 60 4 60 34 40 10 32 58Z', '#fff', 'opacity=".28"');
    return [blocks(1600, 480, 40, 120, 50, 110, '#c99a8b') + dome(420, 380, 34, '#c99a8b') + dome(1290, 372, 40, '#c99a8b') + minaret(1200, 480, 150, '#c99a8b'),
      blocks(660, 474, 50, 120, 60, 110, d, l, .16) + `<g transform="translate(1370 0)">${blocks(630, 474, 50, 130, 60, 110, d, l, .16)}</g>` + palace + trees(2000, 500, 26, d) + [560, 740, 1260, 1440, 200, 1800].map(lamp).join(''),
      water(2560, 520, '#8a5c5c', '#ffdcb8') + mover(at(0, 540, .8, steamer), 'slow', -30) + boat(1620, 574, 1, n) + boat(820, 566, .8, n) + palm(260, 610, 2, n) + p('M0 600v-22q190-20 380 22ZM2200 600q160-30 360-16v16Z', n)];
  },
  () => {
    const m = '#4f6f88', d = '#34516a', n = '#1b2f41', l = '#fff2c4';
    const cyl = (x, w, h) => p(`M${x} 478V${478 - h}h${w}V478Z`, '#7f98aa') + p(`M${x + w * .7} 478V${478 - h}h${w * .3}V478Z`, '#6a8598');
    const sangsad = p('M600 486h800v14H600Z', '#8fa6b5') + cyl(640, 130, 118) + cyl(1230, 130, 118) + cyl(760, 130, 164) + cyl(1110, 130, 164) + cyl(880, 240, 206) + p('M900 272h200l-22-26H922Z', '#8fa6b5')
      + p('M690 440l28-52 28 52ZM1260 440l28-52 28 52ZM1140 356h66v84h-66ZM790 440v-60a34 34 0 0 1 68 0v60Z', d) + `<circle cx="1000" cy="366" r="52" fill="${d}"/>` + p('M940 478v-44h120v44Z', d);
    const rick = p('M-34-26q-2-44 34-46 30 2 32 30l-20 4v18h-36Z', n) + line('M12-22 52-20M52-20 44-52l12-6', n, 5) + `<g fill="none" stroke="${n}" stroke-width="5"><circle cx="-12" cy="-14" r="15"/><circle cx="54" cy="-14" r="14"/></g>` + p('M20-46q-2-24 8-28l10 26-8 24Z', n) + `<circle cx="27" cy="-82" r="8" fill="${n}"/>`;
    const bus = p('M-110-14v-74q0-10 10-10H96q12 0 14 14v70Z', n) + p('M-98-84h26v28h-26ZM-64-84h26v28h-26ZM-30-84h26v28H-30ZM4-84h26v28H4ZM38-84h26v28H38ZM74-84h28l4 28H74Z', '#9fc0d4') + `<g fill="${n}" stroke="#7f98aa" stroke-width="4"><circle cx="-66" cy="-12" r="14"/><circle cx="66" cy="-12" r="14"/></g>`;
    const poles = [200, 700, 1200, 1700, 2200].map(x => line(`M${x} 560V360M${x - 34} 376h68M${x - 26} 394h52`, n, 6)).join('') + [376, 394].map(y => line('M-300 ' + y + [200, 700, 1200, 1700, 2200, 2700].map(x => `Q${x - 250} ${y + 46} ${x} ${y}`).join(''), n, 2)).join('');
    return [blocks(1600, 490, 90, 230, 50, 100, '#a3bfd0') + blocks(1600, 490, 50, 140, 40, 80, '#86a7bd'),
      blocks(600, 486, 120, 280, 70, 110, m, l, .22) + `<g transform="translate(1400 0)">${blocks(620, 486, 120, 280, 70, 110, m, l, .22)}</g>` + sangsad + trees(620, 498, 34, d) + `<g transform="translate(1390 0)">${trees(640, 498, 34, d)}</g>` + water(2000, 500, '#7fa3b8', '#fff'),
      poles + p('M0 556h2560v44H0Z', n) + mover(at(0, 562, 1, bus), '', -8) + at(1480, 562, 1.1, rick) + at(1010, 562, 1.1, rick) + mover(at(0, 584, 1.2, rick), 'slow', -36)];
  },
  () => {
    const m = '#2f7a80', d = '#1d5a62', n = '#0e3a42', g = '#4f9a76', l = '#e9fff0';
    const tower = (x, w, h, s) => { let r = p(`M${x} 500V${500 - h + 40}q0-40 ${w / 2}-40t${w / 2} 40V500Z`, s ? m : d); for (let y = 500 - h + 66; y < 470; y += 46) r += p(`M${x - 9} ${y}h${w + 18}v7H${x - 9}Z`, l, 'opacity=".55"') + p(`M${x - 9} ${y}q${w * .15}-20 ${w * .3} 0 ${w * .2}-26 ${w * .4} 0 ${w * .15}-16 ${w * .3} 0l18 0Z`, g); return r; };
    const train = p('M-240 0v-30q0-12 12-12H170q46 4 70 42Z', '#f3fbf8') + p('M-226-34H168l22 16H-226Z', n);
    const taxi = p('M-40 0q4-20 36-20 34 0 44 20-40 12-80 0Z', '#f3fbf8') + p('M-10-16q24-4 34 10H-10Z', n) + line('M-52-10h-16M44-10h18', '#f3fbf8', 4);
    const via = p('M0 432h2560v16H0Z', n) + p([...Array(11)].map((_, i) => `M${i * 250 + 90} 448h44l-12 26v126h-20V474Z`).join(''), n);
    const solar = x => line(`M${x} 600v-70`, n, 9) + p(`M${x - 80} 536 ${x + 70} 500l12 12-150 38Z`, '#5fb7c4') + p(`M${x - 80} 536l12 14-2 5-14-14Z`, n);
    return [blocks(1600, 500, 140, 330, 34, 70, '#a9d6d0') + p('M1180 500q20-300 40-400 20 100 40 400ZM330 500q16-260 30-340 14 80 30 340Z', '#93c8c5'),
      [[90, 100, 250], [230, 84, 340], [360, 110, 220], [560, 96, 300], [700, 120, 380], [870, 92, 290], [1000, 130, 440], [1170, 96, 320], [1300, 116, 260], [1470, 90, 360], [1610, 120, 280], [1780, 100, 330]].map((t, i) => tower(...t, i % 2)).join('') + trees(2000, 512, 60, g) + mover(at(0, 190, .8, taxi), '', -12) + mover(at(0, 120, .55, taxi), 'slow', -50),
      mover(at(0, 431, 1, train), '', -24) + via + trees(2560, 590, 60, '#1f5c50') + [420, 900, 1660, 2140].map(solar).join('')];
  },
  () => {
    const m = '#2b3585', d = '#1c2360', n = '#0a0e2c', l = '#a9f0ff', v = '#c9b8ff';
    const spire = (x, w, h, c) => p(`M${x - w} 520Q${x - w * .25} ${520 - h * .45} ${x} ${520 - h}Q${x + w * .25} ${520 - h * .45} ${x + w} 520Z`, c) + line(`M${x} ${520 - h * .8}V${520 - h * .15}`, l, 2.5) + `<ellipse cx="${x}" cy="${520 - h * .5}" rx="${w * .8}" ry="8" fill="${c}"/><ellipse cx="${x}" cy="${518 - h * .5}" rx="${w * .74}" ry="3" fill="${l}"/>`;
    const isle = (x, y, s) => at(x, y, s, p('M-150 0Q-90 60 0 92 90 60 150 0Z', d) + p('M-150 0a150 14 0 0 1 300 0 150 14 0 0 1-300 0Z', '#4e8c8f') + p('M-60 0v-70a60 60 0 0 1 120 0V0Z', v, 'opacity=".35"') + p('M-30 0v-56h16V0ZM-4 0v-84h16V0ZM22 0v-48h14V0Z', l, 'opacity=".9"') + p('M-10 92l10 40 10-40Z', l, 'opacity=".5"'));
    let st = ''; for (let i = 0; i < 90; i++) st += `<circle cx="${rnd(0, 1600) | 0}" cy="${rnd(-260, 320) | 0}" r="${rnd(.7, 2).toFixed(1)}"/>`;
    return [`<g fill="#fff">${st}</g><circle cx="1190" cy="90" r="78" fill="#d9d4f2"/><circle cx="1222" cy="72" r="78" fill="#1a2358" opacity=".55"/><path d="M-60 330Q800-190 1660 330" fill="none" stroke="#7f8be0" stroke-width="9"/><path d="M-60 330Q800-190 1660 330" fill="none" stroke="#dfe6ff" stroke-width="2"/>` + [120, 300, 470, 640, 900, 1080, 1290, 1480].map((x, i) => spire(x, 44, 200 + i * 67 % 170, '#3c4697')).join(''),
      [[140, 80, 330], [360, 70, 260], [610, 90, 400], [1000, 130, 500], [1330, 90, 380], [1580, 74, 290], [1830, 86, 350]].map(([x, w, h]) => spire(x, w, h, m)).join('') + line('M610 330Q800 250 1000 300 1180 250 1330 336', v, 5) + p('M0 516h2000v84H0Z', d) + isle(800, 190, .7) + isle(1230, 130, .5),
      mover(line('M-90 380H0', l, 5) + line('M-60 402h40', v, 4), '', -6) + mover(line('M-90 300H-20', v, 4), '', -28) + isle(420, 380, 1.1) + isle(2160, 350, 1.2) + p('M0 600v-46q320-44 640-10t640-14 640 12 640-16v74Z', n) + arches(80, 596, 30, 34, 26, 48, l)];
  }
];
window.drawCity = host => {
  const width = [1600, 2000, 2560], layers = [[], [], []];
  const all = eras.map(f => f());
  width.forEach((w, k) => all.forEach((e, i) => {
    host.insertAdjacentHTML('beforeend', `<svg viewBox="0 0 ${w} 600">${e[k]}</svg>`);
    layers[k][i] = host.lastElementChild;
  }));
  return { layers, ratio: width.map(w => w / 1600) };
};
}
