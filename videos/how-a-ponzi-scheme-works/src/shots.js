// THE PER-VIDEO FILE: "How a Ponzi scheme works". One shot per script line, moments pinned to spoken words.
// draw(lt, d, t): lt = seconds into the shot, d = its length, t = film time. Pure functions of time, no state.
import { ctx, C, W, H, clamp, lerp, seg, eo, eio, eob, rnd } from './core/lib.js';
import { L, Wd } from './core/timing.js';
import * as K from './core/kit.js';

const { person, CAST: P, ARM } = K;
const pop = (lt, a, d = 0.3) => (lt <= a ? 0 : eob(seg(lt, a, a + d)));
const mix = (a, b, u) => a.map((v, i) => lerp(v, b[i], u));
const TOWN = ['farmer', 'pony', 'grandpa', 'curly', 'lady', 'builder', 'guy'];

export function buildShots() {
  const shots = [], cues = [];
  const cue = (t, type, o = {}) => cues.push({ t, type, ...o });
  const cut = (i) => (i === 0 ? 0 : L(i) - 0.08);
  const on = (w, i) => Wd(w, i) - cut(i);
  const add = (i, o) => { shots.push({ id: 'S' + String(i + 1).padStart(2, '0'), at: cut(i), ...o }); if (i) cue(cut(i), 'whoosh', { gain: 0.35 }); };
  const stand = (c = '#D9A9B5') => { K.flat(c); K.glow(540, 680, 760, 'rgba(255,255,255,.14)'); K.boothBack(540, 1090, 960); };
  const old = { ...P.slick, hat: 'boater', c: '#4A4038', c2: '#8C2F35' };

  // 0 · the pitch
  { const a = on('hundred', 0);
    add(0, { cam: [540, 760], zoom: 0.1, note: 'con man leans over his stand', draw(lt, d, t) {
      stand(); const u = eo(seg(lt, 0.1, 0.45));
      person({ ...P.slick, x: 540, y: 800, s: 1.06, t, talk: lt < d - 0.15, mouth: 'grin', brow: 'up', legs: false, tilt: 0.05 * u, armL: ARM.hip(-1), armR: mix([116, 270, 30], [260, 60, 60], u) });
      K.boothFront(540, 1090, 960, 'EASY MONEY');
      const h = pop(lt, a, 0.3); if (h > 0) K.bill(812, 800 + Math.sin(t * 4) * 8, 0.85 * h, 0.1, '100');
    } }); cue(a, 'pop'); }

  // 1 · 100 becomes 150
  { const a = on('forty', 1), b = on('hundred', 1);
    add(1, { cam: [540, 620], zoom: 0.1, note: 'day counter spins to 45, $100 flips to $150', draw(lt, d, t) {
      K.flat('#E2B552'); K.rays(540, 470, t, 'rgba(255,255,255,.2)'); ctx.fillStyle = '#B9853A'; ctx.fillRect(-400, 1150, 2000, 1200); K.stroke([[-100, 1150], [540, 1153], [1200, 1150]]);
      const day = Math.round(45 * eio(seg(lt, a, b - 0.25))), f = seg(lt, b - 0.1, b + 0.25), won = f > 0.5;
      K.title(`DAY ${day}`, 540, 190, 110, C.white);
      ctx.save(); ctx.translate(540, 425); ctx.scale(Math.max(0.03, Math.abs(Math.cos(f * Math.PI))), 1); K.bill(0, 0, (won ? 2.6 : 2.2) + Math.sin(t * 4) * 0.03, 0, won ? '150' : '100'); ctx.restore();
      if (won) K.ticks(540, 425, 350, C.white, 3, -3.5, -2.8), K.ticks(540, 425, 350, C.white, 3, -0.34, 0.36);
      K.ground(540, 1262, 130); person({ ...P.penny, x: 540, y: 878, s: 0.66, t, eyes: won ? 'wide' : 'n', mouth: won ? 'o' : 'line', brow: 'up', armL: won ? [-130, -20, 110] : undefined, armR: won ? [130, -20, 110] : undefined });
    } }); cue(cut(1) + a, 'slide', { dur: 0.8, gain: 0.5 }); cue(cut(1) + b + 0.1, 'sparkle', { dur: 0.8 }); }

  // 2 · Penny pays in · 3 · he pays out
  const deal = (i, t, u, { back }) => {   // u 0..1 = the cash crossing the counter
    stand(back ? '#A9C9B0' : '#D9A9B5');
    const win = back && u > 0.85;
    person({ ...P.slick, x: 745, y: 805, s: 0.98, t, look: -0.7, mouth: 'grin', brow: back ? 'up' : undefined, eyes: !back && u > 0.8 ? 'happy' : 'n', legs: false, armL: mix([-110, 260, 30], [-215, 110, 40], back ? 1 - Math.max(0, u - 0.8) * 3 : seg(u, 0.3, 0.8)), armR: ARM.hip(1) });
    K.boothFront(540, 1090, 960, 'EASY MONEY');
    K.ground(270, 1300, 150, 0.3);
    person({ ...P.penny, x: 270, y: 785, s: 0.87, t, look: 0.75, eyes: win ? 'happy' : 'n', mouth: win ? 'grin' : 'smile', brow: 'up', armL: win ? ARM.up(-1) : undefined, armR: win ? [190, -60, 60] : mix([150, 200, 40], [225, 110, 40], back ? seg(u, 0, 0.5) : 1 - seg(u, 0.7, 1)) });
  };
  { const a = on('amazing', 2);
    add(2, { cam: [540, 800], note: 'Penny hands over $100', draw(lt, d, t) {
      const u = eio(seg(lt, a - 0.2, a + 0.45)); deal(2, t, u, { back: false });
      K.bill(lerp(470, 560, u), lerp(880, 905, u) - Math.sin(u * Math.PI) * 30, 0.75, lerp(-0.15, 0.1, u), '100');
    } }); cue(cut(2) + a, 'slide', { dur: 0.5, gain: 0.5 }); }
  { const a = on('pays', 3);
    add(3, { cam: [440, 800], zoom: 0.08, note: 'he pays $150, confetti', draw(lt, d, t) {
      const u = eio(seg(lt, a - 0.35, a + 0.1)); deal(3, t, u, { back: true });
      const g = 270 + 0.87 * 190, h = 785 - 0.87 * 60; for (const k of [0, 1]) K.bill(lerp(560, u > 0.85 ? g : 470, u) + k * 26, lerp(905, u > 0.85 ? h : 880, u) - k * 30, 0.72, -0.12 + k * 0.18, k ? '50' : '100');
      if (lt > a) K.confetti(lt - a + 0.25, 60);
    } }); cue(cut(3) + a, 'sparkle', { dur: 1 }); cue(cut(3) + a + 0.05, 'pop'); }

  // 4 · the office is a prop
  { const a = on('invested', 4);
    add(4, { cam: [540, 850], note: 'fake office wall falls over', draw(lt, d, t) {
      K.street('#CFE0DC', '#9DAA6B', { y: 1000, t });
      const u = seg(lt, a - 0.1, a + 0.28), sy = 1 - u * u;
      if (u > 0) { const q = 1 - sy; for (const x of [200, 560]) K.stroke([[x, 1120], [x + 60, lerp(1120, 860, q)]], 14, '#6A442B'); K.bush(900, 1040, 0.6); }
      K.at(430, 1130, 1, () => {
        K.shape(K.box(-400, -800, 800, 800, 4), '#7C9AB5', { shade: [30, 0] }); K.board('INVESTMENTS', 0, -700, 0.95, 0, C.cream);
        K.shape(K.box(-330, -570, 340, 260, 3), C.white); K.stroke([[-300, -350], [-220, -400], [-150, -380], [-40, -520]], 14, '#3A9A52'); K.stroke([[-76, -516], [-40, -520], [-38, -482]], 14, '#3A9A52');
        K.shape(K.box(90, -570, 250, 560, 3), '#8A5433'); for (let r = 0; r < 4; r++) { for (let b = 0; b < 6; b++) K.shape(K.box(104 + b * 37, -540 + r * 138 + (b % 3) * 8, 33, 100 - (b % 3) * 8, 1), ['#B8323A', '#3F8F7B', '#E9B93C', '#5B7FB0'][(b + r) % 4], { w: 5 }); K.stroke([[92, -436 + r * 138], [338, -436 + r * 138]], 8); }
        K.shape(K.box(-330, -250, 340, 60, 2), '#A9683F'); K.shape(K.box(-310, -190, 300, 180, 2), '#8A5433');
      }, 0, Math.max(0.02, sy));
      if (u >= 1) for (const [x, s, k] of [[90, 1, 0], [330, 1.3, 1], [620, 1.1, 2]]) { const v = clamp((lt - a - 0.28) * 2); ctx.globalAlpha = 1 - v; K.cloud(x + (k - 1) * v * 60, 1130 - v * 60, s * (0.5 + v * 0.5), '#E5DCC8'); ctx.globalAlpha = 1; }
      K.ground(880, 1292, 130); person({ ...P.slick, x: 880, y: 800, s: 0.83, t, look: u > 0.3 ? -0.7 : 0, eyes: u > 0.3 ? 'wide' : 'n', mouth: u > 0.3 ? 'wobble' : 'grin', brow: u > 0.3 ? 'worry' : 'up', sweat: u >= 1, armL: u > 0.3 ? [-130, -20, 110] : ARM.out(-1), armR: ARM.hip(1) });
    } }); cue(cut(4) + a + 0.25, 'slam'); }

  // 5 · where the money really came from
  { const a = on('took', 5), b = on('next', 5), c = on('two', 5);
    add(5, { cam: [540, 860], zoom: 0.06, note: 'cash: two new people → con man → Penny', draw(lt, d, t) {
      K.street('#BFDDE6', '#8FA860', { y: 980, t });
      const y = 905, s = 0.62, got = lt > c + 0.75, hx = (k) => 640 - 150 * s;
      for (const x of [130, 375, 650, 930]) K.ground(x, y + 590 * s, 92);
      const give = (k) => eio(seg(lt, a + k * 0.28, a + 0.5 + k * 0.28)), pass = (k) => eio(seg(lt, c + k * 0.15, c + 0.5 + k * 0.15));
      person({ ...P.farmer, x: 130, y, s, t, look: 0.8, mouth: 'smile', armR: mix([200, 90, 40], [130, 260, 30], give(1)) });
      person({ ...P.builder, x: 375, y, s, t, look: 0.8, mouth: 'smile', armR: mix([190, 90, 40], [130, 260, 30], give(0)) });
      person({ ...P.slick, x: 650, y, s, t, look: lt > c ? 0.8 : -0.8, mouth: 'grin', eyes: got ? 'happy' : 'n', armL: [-190, 100, 50], armR: [190, 100, 50] });
      person({ ...P.penny, x: 930, y, s, t, look: -0.7, mouth: got ? 'grin' : 'smile', eyes: got ? 'happy' : 'n', armL: [-130, 100, 50] });
      for (const k of [1, 0]) { const g = give(k), p = pass(k), x0 = k ? 255 : 495; let x = lerp(x0, 545, g), by = lerp(960, 965 - k * 24, g) - Math.sin(g * Math.PI) * (k ? 330 : 60); if (p > 0) { x = lerp(545, 838, p); by = lerp(965 - k * 24, 965 - k * 24, p) - Math.sin(p * Math.PI) * 330; } K.bill(x, by, 0.52, (x - 540) / 2400, '100'); }
      const n = pop(lt, b, 0.25), m = pop(lt, c + 0.3, 0.25);
      if (n > 0) for (const x of [130, 375]) K.hand('NEW', x, 625, 100 * n, C.yellow, { outline: 20 });
      if (m > 0) K.hand('OLD', 930, 610, 100 * m, C.white, { outline: 20 });
    } }); cue(cut(5) + a, 'slide', { dur: 0.6, gain: 0.5 }); cue(cut(5) + b, 'pop'); cue(cut(5) + c, 'slide', { dur: 0.6, gain: 0.5 }); cue(cut(5) + c + 0.3, 'pop'); }

  // 6 · word of mouth
  { const a = on('friends', 6) - 0.15, b = on('theirs', 6) - 0.25;
    add(6, { cam: [540, 800], note: 'Penny tells friends, they tell theirs', draw(lt, d, t) {
      K.street('#F0D9A8', '#A5AE68', { y: 800, t });
      if (lt > 0.1) K.bubble('It really works!', 540, 245, 84, 560, 395, seg(lt, 0.15, 0.7), pop(lt, 0.1, 0.2));
      const row2 = [170, 540, 910], row3 = [110, 325, 540, 755, 970];
      const who = (k, x, y, s, a0, i) => { const u = pop(lt, a0 + i * 0.07, 0.28); if (u <= 0) return; K.at(x, y + 590 * s, 1, () => { K.ground(0, 0, 84); person({ ...k, x: 0, y: -590 * s, s, t, look: (540 - x) / 600, talk: lt > b && i % 2 === 0, eyes: i % 2 ? 'happy' : 'n', mouth: 'smile', brow: 'up' }); }, 0, u); };
      const arc = (x0, y0, x1, y1, a0) => { const u = eio(seg(lt, a0 - 0.25, a0 + 0.1)); if (u <= 0) return; const pts = []; for (let i = 0; i <= 12; i++) { const k = i / 12 * u; pts.push([lerp(x0, x1, k), lerp(y0, y1, k) - Math.sin(k * Math.PI) * 70]); } K.stroke(pts, 18); K.stroke(pts, 9, C.yellow); };
      person({ ...P.penny, x: 540, y: 580, s: 0.52, t, talk: lt < a + 0.3, mouth: 'smile', eyes: lt > a + 0.3 ? 'happy' : 'n', brow: 'up', armL: ARM.out(-1), armR: ARM.out(1) });
      row2.forEach((x, i) => { if (x !== 540) arc(540 + Math.sign(x - 540) * 90, 560, x, 660, a); });
      row2.forEach((x, i) => who(P[['pony', 'guy', 'lady'][i]], x, 810, 0.5, a, i));
      row3.forEach((x, i) => who({ ...P[['grandpa', 'curly', 'builder', 'farmer', 'pony'][i]], ...(i === 4 ? { hairC: '#D9B25A', c: '#8D6AA0' } : {}) }, x, 1000, 0.5, b, i));
    } }); [0, 1, 2].forEach((i) => cue(cut(6) + a + i * 0.07, 'pop', { gain: 0.5 })); [0, 2, 4].forEach((i) => cue(cut(6) + b + i * 0.07, 'pop', { gain: 0.5 })); }

  // 7 · it has to keep doubling
  { const times = [0.05, 0.25, 0.45, 0.65, 0.82];
    add(7, { cam: [540, 800], zoom: 0.07, note: 'crowd doubles 2 → 32, he sweats', draw(lt, d, t) {
      const k = lt / d; K.flat('#C98A5E'); K.night(k * 0.5, '60,24,50'); K.glow(540, 560, 700, 'rgba(255,255,255,.09)'); ctx.fillStyle = 'rgba(40,20,30,.35)'; ctx.fillRect(-400, 860, 2000, 1400); K.stroke([[-100, 860], [1200, 862]]);
      let st = 0; times.forEach((v, i) => { if (k >= v) st = i + 1; }); const n = st ? 2 ** st : 0, last = st ? times[st - 1] * d : 0;
      const w = k > 0.45; person({ ...P.slick, x: 540 + (w ? Math.sin(t * 44) * 3 : 0), y: 600, s: 0.7, t, look: Math.sin(t * 5) * (w ? 0.7 : 0.2), eyes: w ? 'wide' : 'n', mouth: w ? 'wobble' : 'grin', brow: w ? 'worry' : 'up', sweat: w, armL: w ? [-138, -60, 130] : ARM.out(-1), armR: w ? [138, -60, 130] : ARM.out(1) });
      for (let i = 0; i < n; i++) { const r = Math.floor(i / 8), cIn = Math.min(8, n - r * 8), col = i % 8, x = 540 + (col - (Math.min(8, Math.max(cIn, n < 8 ? n : 8)) - 1) / 2) * 128, y = 905 + r * 78; const isNew = i >= n / 2, u = isNew ? pop(lt, last, 0.22) : 1; if (u <= 0) continue;
        K.at(x, y + 168, 1, () => person({ ...P[TOWN[(i * 3 + r) % 7]], x: 0, y: -168, s: 0.285, t, seed: i, mouth: 'smile', eyes: i % 3 ? 'n' : 'happy', c: ['#5E7F9C', '#B55443', '#3F8F7B', '#8D6AA0', '#C99B3E'][(i * 2 + r) % 5] }), 0, u); }
      if (n) K.title(`${n} PEOPLE`, 540, 215, 120 * (1 + 0.12 * (1 - seg(lt, last, last + 0.2))), st > 3 ? C.yellow : C.white);
    } }); times.forEach((v) => cue(cut(7) + v * (cut(8) - cut(7)), 'pop')); }

  // 8 · Boston, 1920
  { const a = on('Charles', 8), m = on('millions', 8);
    add(8, { cam: [540, 820], zoom: 0.08, note: 'Ponzi in a boater hat, cash piles up', draw(lt, d, t) {
      K.flat('#DCCBA4'); 
      K.brick(130, 1010, 360, 560, '#8E5A48', 1); K.brick(960, 1010, 380, 620, '#7E6650', 2); K.brick(545, 1010, 470, 480, '#A5624C', 3);
      K.shape(K.round(470, 740, 150, 280, [75, 75, 0, 0]), '#4B3324'); ctx.fillStyle = '#A99878'; ctx.fillRect(-400, 1010, 2000, 1400); K.stroke([[-100, 1010], [1200, 1012]]); K.stroke([[-100, 1060], [1200, 1062]], 5);
      for (const [k, x, l] of [['grandpa', 130, 0.8], ['lady', 950, -0.8]]) { K.ground(x, 1230, 80); person({ ...P[k], x, y: 890, s: 0.575, t, look: l, mouth: 'o', brow: 'up', c: k === 'lady' ? '#7A8B6F' : '#6B5742' }); }
      const u = eo(seg(lt, a - 1.1, a)); K.ground(lerp(1300, 540, u), 1285, 130); person({ ...old, x: lerp(1300, 540, u), y: 810 - Math.abs(Math.sin(u * 9)) * 26 * (1 - u), s: 0.805, t, mouth: 'grin', eyes: lt > m ? 'happy' : 'n', brow: 'up', armL: lt > m ? ARM.out(-1) : ARM.hip(-1), armR: lt > m ? ARM.out(1) : ARM.hip(1) });
      [[300, 1270, 4], [780, 1270, 5], [180, 1300, 3], [900, 1300, 3]].forEach(([x, y, n], i) => { const v = pop(lt, m - 0.05 + i * 0.1, 0.28); if (v > 0) K.at(x, y, 1, () => K.stack(0, 0, n, 0.8, i), 0, v); });
      ctx.fillStyle = 'rgba(120,80,20,.14)'; ctx.fillRect(-400, -400, 2000, 2800);
      K.hand('Boston, 1920', 540, 215, 150, C.cream, { outline: 22 });
    } }); cue(cut(8) + a - 1.0, 'slide', { dur: 0.7, gain: 0.5 }); [0, 1, 2, 3].forEach((i) => cue(cut(8) + m + i * 0.1, 'thud', { gain: 0.45 })); }

  // 9 · everyone wants out
  { const a = on('asking', 9), b = on('money', 9);
    add(9, { cam: [540, 760], zoom: 0.1, note: 'angry faces at the door, he braces it', draw(lt, d, t) {
      K.room('#6E5A4C', '#45362F', 1130); K.glow(480, 620, 700, 'rgba(255,255,255,.06)');
      const hit = Math.max(0, Math.sin(t * 15)) * 9;
      ctx.save(); ctx.translate(hit, 0); K.shape(K.box(130, 400, 560, 740, 3), '#4A3022'); K.shape(K.box(160, 430, 500, 705, 3), '#8A5433');
      const win = K.round(200, 480, 420, 380, 10); K.shape(win, '#D8CBA8'); ctx.save(); ctx.clip(win);
      [['lady', 285, 740, 0.3], ['curly', 535, 740, -0.3], ['grandpa', 410, 845, 0]].forEach(([k, x, y, l], i) => person({ ...P[k], x: x - hit * 1.5, y: y + Math.sin(t * 12 + i * 2) * 12, s: 0.56, t, look: l, brow: 'angry', mouth: i === 1 ? 'frown' : 'scream', legs: false, armL: [-150, -230 + Math.sin(t * 15 + i) * 40, 60], armR: null })); ctx.restore(); ctx.strokeStyle = C.ink; ctx.lineWidth = 9; ctx.stroke(win);
      K.oval(620, 940, 20, 20, C.gold, 7); ctx.restore();
      K.ground(820, 1275, 140, 0.35); person({ ...old, x: 820 + hit, y: 790, s: 0.82, t, look: -0.2, eyes: 'wide', mouth: 'wobble', brow: 'worry', sweat: true, tilt: -0.06, armL: [-215, 60, 30], armR: [138, -20, 110] });
      if (lt > a) K.bubble("Where's my money?!", 430, 260, 78, 330, 560, seg(lt, a, a + 0.5), pop(lt, a, 0.2));
    } }); for (let k = 0; k < 5; k++) cue(cut(9) + 0.2 + k * 0.42, 'thud', { gain: 0.5 }); cue(cut(9) + a, 'pop'); }

  // 10 · nothing there
  { const a = on('there', 10), b = on('nothing', 10);
    add(10, { cam: [500, 700], zoom: 0.08, note: 'vault opens, a moth flies out', draw(lt, d, t) {
      K.room('#7C828E', '#50555F', 1130); const u = eio(seg(lt, a - 0.1, b + 0.1));
      K.vault(480, 620, 320, u * 0.62, () => { K.glow(480, 620, 300, 'rgba(255,255,255,.05)'); K.stroke([[160, 820], [800, 820]], 7); K.stroke([[700, 330], [660, 430], [780, 540]], 4, 'rgba(255,255,255,.5)'); K.stroke([[620, 300], [600, 480], [800, 620]], 4, 'rgba(255,255,255,.5)'); });
      K.ground(880, 1262, 120, 0.35); person({ ...old, x: 880, y: 800, s: 0.78, t, look: -0.7, eyes: 'wide', mouth: u > 0.9 ? 'wobble' : 'line', brow: 'worry', sweat: u > 0.9, armL: u > 0.9 ? [-138, -20, 110] : [-180, 100, 40], armR: u > 0.9 ? [138, -20, 110] : undefined });
      const v = seg(lt, b + 0.05, d + 0.2); if (v > 0) K.moth(lerp(480, 560, v) + Math.sin(v * 9) * 70, lerp(690, 330, v), lerp(0.7, 1.5, v), t);
    } }); cue(cut(10) + a, 'slide', { dur: 0.6 }); cue(cut(10) + b + 0.1, 'boing', { gain: 0.6 }); }

  // 11 · the modern version
  { const a = on('big', 11), b = on('no', 11);
    add(11, { cam: [540, 720], zoom: 0.1, note: 'same man, shades and a phone', draw(lt, d, t) {
      K.flat('#3E7F8C'); K.rays(540, 760, t, 'rgba(255,255,255,.07)'); ctx.fillStyle = '#2C5D68'; ctx.fillRect(-400, 1130, 2000, 1200); K.stroke([[-100, 1130], [1200, 1132]]);
      const u = eo(seg(lt, 0.15, 0.5)), g = eio(seg(lt, a - 0.2, a + 0.4)); K.ground(390, 1282, 150, 0.3);
      person({ ...P.slick, outfit: 'sweater', c: '#26262E', glasses: 'shades', x: 390, y: 730, s: 0.94, t, look: 0.25, talk: lt < d - 0.3, mouth: 'grin', armL: ARM.hip(-1), armR: mix([130, 260, 30], [270, 120, 50], u), holdR: () => { ctx.rotate(0.08); K.shape(K.round(-30, -330, 250, 400, 30), '#1E1E25'); const p = K.round(-12, -306, 214, 350, 14); K.shape(p, '#F4F6F4', { w: 5 }); K.hand('GAINS', 95, -262, 54); const P0 = [[8, -60], [60, -100], [100, -86], [180, -210]]; const n = []; P0.forEach((q, i) => { if (i === 0) n.push(q); else { const k = clamp(g * 3 - (i - 1)); if (k > 0) n.push([lerp(P0[i - 1][0], q[0], k), lerp(P0[i - 1][1], q[1], k)]); } }); if (n.length > 1) { ctx.strokeStyle = '#2E9A4E'; ctx.lineWidth = 15; ctx.lineJoin = 'round'; ctx.lineCap = 'round'; ctx.beginPath(); n.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.stroke(); } K.shape(K.round(20, -30, 150, 54, 14), '#2E9A4E', { w: 5 }); K.hand('JOIN', 95, -1, 42, C.white); } });
      if (lt > b - 0.1) K.bubble('Trust me, bro.', 560, 245, 92, 470, 400, seg(lt, b - 0.1, b + 0.3), pop(lt, b - 0.1, 0.2));
    } }); cue(cut(11) + a, 'sparkle', { dur: 0.7, gain: 0.6 }); cue(cut(11) + b - 0.05, 'pop'); }

  // 12 · Penny takes it back
  { const a = on('investor', 12), b = on('payout', 12);
    add(12, { cam: [430, 700], zoom: 0.12, note: 'Penny pulls her $100 back, looks at us', draw(lt, d, t) {
      K.flat('#E9DFC6'); K.glow(430, 660, 760, 'rgba(216,170,90,.16)'); ctx.fillStyle = '#C9AE7C'; ctx.fillRect(-400, 1130, 2000, 1200); K.stroke([[-100, 1130], [1200, 1132]]);
      const u = eio(seg(lt, a + 0.1, b)), sad = u > 0.5; K.ground(900, 1276, 120); K.ground(390, 1290, 150);
      person({ ...P.slick, outfit: 'sweater', c: '#26262E', glasses: 'shades', x: 900, y: 815, s: 0.78, t, look: -0.7, mouth: sad ? 'frown' : 'grin', brow: undefined, armL: mix([-260, 60, 40], [-170, 150, 50], u) });
      person({ ...P.penny, x: 390, y: 740, s: 0.93, t, look: lerp(0.7, 0, u), brow: sad ? 'angry' : 'up', mouth: lt > b + 0.35 ? 'smile' : 'line', armL: ARM.hip(-1), armR: mix([250, 100, 40], [40, 190, 90], u), holdR: () => K.bill(20, -20, 0.95, lerp(0.05, -0.12, u), '100') });
    } }); cue(cut(12) + a + 0.15, 'zip', { gain: 0.6 }); cue(cut(12) + b, 'slam', { gain: 0.6 }); }

  return { shots, cues };
}
