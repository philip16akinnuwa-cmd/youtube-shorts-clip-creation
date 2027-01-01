// THE PER-VIDEO FILE: "Your money isn't in the bank". One shot per script line, moments pinned to spoken words.
// draw(lt, d, t): lt = seconds into the shot, d = its length, t = film time. Pure functions of time, no state.
import { ctx, C, W, H, TAU, clamp, lerp, seg, eo, eio, eob, rnd } from './core/lib.js';
import { L, Wd } from './core/timing.js';
import * as K from './core/kit.js';

const { person, CAST, ARM } = K;
const P = CAST;
const pop = (lt, a, d = 0.3) => lt <= a ? 0 : eob(seg(lt, a, a + d));
const mix = (a, b, u) => a.map((v, i) => lerp(v, b[i], u));

export function buildShots() {
  const shots = [], cues = [];
  const cue = (t, type, o = {}) => cues.push({ t, type, ...o });
  const cut = (i) => (i === 0 ? 0 : L(i) - 0.08);
  const add = (id, i, o) => { shots.push({ id, at: cut(i), ...o }); if (i) cue(cut(i), 'whoosh', { gain: 0.35 }); return cut(i); };
  const on = (w, i) => Wd(w, i) - cut(i);

  // 0 · the host hands a bill to the banker
  { const give = on('put', 0), took = on('bank', 0);
    add('S01', 0, { cam: [540, 800], note: 'Penny hands over $100', draw(lt, d, t) {
      K.room('#E9DFC6', '#8C6A4C', 1180); K.glow(540, 560, 640, 'rgba(255,255,255,.2)');
      K.shape(K.box(190, 200, 700, 150, 4), '#39455A', { shade: [0, -24] }); K.hand('BANK', 540, 278, 130, C.cream);
      const u = eio(seg(lt, give, give + 0.55)), v = eio(seg(lt, took, took + 0.45));
      person({ ...P.banker, x: 800, y: 800, s: 0.92, t, look: -0.8, mouth: v > 0 ? 'smile' : 'line', brow: 'up', legs: false, armL: mix([-130, 250, 30], [-210, 130, 40], u) });
      person({ ...P.penny, x: 285, y: 800, s: 0.92, t, look: 0.8, mouth: 'smile', eyes: v > 0.6 ? 'happy' : 'n', legs: false, armR: mix([116, 240, 40], [190, 130, 40], u - v * 0.6) });
      K.bill(lerp(lerp(380, 530, u), 668, v), lerp(lerp(1010, 905, u), 930, v) - Math.sin(v * Math.PI) * 30, 0.85, lerp(-0.25, 0.06, u), '100');
      K.shape(K.box(-60, 1080, 1200, 70, 2), '#B97B4B'); K.shape(K.box(-60, 1150, 1200, 900, 2), '#8A5433', { shade: [0, -330], tone: 0.14 });
      for (const x of [60, 400, 740]) { ctx.strokeStyle = C.ink; ctx.lineWidth = 6; ctx.stroke(K.box(x, 1210, 280, 420, 3)); }
    } }); cue(give, 'slide', { dur: 0.5, gain: 0.5 }); cue(took + 0.3, 'pop'); }

  // 1 · what we imagine: a vault with our bill on a throne
  { const open = on('sits', 1) - 0.2;
    add('S02', 1, { cam: [540, 760], zoom: 0.12, note: 'vault opens, bill glows inside', draw(lt, d, t) {
      K.flat('#5B6675'); for (let y = 80; y < 1900; y += 210) for (let x = (y / 210 | 0) % 2 ? -160 : -20; x < 1200; x += 300) { ctx.strokeStyle = 'rgba(20,20,30,.28)'; ctx.lineWidth = 6; ctx.stroke(K.box(x, y, 286, 196, 3)); }
      const u = eio(seg(lt, open, open + 0.7));
      K.vault(540, 720, 400, u, () => {
        ctx.fillStyle = '#E3A93B'; ctx.fillRect(0, 200, W, 1100); K.rays(540, 720, t * 3, 'rgba(255,240,170,.4)');
        K.shape(K.box(420, 850, 240, 400, 3), C.cream, { shade: [30, 0] }); K.shape(K.smooth([[390, 850], [400, 800], [540, 785], [680, 800], [690, 850], [540, 862]]), '#B5303A', { shade: [12, -12] });
        K.bill(540, 700 + Math.sin(t * 3) * 12, 1.05, Math.sin(t * 1.5) * 0.05, '100');
      });
    } }); cue(cut(1) + open, 'slide', { dur: 0.7 }); cue(cut(1) + open + 0.6, 'sparkle', { dur: 0.8, gain: 0.6 }); }

  // 2 · nope: an empty vault
  add('S03', 2, { cam: [540, 800], zoom: 0.04, note: 'empty vault, Penny shocked', draw(lt, d, t) {
    K.flat('#3A3F4C'); K.glow(540, 700, 760, 'rgba(255,255,255,.05)');
    ctx.fillStyle = '#2B2E39'; ctx.fillRect(-400, 1120, 2000, 1200); K.stroke([[-100, 1120], [540, 1123], [1200, 1120]]);
    for (const k of [0, 1, 2]) K.stroke([[-20, 90 + k * 95], [80 + k * 50, 100 + k * 66], [150 + k * 95, -20]], 4, 'rgba(255,255,255,.5)'); K.stroke([[-20, -20], [180, 190]], 4, 'rgba(255,255,255,.5)'); K.stroke([[-20, -20], [90, 290]], 4, 'rgba(255,255,255,.5)'); K.stroke([[-20, -20], [310, 80]], 4, 'rgba(255,255,255,.5)');
    K.ground(760, 1170, 90); K.ground(440, 1250, 130, 0.35); K.coins(760, 1160, 1, 1.2);
    person({ ...P.penny, x: 440, y: 690, s: 0.95, t, look: 0.3, eyes: 'wide', mouth: 'scream', brow: 'worry', armL: [-150, -130, 120], armR: [150, -130, 120] });
    K.ticks(440, 550, 255 * pop(lt, 0, 0.18), C.white, 3, -2.9, -2.15); K.ticks(440, 550, 255 * pop(lt, 0, 0.18), C.white, 3, -0.99, -0.24);
  } }); cue(cut(2) + 0.05, 'boing', { gain: 0.7 });

  // 3 · the banker keeps a sliver
  { const k = on('little', 3);
    add('S04', 3, { cam: [540, 800], note: 'banker with the pile, one bundle set aside', draw(lt, d, t) {
      K.flat('#4E9CBF'); K.glow(540, 620, 900, 'rgba(255,255,255,.12)');
      const u = eio(seg(lt, k - 0.25, k + 0.2));
      person({ ...P.banker, x: 540, y: 720, s: 1.05, t, look: lerp(0.4, -0.7, u), mouth: 'smile', brow: 'up', legs: false, armL: mix([-120, 290, 40], [-270, 245, 50], u), armR: [200, 210, 40] });
      K.desk(540, 1090, 1000, 900);
      K.stack(700, 1040, 6, 0.95, 1); K.stack(560, 1070, 5, 0.95, 2); K.stack(830, 1075, 4, 0.95, 3);
      K.stack(lerp(480, 215, u), 1070, 1, 0.95, 4);
    } }); cue(cut(3) + k - 0.2, 'slide', { dur: 0.4 }); cue(cut(3) + k + 0.1, 'pop'); }

  // 4 · the rest goes out of the door to a home buyer
  { const g = on('lends', 4), b = on('house', 4);
    add('S05', 4, { cam: [560, 850], note: 'cash slides to the buyer, house pops up SOLD', draw(lt, d, t) {
      K.street('#BFDDE6', '#8FA860', { y: 1010, t });
      const h = pop(lt, b - 0.15, 0.35); if (h > 0) K.at(745, 1030, 1, () => K.house(0, 0, 1.15), 0, h);
      K.bush(1040, 1040, 0.6, '#71894C');
      const u = eio(seg(lt, g, g + 0.9));
      K.ground(330, 1262, 150); person({ ...P.guy, x: 330, y: 745, s: 0.875, t, look: lt > b ? 0.9 : -0.5, mouth: lt > b ? 'grin' : 'smile', eyes: lt > b ? 'happy' : 'n', brow: 'up', armL: lt > b ? ARM.up(-1) : [-150, 210, 40], armR: lt > b ? ARM.up(1) : [150, 210, 40] });
      const y = lerp(1240, lt > b ? 1240 : 1240, u); K.ground(lerp(-300, 560, u), 1244, 150); K.stack(lerp(-300, 560, u), y, 5, 1, 1);
      if (h > 0.5) K.board('SOLD', 820, 1120, 0.95 * pop(lt, b + 0.1, 0.25), -0.06, C.red, C.white);
    } }); cue(cut(4) + g, 'slide', { dur: 0.9 }); cue(cut(4) + b - 0.1, 'thud'); cue(cut(4) + b + 0.15, 'pop'); }

  // 5 · everyone calm
  { add('S06', 5, { cam: [540, 850], zoom: 0.07, note: 'happy town in front of the bank', draw(lt, d, t) {
      K.street('#BFDDE6', '#8FA860', { y: 980, t }); K.bank(540, 1010, 0.95); K.bush(70, 1030, 0.8); K.bush(1030, 1030, 0.8, '#71894C', 4);
      const ppl = [[P.farmer, 165, 910], [P.pony, 905, 910], [P.curly, 410, 950], [P.grandpa, 670, 950]];
      ppl.forEach(([p, x, y], i) => { const u = pop(lt, 0.45 + i * 0.28, 0.3); if (u <= 0) return; K.ground(x, y + 342, 110 * u); K.at(x, y + 340, 1, () => person({ ...p, x: 0, y: -340, s: 0.575, t, look: i % 2 ? -0.5 : 0.5, eyes: i % 2 ? 'happy' : 'n', mouth: 'smile', armR: i === 0 ? [180, -120 + Math.sin(t * 9) * 30, 60] : undefined }), 0, u); });
    } }); [0, 1, 2, 3].forEach((i) => cue(cut(5) + 0.5 + i * 0.28, 'pop', { gain: 0.5 })); }

  // 6 · one nervous person
  { const n = on('nervous', 6), w = on('wants', 6);
    add('S07', 6, { cam: [540, 760], zoom: 0.14, note: 'lady sweats, bubble types on', draw(lt, d, t) {
      const u = eo(seg(lt, n - 0.2, n + 0.2)); K.flat('#D9B968'); K.night(u * 0.5, '60,40,80'); K.glow(540, 700, 760, 'rgba(255,255,255,.1)');
      K.ground(540, 1812, 210); const sh = Math.sin(t * 46) * 5 * u;
      person({ ...P.lady, x: 540 + sh, y: 930, s: 1.5, t, look: u > 0.5 ? Math.sin(t * 5) * 0.6 : 0, eyes: u > 0.5 ? 'wide' : 'n', mouth: u > 0.5 ? 'wobble' : 'smile', brow: u > 0.5 ? 'worry' : undefined, sweat: u > 0.5, armL: mix([-112, 280, 26], [-120, -40, 120], u), armR: mix([112, 280, 26], [120, -40, 120], u) });
      if (lt > w - 0.1) K.bubble('Can I have my money back?', 540, 300, 72, 640, 440, seg(lt, w, w + 0.8), pop(lt, w - 0.1, 0.2));
    } }); cue(cut(6) + n - 0.1, 'alarm', { dur: 1.2, gain: 0.5 }); cue(cut(6) + w - 0.05, 'pop'); }

  // 7 · the line builds
  { const two = on('neighbor', 7), all = on('suddenly', 7);
    add('S08', 7, { cam: [620, 820], zoom: 0.05, note: 'queue grows from 2 to the whole town', draw(lt, d, t) {
      K.street('#8FA2B5', '#7B8A5C', { y: 900, clouds: '#C4CBD3', t, road: '#9A958E' }); K.bank(800, 930, 0.86, { tone: '#C6BDAE' });
      const ids = ['lady', 'grandpa', 'builder', 'pony', 'farmer', 'curly', 'guy', 'lady', 'pony', 'grandpa'];
      const when = (i) => (i === 0 ? -1 : i === 1 ? two - 0.1 : all + (i - 2) * 0.17);
      const Q = [[770, 860], [610, 872], [450, 884], [290, 896], [130, 912], [70, 1010], [250, 1030], [440, 1040], [640, 1050], [850, 1060]];   // back row walks left, then the line doubles back
      Q.forEach(([x, y], i) => { const a = when(i), u = eo(seg(lt, a, a + 0.35)); if (u <= 0) return; const fx = i < 5 ? lerp(-200, x, u) : lerp(i < 7 ? -200 : 1300, x, u), s = i < 5 ? 0.46 : 0.56, hop = Math.abs(Math.sin(u * Math.PI * 2)) * 24 * (1 - u); K.ground(fx, y + 590 * s, 84); person({ ...P[ids[i]], x: fx, y: y - hop, s, t, seed: i, look: 0.7, mouth: i % 3 ? 'frown' : 'o', brow: i % 2 ? 'angry' : 'worry', sweat: i % 3 === 0, hairC: i > 6 ? ['#6B4B2A', '#D9B25A', '#8A3B2A'][i - 7] : P[ids[i]].hairC, c: i > 6 ? ['#5E7F9C', '#8D6AA0', '#4F6B57'][i - 7] : P[ids[i]].c }); });
    } }); cue(cut(7) + two - 0.1, 'pop'); for (let i = 2; i < 10; i++) cue(cut(7) + when7(i, all), 'pop', { gain: 0.35 }); }

  // 8 · title card: BANK RUN
  { const b = on('bank', 8) - 0.05;
    add('S09', 8, { cam: [540, 850], zoom: 0.08, note: 'crowd runs, red line crashes, title', draw(lt, d, t) {
      K.flat('#2B2630'); K.skyline(1130, '#3C3542', 9, 0.3); K.glow(540, 700, 800, 'rgba(211,35,46,.10)'); ctx.fillStyle = '#4A4450'; ctx.fillRect(-400, 1120, 2000, 1200); K.stroke([[-100, 1120], [540, 1123], [1200, 1120]]);
      K.crash([[-60, 330], [140, 470], [260, 400], [420, 640], [560, 540], [760, 860], [860, 790], [1000, 1020]], eio(seg(lt, 0, 0.9)), 26);
      ['farmer', 'pony', 'builder', 'curly'].forEach((k, i) => { const x = lerp(-260, 200, lt / d) + i * 250, y = 870 + (i % 2) * 50; K.ground(x, y + 345, 100, 0.4); person({ ...P[k], x, y, s: 0.6, t, legs: 'run', tilt: 0.1, look: 0.9, eyes: 'wide', mouth: 'scream', brow: 'worry', armL: [-190, -60 + Math.sin(t * 14 + i) * 90, 60], armR: [200, -100 + Math.cos(t * 14 + i) * 90, 60] }); });
      if (lt > b) { K.title('BANK', 540, 300, 210, C.white, lerp(1.5, 1, eo(seg(lt, b, b + 0.16)))); } if (lt > on('run', 8) - 0.05) K.title('RUN', 540, 500, 210, C.yellow, lerp(1.5, 1, eo(seg(lt, on('run', 8) - 0.05, on('run', 8) + 0.11))));
    } }); cue(cut(8) + b, 'slam', { gain: 0.8 }); cue(cut(8) + on('run', 8), 'slam'); }

  // 9 · $42 billion on a screen
  { const a = on('tried', 9), z = on('billion', 9) + 0.2;
    add('S10', 9, { cam: [540, 620], zoom: 0.1, note: 'withdrawal counter climbs to $42B', draw(lt, d, t) {
      K.flat('#3A2730'); K.glow(540, 600, 820, 'rgba(255,255,255,.05)'); K.hand('March 2023', 540, 195, 110, C.cream, { outline: 14 });
      const v = Math.round(42 * eio(seg(lt, a, z)));
      K.monitor(530, 640, 1.16, v >= 42 ? '#B3232C' : '#1F6E3B', (w) => { K.hand('WITHDRAWALS', 0, -140, 62, C.white); K.title(`$${v}B`, 0, 0, 170, C.white); ctx.strokeStyle = C.white; ctx.lineWidth = 7; ctx.stroke(K.round(-220, 110, 440, 36, 18)); ctx.fillStyle = C.white; ctx.fill(K.round(-214, 116, Math.max(24, 428 * v / 42), 24, 12)); });
      K.desk(540, 1050, 1240, 900, '#8A5740');
      for (const [x, k, l] of [[205, 'guy', 0.8], [880, 'pony', -0.8]]) person({ ...P[k], x, y: 1000, s: 0.72, t, look: l, eyes: v > 20 ? 'wide' : 'n', mouth: v > 20 ? 'o' : 'line', brow: v > 20 ? 'worry' : 'up', sweat: v > 30 });
    } }); cue(cut(9) + a, 'slide', { dur: 1.6, gain: 0.6 }); cue(cut(9) + z, 'slam', { gain: 0.8 }); }

  // 10 · phones: it happened in a day
  { const o = on('one', 10);
    add('S11', 10, { cam: [540, 800], note: 'everyone taps withdraw, sun races over', draw(lt, d, t) {
      const k = seg(lt, o - 0.2, d); K.flat('#E7B45F'); K.night(k * 0.62, '28,24,66'); const a = lerp(-2.2, -0.35, eio(seg(lt, 0, d))); K.oval(540 + Math.cos(a) * 640, 800 + Math.sin(a) * 560, 84, 84, C.yellow, 8); K.skyline(1000, '#6C5B66', 5, k * 0.6); ctx.fillStyle = '#57495A'; ctx.fillRect(-400, 995, 2000, 1300); K.stroke([[-100, 995], [1200, 995]]);
      for (let i = 0; i < 9; i++) { const u = (lt * 0.55 + i / 9) % 1, x = 190 + (i % 3) * 350 + Math.sin(u * 5 + i) * 50; ctx.globalAlpha = clamp(u * 8) * clamp((1 - u) * 4); K.bill(x, lerp(600, 60, u), 0.5, Math.sin(u * 7 + i) * 0.4); ctx.globalAlpha = 1; }
      ['curly', 'penny', 'guy'].forEach((c, i) => { const x = 190 + i * 350, y = 830 + (i === 1 ? 60 : 0); const tap = Math.sin(t * 16 + i * 2) * 8; person({ ...(c === 'penny' ? P.pony : P[c]), x, y, s: 0.84, t, look: i === 0 ? 0.5 : i === 2 ? -0.5 : 0, mouth: 'frown', brow: 'angry', armL: [-30, 190, 70], armR: [44, 200 + tap, 80], holdL: () => { K.shape(K.round(-10, -104, 120, 190, 16), '#26262E'); K.shape(K.round(2, -88, 96, 150, 6), '#CFE6EE', { w: 4 }); K.shape(K.round(12, -6, 76, 40, 10), C.red, { w: 4 }); K.hand('OUT', 50, 15, 32, C.white); } }); });
    } }); [0, 0.5, 1, 1.5, 2].forEach((k) => cue(cut(10) + 0.2 + k, 'tock', { gain: 0.6 })); }

  // 11 · gone
  { const g = on('gone', 11);
    add('S12', 11, { cam: [540, 760], zoom: 0.08, note: 'dark bank, CLOSED sign drops', draw(lt, d, t) {
      K.street('#55617A', '#4C5A4C', { y: 1000, clouds: '#8791A4', far: 'rgba(40,48,70,.6)', t, road: '#5E5D66' }); K.bank(540, 1060, 1.12, { tone: '#9F9A97', dark: true }); K.night(0.34);
      const u = seg(lt, g - 0.3, g); if (u > 0) { const y = lerp(-250, 830, u * u), sw = Math.sin((lt - g) * 9) * 0.1 * Math.exp(-Math.max(0, lt - g) * 3); if (u === 1 || y > 0) { K.stroke([[385, Math.min(y - 60, Math.max(y - 400, 596))], [400, y - 60]], 7); K.stroke([[695, Math.min(y - 60, Math.max(y - 400, 596))], [680, y - 60]], 7); } K.board('CLOSED', 540, y, 1.35, u < 1 ? 0 : sw, C.cream, C.red); }
      const x = lerp(-120, 1000, lt / (d + 0.4)), r = 62; K.ground(x, 1268, 62, 0.3); K.at(x, 1210 - Math.abs(Math.sin(t * 5)) * 46, 1, () => { K.oval(0, 0, r, r, '#A98A57', 7); K.stroke([[-46, -12], [-10, 24], [34, 2], [4, -36], [-26, -4]], 5); K.stroke([[-20, 44], [20, 30], [48, 12]], 5); }, t * 7);
    } }); cue(cut(11) + g, 'thud'); }

  // 12 · Penny checks the vault again
  { const n = on('no,', 12);
    add('S13', 12, { cam: [540, 760], zoom: 0.06, note: 'Penny shrugs beside an empty vault', draw(lt, d, t) {
      K.room('#8C98A6', '#5B6370', 1130);
      K.vault(640, 590, 340, 0.9, () => { K.glow(640, 590, 330, 'rgba(255,255,255,.05)'); K.stroke([[300, 790], [980, 790]], 7); K.coins(700, 776, 1, 1); K.stroke([[880, 270], [860, 380], [930, 470]], 4, 'rgba(255,255,255,.5)'); K.stroke([[820, 250], [800, 420], [960, 560]], 4, 'rgba(255,255,255,.5)'); });
      const s = eo(seg(lt, n, n + 0.25)); K.ground(300, 1264, 120);
      person({ ...P.penny, x: 300, y: 770, s: 0.84, t, look: 0.15, talk: lt < d - 0.5, mouth: 'line', brow: 'up', armL: mix([-116, 290, 26], [-230, 50, 50], s), armR: mix([116, 290, 26], [230, 50, 50], s), tilt: 0.06 * s });
    } }); cue(cut(12) + n, 'pop', { gain: 0.6 }); }

  // 13 · insured: the umbrella
  { const ins = on('insured', 13), q = on('two', 13);
    add('S14', 13, { cam: [540, 800], zoom: 0.09, note: 'umbrella opens over the cash in the rain', draw(lt, d, t) {
      K.flat('#5F7C93'); K.glow(540, 760, 760, 'rgba(255,255,255,.08)'); ctx.fillStyle = '#4A6072'; ctx.fillRect(-400, 1150, 2000, 1200); K.stroke([[-100, 1150], [1200, 1152]]); K.cloud(200, 190, 1.5, '#AEB9C4'); K.cloud(840, 230, 1.7, '#AEB9C4');
      const u = pop(lt, ins - 0.05, 0.35), open = seg(lt, ins, ins + 0.3);
      for (let i = 0; i < 46; i++) { const x = rnd(i) * 1180 - 50, y = 260 + ((rnd(i * 3) + t * 1.5) % 1) * 1000; if (open > 0.3 && x > 190 && x < 830 && y > 560) continue; K.stroke([[x, y], [x - 8, y + 44]], 7, '#BFE0F0'); }
      K.ground(560, 1206, 320, 0.3); K.stack(440, 1200, 5, 1, 2); K.stack(660, 1190, 6, 1, 5); K.stack(550, 1222, 3, 1, 8);
      if (u > 0) K.umbrella(510, 755, 1.0 * Math.max(0.05, u));
      person({ ...P.penny, x: 890, y: 800, s: 0.74, t, look: -0.7, mouth: open ? 'grin' : 'wobble', eyes: open ? 'happy' : 'n', brow: open ? undefined : 'worry', armL: open ? [-510, 120, 40] : [-116, 250, 40] });
      if (open) { ctx.save(); K.stroke([[510, 700], [510, 980]], 20); K.stroke([[510, 700], [510, 980]], 9, '#C9C9CC'); ctx.restore(); }
      if (lt > q - 0.05) K.title('$250,000', 540, 365, 140, C.yellow, pop(lt, q - 0.05, 0.25));
    } }); cue(cut(13) + ins, 'boing', { gain: 0.5 }); cue(cut(13) + q, 'sparkle', { dur: 0.9 }); }

  // 14 · don't run (loops back to the counter)
  { const r = on("don't", 14);
    add('S15', 14, { cam: [540, 760], zoom: 0.08, note: 'runners freeze mid-stride, Penny to camera', draw(lt, d, t) {
      K.street('#BFDDE6', '#8FA860', { y: 980, t }); K.bank(540, 1010, 0.92);
      const ft = Math.min(t, cut(14) + r), x0 = lerp(-160, 60, seg(lt, 0, r));
      ['farmer', 'builder'].forEach((k, i) => { const x = x0 + 60 + i * 850; K.ground(x, 1330, 90); person({ ...P[k], x, y: 990, s: 0.54, t: ft, still: lt > r, legs: 'run', look: lt > r ? (i ? -0.8 : 0.8) : 0.9, eyes: 'wide', mouth: lt > r ? 'small' : 'scream', armL: [-190, -40, 60], armR: [200, 60, 60] }); });
      person({ ...P.penny, x: 540, y: 730, s: 0.96, t, look: 0, talk: lt < on('run', 14) + 0.3, mouth: 'smile', eyes: lt > on('run', 14) + 0.3 ? 'happy' : 'n', brow: 'up', armL: ARM.hip(-1), armR: lt > r ? [200, -90 + Math.sin(t * 12) * (lt < r + 0.9 ? 16 : 0), 90] : ARM.hip(1) });
    } }); cue(cut(14) + r, 'boing', { gain: 0.6 }); }

  return { shots, cues };
}
const when7 = (i, all) => all + (i - 2) * 0.17;
