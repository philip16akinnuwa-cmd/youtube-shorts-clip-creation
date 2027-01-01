// Doodle Finance component kit: ink-outlined flat cartoon people, sets and money props.
// Everything is a pure function of its arguments (and of time where a `t` is passed), so frames are repeatable.
import { ctx, C, W, H, TAU, clamp, lerp, rnd } from './lib.js';

// ───────── ink ─────────
export const INK = 8;
const ink = (w = INK, c = C.ink) => { ctx.strokeStyle = c; ctx.lineWidth = w; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.stroke(); };
/** smooth path through points (Catmull-Rom) */
export function smooth(p, closed = true) {
  const n = p.length, g = (i) => (closed ? p[(i + n) % n] : p[clamp(i, 0, n - 1)]), path = new Path2D();
  path.moveTo(p[0][0], p[0][1]);
  for (let i = 0; i < (closed ? n : n - 1); i++) {
    const a = g(i - 1), b = g(i), c = g(i + 1), d = g(i + 2);
    path.bezierCurveTo(b[0] + (c[0] - a[0]) / 6, b[1] + (c[1] - a[1]) / 6, c[0] - (d[0] - b[0]) / 6, c[1] - (d[1] - b[1]) / 6, c[0], c[1]);
  }
  if (closed) path.closePath();
  return path;
}
/** straight-edged polygon */
export function poly(p) { const q = new Path2D(); p.forEach(([x, y], i) => (i ? q.lineTo(x, y) : q.moveTo(x, y))); q.closePath(); return q; }
/** a rectangle drawn by hand: corners are a few px off square (stable: seeded by its size, not its position) */
export function box(x, y, w, h, j = 4) {
  const r = (k) => (rnd(w * 0.13 + h * 0.37 + k) - 0.5) * 2 * j;
  return poly([[x + r(1), y + r(2)], [x + w + r(3), y + r(4)], [x + w + r(5), y + h + r(6)], [x + r(7), y + h + r(8)]]);
}
export function round(x, y, w, h, r) { const p = new Path2D(); p.roundRect(x, y, w, h, r); return p; }
/** flat fill + hard-edged shade + ink outline. shade: [dx, dy] = the lit area's offset; the rest goes darker */
export function shape(path, fill, { w = INK, shade, tone = 0.2, stroke = C.ink } = {}) {
  ctx.fillStyle = fill; ctx.fill(path);
  if (shade) {
    ctx.save(); ctx.clip(path);
    const inv = new Path2D(); inv.rect(-4000, -4000, 8000, 8000);
    inv.addPath(path, new DOMMatrix([1, 0, 0, 1, shade[0], shade[1]]));
    ctx.fillStyle = `rgba(25,20,35,${tone})`; ctx.fill(inv, 'evenodd'); ctx.restore();
  }
  if (w) { ctx.strokeStyle = stroke; ctx.lineWidth = w; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.stroke(path); }
}
export function stroke(pts, w = INK, c = C.ink) { ctx.strokeStyle = c; ctx.lineWidth = w; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.stroke(smooth(pts, false)); }
export function oval(x, y, rx, ry, fill, w = 0, rot = 0) { ctx.beginPath(); ctx.ellipse(x, y, rx, ry, rot, 0, TAU); if (fill) { ctx.fillStyle = fill; ctx.fill(); } if (w) ink(w); }
export function at(x, y, s, fn, rot = 0, sy = s) { ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, sy); fn(); ctx.restore(); }
export const ground = (x, y, rx, a = 0.22) => oval(x, y, rx, rx * 0.16, `rgba(20,20,25,${a})`);

// ───────── lettering ─────────
export function hand(text, x, y, size, fill = C.ink, { align = 'center', outline = 0, rot = 0 } = {}) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.font = `400 ${size}px "Caveat Brush"`; ctx.textAlign = align; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
  if (outline) { ctx.strokeStyle = C.ink; ctx.lineWidth = outline; ctx.strokeText(text, 0, 0); }
  ctx.fillStyle = fill; ctx.fillText(text, 0, 0); ctx.restore();
}
/** the heavy thumbnail-title lettering */
export function title(text, x, y, size, fill = C.white, sc = 1) {
  ctx.save(); ctx.translate(x, y); ctx.scale(sc, sc); ctx.font = `900 ${size}px Montserrat`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
  ctx.strokeStyle = C.ink; ctx.lineWidth = size * 0.17; ctx.strokeText(text, 0, size * 0.05); ctx.strokeText(text, 0, 0); ctx.fillStyle = fill; ctx.fillText(text, 0, 0); ctx.restore();
}
/** speech bubble: text types on with u (0..1); (tx, ty) = where the tail points */
export function bubble(text, x, y, size, tx, ty, u = 1, sc = 1) {
  ctx.save(); ctx.translate(x, y); ctx.scale(sc, sc); ctx.font = `400 ${size}px "Caveat Brush"`;
  const w = ctx.measureText(text).width + size * 1.1, h = size * 1.65, dx = tx - x, dy = ty - y, e = dy > 0 ? h / 2 : -h / 2, bx = clamp(dx * 0.5, -w / 2 + 70, w / 2 - 70);
  const body = round(-w / 2, -h / 2, w, h, [34, 30, 36, 28]);
  shape(body, C.white); shape(poly([[bx - 24, e], [dx, dy], [bx + 24, e]]), C.white);
  ctx.fillStyle = C.white; ctx.fillRect(bx - 19, e - (dy > 0 ? 10 : 10), 38, 20);
  ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.fillStyle = C.ink;
  ctx.fillText(text.slice(0, Math.ceil(text.length * clamp(u))), -w / 2 + size * 0.55, 2); ctx.restore();
}

// ───────── people ─────────
// Origin = the neck. At s = 1: head radius 150 (top ≈ -300), body to +345, feet at +590.
const HEAD = [0, -148], R = 150;
const HAIR_FRONT = {
  short: [[-150, -120], [-172, -200], [-140, -290], [-50, -338], [60, -334], [142, -284], [166, -196], [146, -132], [128, -190], [84, -236], [10, -226], [-70, -212], [-112, -176], [-122, -130]],
  swept: [[-148, -130], [-176, -190], [-150, -280], [-70, -336], [40, -350], [150, -312], [176, -240], [140, -214], [156, -150], [126, -196], [60, -222], [-30, -250], [-92, -214], [-124, -140]],
  slick: [[-150, -150], [-164, -220], [-120, -296], [-10, -330], [110, -302], [164, -226], [150, -150], [132, -212], [84, -258], [30, -262], [0, -236], [-34, -262], [-88, -256], [-130, -210]],
  bun: [[-150, -130], [-166, -210], [-116, -292], [0, -324], [116, -292], [166, -210], [150, -130], [122, -196], [60, -256], [0, -264], [-66, -250], [-122, -196]],
  long: [[-150, -110], [-168, -210], [-116, -298], [0, -328], [116, -298], [168, -210], [150, -110], [124, -190], [70, -252], [-20, -262], [-84, -226], [-126, -170]],
};
function hairBack(k, c) {
  if (k === 'bun') shape(smooth([[-62, -330], [-50, -396], [0, -420], [52, -394], [62, -330], [0, -300]]), c, { shade: [14, -6] });
  if (k === 'long') shape(smooth([[-150, -240], [-186, -120], [-178, 20], [-120, 70], [0, 40], [120, 70], [178, 20], [186, -120], [150, -240], [0, -320]]), c, { shade: [26, 0] });
  if (k === 'pony') shape(smooth([[110, -240], [196, -250], [222, -140], [206, -20], [250, 34], [176, 30], [150, -40], [158, -140]]), c, { shade: [14, -6] });
}
function hairFront(k, c) {
  if (!k || k === 'bald') { stroke([[-20, -292], [0, -326], [26, -318]], 6); return; }
  if (k === 'sides') { for (const m of [-1, 1]) { ctx.save(); ctx.scale(m, 1); shape(smooth([[120, -236], [168, -226], [184, -150], [158, -96], [142, -140], [146, -190]]), c); ctx.restore(); } return; }
  if (k === 'curly') {
    const p = new Path2D(), pts = [[-142, -150], [-152, -214], [-112, -274], [-44, -312], [34, -314], [104, -284], [148, -222], [146, -156]];
    pts.forEach(([x, y]) => { p.moveTo(x + 46, y); p.arc(x, y, 46, 0, TAU); });
    ctx.strokeStyle = C.ink; ctx.lineWidth = INK * 2; ctx.stroke(p); ctx.fillStyle = c; ctx.fill(p);
    ctx.fill(smooth([[-140, -200], [-90, -290], [0, -320], [90, -290], [140, -200], [70, -240], [-70, -240]]));
    stroke([[-96, -250], [-70, -270], [-50, -250]], 5); stroke([[30, -276], [56, -292], [76, -270]], 5); return;
  }
  const key = k === 'pony' ? 'bun' : k; shape(smooth(HAIR_FRONT[key]), c, { shade: [22, -4] });
  if (key === 'swept' || key === 'short') { stroke([[-60, -296], [10, -302], [70, -276]], 5); stroke([[-30, -270], [30, -272], [72, -252]], 5); }
}
function hat(k) {
  if (k === 'flat') { shape(smooth([[-172, -214], [-166, -292], [-60, -346], [70, -336], [168, -262], [176, -220], [0, -232]]), '#6C6B60', { shade: [24, -8] }); shape(smooth([[-20, -226], [90, -256], [196, -224], [204, -192], [80, -206]]), '#57564D'); }
  if (k === 'boater') { shape(poly([[-116, -240], [-112, -344], [112, -344], [116, -240]]), '#E8D49A', { shade: [26, 0] }); ctx.fillStyle = '#8C2F35'; ctx.fill(poly([[-112, -282], [112, -282], [114, -248], [-114, -248]])); shape(smooth([[-206, -234], [-120, -256], [120, -256], [206, -234], [120, -216], [-120, -216]]), '#E8D49A'); }
  if (k === 'hard') { shape(smooth([[-166, -206], [-150, -300], [0, -364], [150, -300], [166, -206], [0, -222]]), '#D9982F', { shade: [26, -6] }); shape(smooth([[-196, -200], [0, -236], [196, -200], [190, -176], [0, -204], [-190, -176]]), '#D9982F'); }
  if (k === 'farm') { shape(smooth([[-124, -222], [-104, -350], [0, -372], [104, -350], [124, -222], [0, -236]]), '#A98750', { shade: [26, 0] }); shape(smooth([[-234, -198], [-110, -240], [110, -240], [234, -198], [150, -200], [0, -222], [-150, -200]]), '#A98750'); }
}
function face(o) {
  const { look = 0, eyes = 'n', mouth = 'line', brow, glasses, t = 0, talk, blush, seed = 0, stache } = o, fx = look * 52, ey = -150, gap = 36 - Math.abs(look) * 5;
  if (blush) { oval(fx - 82, -112, 24, 14, 'rgba(232,90,90,.45)'); oval(fx + 82, -112, 24, 14, 'rgba(232,90,90,.45)'); }
  const blink = ((t + seed * 1.37) % 3.1) < 0.11;
  for (const m of [-1, 1]) {
    const x = fx + m * gap;
    if (eyes === 'happy') stroke([[x - 19, ey + 6], [x, ey - 12], [x + 19, ey + 6]], 7);
    else if (eyes === 'squeeze') stroke([[x - 15, ey - 14], [x + 13, ey], [x - 15, ey + 14]].map(([a, b]) => [m > 0 ? 2 * x - a : a, b]), 7);
    else if (eyes === 'closed' || blink) stroke([[x - 16, ey], [x, ey + 5], [x + 16, ey]], 7);
    else if (eyes === 'wide') { oval(x, ey, 27, 32, C.white, 6); oval(x + look * 8, ey + 2, 9, 12, C.ink); }
    else { oval(x, ey, 11, 18, C.ink); oval(x + 3, ey - 7, 3.2, 4.5, C.white); }
    const b = ey - (eyes === 'wide' ? 54 : 44);
    if (brow === 'angry') stroke([[x - m * 24, b + 14], [x + m * 24, b - 8]], 7);
    if (brow === 'worry') stroke([[x - m * 22, b - 10], [x, b - 4], [x + m * 24, b + 12]], 6);
    if (brow === 'up') stroke([[x - 20, b], [x, b - 10], [x + 20, b]], 6);
  }
  if (glasses === 'shades') { for (const m of [-1, 1]) { shape(smooth([[fx + m * 8, ey - 26], [fx + m * 50, ey - 30], [fx + m * 90, ey - 24], [fx + m * 80, ey + 18], [fx + m * 46, ey + 28], [fx + m * 14, ey + 14]]), '#22222A', { w: 6 }); stroke([[fx + m * 50 - 14, ey + 10], [fx + m * 50 + 6, ey - 16]], 6, 'rgba(255,255,255,.55)'); } stroke([[fx - 10, ey - 20], [fx + 10, ey - 20]], 8); }
  else if (glasses) { for (const m of [-1, 1]) oval(fx + m * 46, ey + 2, 40, 40, 'rgba(255,255,255,.18)', 6); stroke([[fx - 7, ey - 2], [fx, ey - 8], [fx + 7, ey - 2]], 6); }
  const my = -84, x = fx;
  let m = mouth; if (talk) m = ['open', 'o', 'line', 'open', 'small'][Math.floor(t * 9 + seed) % 5];
  if (m === 'line') stroke([[x - 20, my], [x, my + 1], [x + 20, my - 1]], 7);
  if (m === 'smile') stroke([[x - 32, my - 9], [x - 18, my + 4], [x, my + 9], [x + 18, my + 4], [x + 32, my - 9]], 7);
  if (m === 'frown') stroke([[x - 28, my + 9], [x - 15, my - 2], [x, my - 6], [x + 15, my - 2], [x + 28, my + 9]], 7);
  if (m === 'wobble') stroke([[x - 36, my + 4], [x - 18, my - 7], [x, my + 5], [x + 18, my - 7], [x + 36, my + 4]], 7);
  if (m === 'small') oval(x, my, 13, 10, C.mouth, 6);
  if (m === 'o') oval(x, my, 15, 20, C.mouth, 6);
  if (m === 'scream') { const p = smooth([[x - 30, my - 22], [x, my - 30], [x + 30, my - 22], [x + 38, my + 26], [x, my + 36], [x - 38, my + 26]]); shape(p, C.mouth, { w: 7 }); ctx.save(); ctx.clip(p); oval(x, my + 34, 26, 18, C.tongue); ctx.restore(); }
  if (m === 'open' || m === 'grin') { const g = m === 'grin' ? 1.3 : 1, p = smooth([[x - 30 * g, my - 14], [x, my - 10], [x + 30 * g, my - 14], [x + 22 * g, my + 16], [x, my + 26], [x - 22 * g, my + 16]]); shape(p, C.mouth, { w: 7 }); ctx.save(); ctx.clip(p); ctx.fillStyle = C.white; ctx.fillRect(x - 50, my - 22, 100, 15); oval(x, my + 26, 20, 12, C.tongue); ctx.restore(); ctx.strokeStyle = C.ink; ctx.lineWidth = 7; ctx.stroke(p); }
  if (stache === 'thin') { for (const m of [-1, 1]) stroke([[x + m * 5, -108], [x + m * 26, -110], [x + m * 46, -120]], 8); }
  else if (stache) shape(smooth([[x - 54, -98], [x - 24, -120], [x, -112], [x + 24, -120], [x + 54, -98], [x + 20, -96], [x, -100], [x - 20, -96]]), stache, { w: 5 });
}
const TORSO = [[-60, 4], [-96, 60], [-110, 170], [-112, 270], [-76, 332], [0, 346], [76, 332], [112, 270], [110, 170], [96, 60], [60, 4], [0, -4]];
function outfit(k, c, c2) {
  const body = smooth(TORSO);
  if (k === 'dress') shape(smooth([[-56, 4], [-88, 80], [-104, 190], [-136, 348], [0, 362], [136, 348], [104, 190], [88, 80], [56, 4], [0, -4]]), c, { shade: [34, -8] });
  else shape(body, c, { shade: [38, -12] });
  ctx.save(); ctx.clip(body);
  if (k === 'suit') {
    shape(poly([[-46, -14], [46, -14], [4, 170], [-4, 170]]), C.white, { w: 6 }); shape(poly([[-13, 8], [13, 8], [9, 32], [20, 130], [0, 156], [-20, 130], [-9, 32]]), c2 || C.red, { w: 5 });
    for (const m of [-1, 1]) shape(poly([[m * 48, -14], [m * 80, 62], [m * 54, 78], [m * 66, 96], [m * 3, 176], [m * 40, 50]]), c, { w: 6 });
    stroke([[2, 176], [4, 360]], 6); oval(24, 214, 6, 6, C.ink); oval(25, 262, 6, 6, C.ink);
  }
  if (k === 'stripe') for (let y = 50; y < 340; y += 62) stroke([[-130, y], [0, y + 14], [130, y]], 11, c2 || C.white);
  if (k === 'overalls') { shape(poly([[-74, 128], [74, 128], [84, 230], [140, 250], [140, 370], [-140, 370], [-140, 250], [-84, 230]]), c2 || '#4C6787', { w: 6 }); stroke([[-58, 128], [-64, 0]], 20); stroke([[-58, 128], [-64, 0]], 11, c2 || '#4C6787'); stroke([[58, 128], [64, 0]], 20); stroke([[58, 128], [64, 0]], 11, c2 || '#4C6787'); }
  if (k === 'sweater') { stroke([[-120, 286], [0, 306], [120, 286]], 6); for (let x = -90; x <= 90; x += 30) stroke([[x, 302], [x, 340]], 4); }
  ctx.restore();
  if (k === 'shirt' || k === 'overalls') { for (const m of [-1, 1]) shape(poly([[0, 4], [m * 54, -8], [m * 58, 26], [m * 30, 48]]), k === 'shirt' ? c : c, { w: 6 }); if (k === 'shirt') for (let y = 80; y < 320; y += 62) oval(0, y, 5, 5, C.ink); }
  if (k === 'sweater' || k === 'stripe' || k === 'dress') stroke([[-50, 10], [0, 32], [50, 10]], 6);
  ctx.strokeStyle = C.ink; ctx.lineWidth = INK; if (k !== 'dress') ctx.stroke(body);
}
/** hand position helper + drawing. a = [handX, handY, bend] relative to the neck; bend pushes the elbow sideways */
function arm(side, a, hold, w) {
  const sx = side * 84, sy = 62, [hx, hy, b = 50] = a, mx = (sx + hx) / 2, my = (sy + hy) / 2, L = Math.hypot(hx - sx, hy - sy) || 1;
  const cx = mx + side * Math.abs(hy - sy) / L * b * 1.6, cy = my + Math.abs(hx - sx) / L * b * 1.6;
  ctx.beginPath(); ctx.moveTo(sx, sy); ctx.quadraticCurveTo(cx, cy, hx, hy); ink(w);
  if (hold) { ctx.save(); ctx.translate(hx, hy); hold(); ctx.restore(); ctx.beginPath(); ctx.moveTo(hx, hy); ctx.lineTo(hx, hy); ink(w + 2); }
}
export const ARM = { down: (s) => [s * 116, 290, 26], hip: (s) => [s * 92, 232, 88], up: (s) => [s * 210, -190, 60], head: (s) => [s * 138, -190, 150], out: (s) => [s * 260, 120, 40] };
/**
 * person({ x, y, s, skin, hair, hairC, hat, outfit, c, c2, legC, look, eyes, mouth, brow, glasses, stache, blush, talk, armL, armR, holdL, holdR,
 *          legs (true | false | 'run'), t, seed, tilt, sweat, back })   x, y = the neck
 */
export function person(o) {
  const { x, y, s = 1, skin = C.white, hair = 'short', hairC = C.brown, t = 0, seed = 0, legs = true, tilt = 0, still } = o;
  const br = still ? 0 : Math.sin(t * 2.6 + seed * 2.1), phase = t * 13 + seed * 2;
  ctx.save(); ctx.translate(x, y + (legs === 'run' ? -Math.abs(Math.sin(phase)) * 34 * s : 0)); ctx.scale(s, s);
  const AW = 11;
  if (legs === true) for (const m of [-1, 1]) { ctx.beginPath(); ctx.moveTo(m * 42, 320); ctx.lineTo(m * 42, 584); ctx.lineTo(m * 42 + m * 34, 588); ink(AW - 1); }
  if (legs === 'run') for (const m of [0, 1]) { const a = Math.sin(phase + m * Math.PI), k = Math.max(0, -Math.cos(phase + m * Math.PI)); const kx = a * 110, fx = a * 170 - k * 90; ctx.beginPath(); ctx.moveTo((m - 0.5) * 50, 320); ctx.quadraticCurveTo(kx + 50, 440, fx, 570 - k * 90); ctx.lineTo(fx + 36, 572 - k * 96); ink(AW - 1); }
  ctx.save(); ctx.translate(0, br * 2); ctx.rotate(tilt + (still ? 0 : Math.sin(t * 1.7 + seed) * 0.012));
  hairBack(hair, hairC);
  ctx.restore();
  outfit(o.outfit || 'shirt', o.c || C.blue, o.c2);
  ctx.save(); ctx.translate(0, br * 3); ctx.rotate(tilt + (still ? 0 : Math.sin(t * 1.7 + seed) * 0.012));
  const head = new Path2D(); head.ellipse(HEAD[0], HEAD[1], R * 1.01, R * 0.985, 0, 0, TAU);
  shape(head, skin, { shade: [30, -16], tone: skin === C.white ? 0.24 : 0.17 });
  if (!o.back) face(o);
  hairFront(hair, hairC); if (o.hat) hat(o.hat);
  if (o.back) shape(smooth(HAIR_FRONT.bun.slice(0, 7).concat([[150, -60], [60, -10], [-60, -10], [-150, -60]])), hairC, { shade: [30, -10] });
  if (o.sweat) for (let i = 0; i < 3; i++) { const u = (t * 0.9 + i * 0.37) % 1, px = [-118, 126, 112][i], py = [-200, -225, -150][i] + u * 80; ctx.globalAlpha = clamp((1 - u) * 3); shape(smooth([[px, py - 20], [px + 11, py + 4], [px, py + 15], [px - 11, py + 4]]), '#A9DDF2', { w: 4 }); ctx.globalAlpha = 1; }
  ctx.restore();
  if (o.armL !== null) arm(-1, o.armL || ARM.down(-1), o.holdL, AW);
  if (o.armR !== null) arm(1, o.armR || ARM.down(1), o.holdR, AW);
  ctx.restore();
}
/** the cast: original characters, reuse them from video to video */
export const CAST = {
  penny: { hair: 'bun', hairC: '#C4622D', outfit: 'sweater', c: '#3F8F7B', skin: C.peach, seed: 1 },          // our host
  banker: { hair: 'sides', hairC: '#9A9A9E', outfit: 'suit', c: '#33384A', c2: '#B8322F', stache: '#8A8A90', seed: 2 },
  guy: { hair: 'swept', hairC: '#5A3A26', outfit: 'shirt', c: '#7FA6CE', skin: C.tan, seed: 3 },
  farmer: { hat: 'farm', hair: 'short', hairC: '#4A3322', outfit: 'overalls', c: '#B55443', seed: 4 },
  lady: { hair: 'long', hairC: '#3A2030', outfit: 'dress', c: '#C9605F', seed: 5 },
  grandpa: { hat: 'flat', hair: 'sides', hairC: '#B9B9BC', outfit: 'suit', c: '#7A5A3C', c2: '#3F6B4C', glasses: true, skin: C.peach, seed: 6 },
  curly: { hair: 'curly', hairC: '#2B2530', outfit: 'stripe', c: '#8C2F35', skin: C.brownSkin, seed: 7 },
  pony: { hair: 'pony', hairC: '#1F1F26', outfit: 'sweater', c: '#6FA0D8', seed: 8 },
  slick: { hair: 'slick', hairC: '#1D1B22', outfit: 'suit', c: '#5C3A72', c2: '#E9B93C', stache: 'thin', skin: C.peach, seed: 10 },   // the con man
  builder: { hat: 'hard', hair: 'short', hairC: '#3B2A20', outfit: 'overalls', c: '#D77F2E', c2: '#3E5573', skin: C.tan, seed: 9 },
};

// ───────── money ─────────
export function bill(x, y, s = 1, rot = 0, label = '$') {
  at(x, y, s, () => { shape(box(-110, -56, 220, 112, 3), C.money, { w: 7, shade: [-10, -12], tone: 0.14 }); ctx.strokeStyle = C.moneyDark; ctx.lineWidth = 5; ctx.stroke(box(-92, -40, 184, 80, 2)); oval(0, 0, 34, 34, C.moneyLight, 5); hand(label, 0, 3, label.length > 1 ? 40 : 54, C.ink); }, rot);
}
/** banded bundles of cash, n high; (x, y) = bottom centre */
export function stack(x, y, n = 3, s = 1, seed = 0) {
  for (let i = 0; i < n; i++) at(x + (rnd(i + seed * 7) - 0.5) * 22 * s, y - i * 46 * s, s, () => {
    shape(poly([[-104, -46], [-64, -82], [124, -82], [104, -46]]), C.moneyLight, { w: 7 });
    shape(poly([[104, -46], [124, -82], [124, -36], [104, 0]]), C.moneyDark, { w: 7 });
    shape(box(-104, -46, 208, 46, 2), C.money, { w: 7 }); stroke([[-92, -30], [-44, -29]], 4); stroke([[-94, -15], [-44, -15]], 4); stroke([[46, -30], [92, -30]], 4); stroke([[46, -15], [90, -14]], 4);
    shape(poly([[-28, -46], [6, -82], [52, -82], [28, -46], [28, 0], [-28, 0]]), C.cream, { w: 6 }); stroke([[-28, -46], [28, -46]], 5);
  });
}
export function coins(x, y, n = 4, s = 1) { for (let i = 0; i < n; i++) at(x + (rnd(i * 3.3 + n) - 0.5) * 12 * s, y - i * 20 * s, s, () => { shape(round(-46, -24, 92, 30, 15), C.goldDark, { w: 6 }); oval(0, -22, 46, 15, C.gold, 6); oval(0, -22, 26, 7, null, 3); }); }

// ───────── sets ─────────
export function flat(c) { ctx.fillStyle = c; ctx.fillRect(-400, -400, W + 800, H + 800); }
/** the soft stepped glow behind a subject: 3 flat tonal blobs, no gradient */
export function glow(x, y, r, c = 'rgba(255,255,255,.13)') { for (const k of [1, 0.72, 0.46]) { ctx.fillStyle = c; ctx.fill(smooth(Array.from({ length: 9 }, (_, i) => { const a = i / 9 * TAU; return [x + Math.cos(a) * r * k * (0.96 + rnd(i + k) * 0.1), y + Math.sin(a) * r * k * 1.15 * (0.96 + rnd(i * 2 + k) * 0.1)]; }))); } }
export function rays(x, y, t, c = 'rgba(255,255,255,.2)') { ctx.fillStyle = c; for (let i = 0; i < 12; i++) { const a = i / 12 * TAU + t * 0.12; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + Math.cos(a) * 2200, y + Math.sin(a) * 2200); ctx.lineTo(x + Math.cos(a + 0.24) * 2200, y + Math.sin(a + 0.24) * 2200); ctx.fill(); } }
export function room(wall, floor, y = 1150) { flat(wall); ctx.fillStyle = floor; ctx.fillRect(-400, y, W + 800, 1400); ctx.fillStyle = 'rgba(20,15,25,.1)'; ctx.fill(poly([[520, -400], [1500, -400], [1500, 700]])); stroke([[-400, y], [400, y + 3], [1500, y]], INK); }
export function cloud(x, y, s, c = C.white) { at(x, y, s, () => { shape(smooth([[-120, 30], [-130, -10], [-80, -28], [-50, -70], [10, -74], [44, -36], [100, -40], [134, 0], [116, 30], [0, 36]]), c, { w: 7, shade: [0, -18], tone: 0.12 }); }); }
export function bush(x, y, s, c = '#7C9556', seed = 0) { at(x, y, s, () => { const p = []; for (let i = 0; i <= 12; i++) { const a = Math.PI + i / 12 * Math.PI; p.push([Math.cos(a) * 190 * (i % 2 ? 1.1 : 0.98), Math.sin(a) * 140 * (i % 2 ? 1.12 : 0.96) + rnd(i + seed) * 12]); } shape(smooth([...p, [190, 40], [-190, 40]]), c, { shade: [26, -26], tone: 0.18 }); stroke([[-50, -60], [-30, -80], [-14, -58], [6, -76]], 5); stroke([[50, -30], [68, -48], [84, -28]], 5); }); }
export function skyline(y, c, seed = 0, lit = 0) { let x = -140; for (let i = 0; x < W + 140; i++) { const w = 110 + rnd(i + seed) * 90, h = 180 + rnd(i * 2.3 + seed) * 320; ctx.fillStyle = c; ctx.fillRect(x, y - h, w + 2, h + 10); if (lit) for (let a = 0; a < 8; a++) if (rnd(a * 3.1 + i) < lit) { ctx.fillStyle = '#E3C766'; ctx.fillRect(x + 20 + (a % 2) * 44, y - h + 30 + Math.floor(a / 2) * 56, 20, 30); } x += w; } }
export function street(sky, grass, { y = 1060, clouds = C.white, t = 0, far = 'rgba(80,100,125,.55)', road = '#B9AE9B' } = {}) {
  flat(sky); skyline(y - 20, far, 3); cloud(210 + t * 9, 330, 1, clouds); cloud(830 + t * 6, 480, 0.75, clouds);
  shape(smooth([[-500, y + 1400], [-500, y - 10], [0, y - 30], [420, y - 4], [820, y - 34], [1600, y], [1600, y + 1400]]), grass);
  ctx.fillStyle = road; ctx.fillRect(-400, y + 130, W + 800, 1300); stroke([[-400, y + 130], [500, y + 134], [1500, y + 130]], INK);
}
/** classical bank building; (x, y) = bottom centre. open 0..1 = door; sign = text over the columns */
export function bank(x, y, s, { sign = 'BANK', tone = '#D8CFBD', dark = false } = {}) {
  at(x, y, s, () => {
    const st = '#B9AE98';
    shape(box(-360, -430, 720, 400, 3), tone, { shade: [40, 0], tone: 0.14 });
    shape(round(-82, -290, 164, 262, [80, 80, 0, 0]), dark ? '#23232B' : '#6A442B'); stroke([[0, -286], [0, -30]], 6); oval(-16, -150, 7, 7, C.gold, 4); oval(16, -150, 7, 7, C.gold, 4);
    for (const m of [-1, 1]) { shape(box(m * 230 - 46, -310, 92, 150, 2), dark ? '#2C3140' : '#9FC7DA', { w: 7 }); stroke([[m * 230, -310], [m * 230, -160]], 5); stroke([[m * 230 - 46, -236], [m * 230 + 46, -236]], 5); }
    for (const c of [-320, -140, 140, 320]) { shape(box(c - 28, -430, 56, 400, 2), '#EEE7D8', { shade: [20, 0] }); stroke([[c, -400], [c, -60]], 4, 'rgba(25,20,35,.35)'); shape(box(c - 40, -446, 80, 28, 2), '#EEE7D8', { w: 7 }); shape(box(c - 40, -50, 80, 26, 2), '#EEE7D8', { w: 7 }); }
    shape(box(-400, -530, 800, 90, 3), '#EEE7D8', { shade: [0, -22] }); hand(sign, 0, -484, 76);
    shape(poly([[-430, -530], [0, -700], [430, -530]]), tone, { shade: [30, 8] }); oval(0, -592, 38, 38, C.gold, 7); hand('$', 0, -588, 58);
    shape(box(-400, -28, 800, 30, 3), st); shape(box(-440, 0, 880, 34, 3), st);
  });
}
/** round vault door set in a wall. open 0..1 swings it aside; inside() draws what's in there, clipped */
export function vault(x, y, r, open, inside) {
  const hole = new Path2D(); hole.arc(x, y, r, 0, TAU);
  oval(x, y, r * 1.17, r * 1.17, '#6F7885', 10); for (let i = 0; i < 16; i++) { const a = i / 16 * TAU; oval(x + Math.cos(a) * r * 1.085, y + Math.sin(a) * r * 1.085, 10, 10, '#A9B2BE', 5); }
  ctx.save(); ctx.clip(hole); ctx.fillStyle = '#2A2730'; ctx.fillRect(x - r, y - r, 2 * r, 2 * r); inside && inside(); ctx.restore(); ctx.strokeStyle = C.ink; ctx.lineWidth = 9; ctx.stroke(hole);
  const sx = Math.cos(open * Math.PI * 0.62), dx = x - r * 1.0 + r * sx; if (Math.abs(sx) < 0.03) return;
  ctx.save(); ctx.translate(dx, y); ctx.scale(sx, 1);
  const d = new Path2D(); d.arc(0, 0, r * 0.99, 0, TAU); shape(d, '#98A3B1', { shade: [34, -24], w: 10 }); oval(0, 0, r * 0.78, r * 0.78, null, 6);
  if (sx < 0) { ctx.restore(); return; }   // past edge-on we see the plain back of the door
  ctx.save(); ctx.rotate(open * 5); for (let i = 0; i < 3; i++) { ctx.rotate(Math.PI / 3); stroke([[-r * 0.46, 0], [r * 0.46, 0]], 30); stroke([[-r * 0.46, 0], [r * 0.46, 0]], 15, C.gold); } oval(0, 0, r * 0.15, r * 0.15, C.gold, 8); ctx.restore();
  ctx.restore();
}
export function desk(x, y, w, h = 190, c = '#9B5A38') { shape(poly([[x - w / 2 + 70, y - 90], [x + w / 2 - 70, y - 90], [x + w / 2, y], [x - w / 2, y]]), c); stroke([[x - w * 0.3, y - 52], [x + 40, y - 50]], 4, 'rgba(25,20,35,.5)'); stroke([[x + 90, y - 30], [x + w * 0.32, y - 31]], 4, 'rgba(25,20,35,.5)'); shape(box(x - w / 2, y, w, h, 2), '#7F4529', { shade: [0, -h * 0.55], tone: 0.16 }); }
export function house(x, y, s, c = '#E0B15C') {
  at(x, y, s, () => {
    shape(box(110, -440, 62, 150, 3), '#A3493E'); shape(box(-220, -270, 440, 270, 3), c, { shade: [44, 0] });
    shape(poly([[-280, -262], [-150, -440], [150, -440], [280, -262]]), '#9C4338', { shade: [30, 10] }); for (const k of [-310, -356, -402]) stroke([[-250 + (-262 - k) * 0.7 + 10, k], [250 - (-262 - k) * 0.7 - 10, k]], 4, 'rgba(25,20,35,.4)');
    shape(box(-60, -176, 104, 176, 2), '#4E7A86'); oval(24, -86, 7, 7, C.gold, 4); for (const k of [-176, 84]) { shape(box(k, -204, 90, 92, 2), '#BFE0EA', { w: 7 }); stroke([[k + 45, -204], [k + 45, -112]], 5); stroke([[k, -158], [k + 90, -158]], 5); }
  });
}
export function board(text, x, y, s, rot = 0, c = C.white, fg = C.ink) { at(x, y, s, () => { ctx.font = '400 90px "Caveat Brush"'; const w = ctx.measureText(text).width + 90; shape(box(-w / 2, -70, w, 140, 5), c); hand(text, 0, 4, 90, fg); }, rot); }
/** old grey CRT; draw(w, h) paints its screen with the origin at the screen's centre */
export function monitor(x, y, s, screen, draw) {
  at(x, y, s, () => {
    shape(poly([[-90, 250], [90, 250], [140, 318], [-140, 318]]), '#A8A8AA'); shape(poly([[-330, -250], [-280, -306], [372, -306], [330, -250]]), '#DADADB'); shape(poly([[330, -250], [372, -306], [372, 206], [330, 256]]), '#8D8D91');
    shape(box(-330, -250, 660, 506, 3), '#C6C6C8'); const p = round(-280, -206, 560, 380, 18); shape(p, screen); ctx.save(); ctx.clip(p); draw(560, 380); ctx.fillStyle = 'rgba(255,255,255,.08)'; ctx.fill(poly([[-280, -206], [-90, -206], [-250, 180], [-280, 180]])); ctx.restore(); ctx.strokeStyle = C.ink; ctx.lineWidth = 8; ctx.stroke(p);
    for (let i = 0; i < 4; i++) oval(150 + i * 34, 216, 7, 7, '#6E6E72');
  });
}
/** the falling red line; u 0..1 draws it on */
export function crash(pts, u, w = 20, arrow = true) {
  const L = []; let tot = 0; for (let i = 1; i < pts.length; i++) { const d = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); L.push(d); tot += d; }
  let left = tot * clamp(u), p = [pts[0]], a = 0; for (let i = 0; i < L.length && left > 0; i++) { const k = Math.min(1, left / L[i]); p.push([lerp(pts[i][0], pts[i + 1][0], k), lerp(pts[i][1], pts[i + 1][1], k)]); a = Math.atan2(pts[i + 1][1] - pts[i][1], pts[i + 1][0] - pts[i][0]); left -= L[i]; }
  if (p.length < 2) return; const path = new Path2D(); p.forEach(([x, y], i) => (i ? path.lineTo(x, y) : path.moveTo(x, y)));
  ctx.lineJoin = 'miter'; ctx.lineCap = 'butt'; ctx.strokeStyle = C.red; ctx.lineWidth = w; ctx.stroke(path);
  if (arrow) { const [ex, ey] = p[p.length - 1]; at(ex, ey, w / 20, () => { ctx.fillStyle = C.red; ctx.fill(poly([[-8, -42], [52, 0], [-8, 42]])); }, a); }
}
export function umbrella(x, y, s, c = '#C23B3B') { at(x, y, s, () => { stroke([[0, -180], [0, 250]], 20); stroke([[0, -180], [0, 250]], 8, '#C9C9CC'); shape(smooth([[-330, 0], [-300, -110], [-170, -220], [0, -262], [170, -220], [300, -110], [330, 0], [220, -34], [110, 0], [0, -34], [-110, 0], [-220, -34]]), c, { shade: [40, -20] }); stroke([[-110, 0], [-90, -140], [0, -262]], 6); stroke([[110, 0], [90, -140], [0, -262]], 6); }); }
/** surprise ticks around a head; (x, y) = centre */
export function ticks(x, y, r, c = C.white, n = 5, a0 = -2.5, a1 = -0.64) { for (let i = 0; i < n; i++) { const a = lerp(a0, a1, i / (n - 1)); stroke([[x + Math.cos(a) * r, y + Math.sin(a) * r], [x + Math.cos(a) * (r + 60), y + Math.sin(a) * (r + 60)]], 12, c); } }
export function night(a = 0.4, c = '18,20,52') { ctx.fillStyle = `rgba(${c},${a})`; ctx.fillRect(-400, -400, W + 800, H + 800); }

/** a sales stand: striped awning, sign, counter. Call back() first, draw the seller, then front(). y = the counter top */
export function boothBack(x, y, w) { for (const m of [-1, 1]) shape(box(x + m * (w / 2 - 50) - 16, 330, 32, y - 320, 2), '#8A5433'); }
export function boothFront(x, y, w, sign, c = '#B8323A') {
  const n = 8, k = w / n; for (let i = 0; i < n; i++) { const a = x - w / 2 + i * k; const q = new Path2D(); q.moveTo(a + 14 - (i * 28) / n, 190); q.lineTo(a + k + 14 - ((i + 1) * 28) / n, 190); q.lineTo(a + k, 350); q.arc(a + k / 2, 350, k / 2, 0, Math.PI); q.closePath(); shape(q, i % 2 ? C.cream : c, { shade: [0, -20], tone: 0.14 }); }
  board(sign, x, 250, 0.95, -0.02, C.yellow); shape(box(x - w / 2 - 20, y, w + 40, 60, 2), '#B97B4B'); shape(box(x - w / 2, y + 60, w, 1200, 2), '#8A5433', { shade: [30, 0] }); for (let i = 1; i < 5; i++) stroke([[x - w / 2 + i * w / 5, y + 70], [x - w / 2 + i * w / 5, 2200]], 5, 'rgba(25,20,35,.4)');
}
export function confetti(t, n = 46, u = 1) { const cs = [C.yellow, C.red, '#4FA3D1', '#E77FB3', '#6CC08B']; for (let i = 0; i < n; i++) { const y = -160 + rnd(i * 2.1) * 500 + t * (520 + rnd(i) * 420); if (y > 1900 || u <= 0) continue; const x = rnd(i * 5.7) * 1080 + Math.sin(t * 3 + i) * 34, a = t * 5 + i; stroke([[x - Math.cos(a) * 15, y - Math.sin(a) * 15], [x + 5, y + 4], [x + Math.cos(a) * 15, y + Math.sin(a) * 15]], 13, cs[i % 5]); } }
/** brick town house; (x, y) = bottom centre */
export function brick(x, y, w, h, c = '#9A5544', seed = 0) {
  shape(box(x - w / 2, y - h, w, h, 3), c, { shade: [26, 0] }); shape(box(x - w / 2 - 14, y - h - 34, w + 28, 44, 3), '#CDB894');
  for (let i = 0; i < 16; i++) { const bx = x - w / 2 + 26 + rnd(i + seed) * (w - 90), by = y - h + 40 + rnd(i * 3 + seed) * (h - 70); stroke([[bx, by], [bx + 34, by]], 4, 'rgba(25,20,35,.35)'); }
  const n = Math.max(2, Math.round(w / 130)); for (let yy = y - h + 60; yy < y - 300; yy += 190) for (let i = 0; i < n; i++) { const wx = x - w / 2 + (i + 0.5) * w / n; shape(box(wx - 36, yy, 72, 112, 2), '#C9D3CE', { w: 7 }); stroke([[wx - 36, yy + 56], [wx + 36, yy + 56]], 5); shape(box(wx - 46, yy + 112, 92, 16, 1), '#CDB894', { w: 5 }); }
}
export function moth(x, y, s, t) { const f = 0.45 + 0.55 * Math.abs(Math.sin(t * 16)); at(x, y, s, () => { for (const m of [-1, 1]) { ctx.save(); ctx.scale(m * f, 1); shape(smooth([[4, -10], [54, -56], [84, -30], [60, 4], [66, 34], [34, 40], [4, 12]]), '#CDBB9A', { w: 7 }); oval(50, -20, 9, 9, '#7A6247'); ctx.restore(); } oval(0, 2, 11, 30, '#7A6247', 6); stroke([[-3, -26], [-16, -48]], 5); stroke([[3, -26], [16, -48]], 5); }); }
