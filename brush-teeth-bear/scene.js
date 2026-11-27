// "Brush Your Teeth, Little Bear!" — 23s vertical kids short.
// renderFrame(t) draws the frame at time t (seconds). Fully deterministic.
const W = 1080, H = 1920;
const cv = document.getElementById('c');
const ctx = cv.getContext('2d');

const OUT = '#2d1b4e';
const FUR = '#b8794a', MUZ = '#f4d6aa', PINK = '#ff9fb8', PJ = '#7cc6f2';
const DURATION = 23;

// ---------- helpers ----------
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const lerp = (a, b, t) => a + (b - a) * t;
const prog = (t, a, b) => clamp((t - a) / (b - a));
const easeOut = x => 1 - Math.pow(1 - x, 3);
const easeIn = x => x * x * x;
const easeInOut = x => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
const easeOutBack = x => { const c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2); };
const easeOutElastic = x => (x <= 0 ? 0 : x >= 1 ? 1 : Math.pow(2, -10 * x) * Math.sin((x * 10 - 0.75) * (2 * Math.PI) / 3) + 1);
function rand(i) { const s = Math.sin(i * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); }
function hex(c) { return [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16)); }
function lerpColor(a, b, t) { const A = hex(a), B = hex(b); return `rgb(${A.map((v, i) => Math.round(lerp(v, B[i], t))).join(',')})`; }

function fillStroke(fill, lw = 8, stroke = OUT) {
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (lw > 0) { ctx.lineWidth = lw; ctx.strokeStyle = stroke; ctx.lineJoin = 'round'; ctx.stroke(); }
}
function E(x, y, rx, ry, fill, lw = 8, rot = 0) {
  ctx.beginPath(); ctx.ellipse(x, y, Math.max(0.01, rx), Math.max(0.01, ry), rot, 0, Math.PI * 2); fillStroke(fill, lw);
}
function RR(x, y, w, h, r, fill, lw = 8) { ctx.beginPath(); ctx.roundRect(x, y, w, h, r); fillStroke(fill, lw); }
function starPath(x, y, r, points, inner, rot = 0) {
  ctx.beginPath();
  for (let i = 0; i < points * 2; i++) {
    const a = rot - Math.PI / 2 + i * Math.PI / points;
    const rr = i % 2 ? r * inner : r;
    const px = x + Math.cos(a) * rr, py = y + Math.sin(a) * rr;
    i ? ctx.lineTo(px, py) : ctx.moveTo(px, py);
  }
  ctx.closePath();
}
function sparkle(x, y, r, rot = 0, alpha = 1) {
  if (r <= 0.5) return;
  ctx.save(); ctx.globalAlpha *= alpha;
  const g = ctx.createRadialGradient(x, y, 0, x, y, r * 1.6);
  g.addColorStop(0, 'rgba(255,250,200,0.55)'); g.addColorStop(1, 'rgba(255,250,200,0)');
  ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r * 1.6, 0, Math.PI * 2); ctx.fill();
  starPath(x, y, r, 4, 0.3, rot); ctx.fillStyle = '#fff3a0'; ctx.fill();
  starPath(x, y, r * 0.5, 4, 0.35, rot); ctx.fillStyle = '#ffffff'; ctx.fill();
  ctx.restore();
}

// ---------- room ----------
const WIN = { x0: 170, x1: 910, archY: 840, r: 370, bottom: 1150 };
function windowPath() {
  ctx.beginPath();
  ctx.moveTo(WIN.x0, WIN.bottom); ctx.lineTo(WIN.x0, WIN.archY);
  ctx.arc(540, WIN.archY, WIN.r, Math.PI, 0); ctx.lineTo(WIN.x1, WIN.bottom); ctx.closePath();
}
function drawRoom(t, night = 0) {
  // wall
  let g = ctx.createLinearGradient(0, 0, 0, 1560);
  g.addColorStop(0, '#5a49b5'); g.addColorStop(1, '#9585e6');
  ctx.fillStyle = g; ctx.fillRect(-200, -200, W + 400, 1760);
  // wallpaper stars
  ctx.fillStyle = 'rgba(255,255,255,0.10)';
  for (let r = 0; r < 15; r++) for (let c = -1; c < 9; c++) {
    starPath(c * 150 + (r % 2 ? 75 : 0) + 40, r * 115 + 40, 13, 5, 0.45, 0.2); ctx.fill();
  }
  // window glass (night sky)
  const sky = ctx.createLinearGradient(0, 470, 0, 1150);
  sky.addColorStop(0, '#0c1748'); sky.addColorStop(1, '#2f448f');
  windowPath(); ctx.fillStyle = sky; ctx.fill();
  ctx.save(); windowPath(); ctx.clip();
  // stars
  for (let i = 0; i < 26; i++) {
    const x = 190 + rand(i * 3.1) * 700, y = 490 + rand(i * 7.7) * 620;
    const tw = 0.55 + 0.45 * Math.sin(t * (2 + rand(i) * 2) + i * 1.7);
    starPath(x, y, (7 + rand(i * 5.3) * 9) * (0.7 + 0.5 * tw), 5, 0.45, rand(i) * 2);
    ctx.fillStyle = `rgba(255,240,170,${0.5 + 0.5 * tw})`; ctx.fill();
  }
  // moon with sleepy face
  const mx = 760, my = 610;
  const mg = ctx.createRadialGradient(mx, my, 40, mx, my, 190);
  mg.addColorStop(0, 'rgba(255,240,170,0.45)'); mg.addColorStop(1, 'rgba(255,240,170,0)');
  ctx.fillStyle = mg; ctx.beginPath(); ctx.arc(mx, my, 190, 0, Math.PI * 2); ctx.fill();
  E(mx, my, 78, 78, '#ffe9a0', 6);
  E(mx - 28, my + 22, 12, 8, 'rgba(255,170,150,0.6)', 0); E(mx + 30, my + 22, 12, 8, 'rgba(255,170,150,0.6)', 0);
  ctx.lineCap = 'round'; ctx.lineWidth = 6; ctx.strokeStyle = OUT;
  ctx.beginPath(); ctx.arc(mx - 26, my - 8, 13, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke();
  ctx.beginPath(); ctx.arc(mx + 26, my - 8, 13, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke();
  ctx.beginPath(); ctx.arc(mx, my + 18, 12, 0.2 * Math.PI, 0.8 * Math.PI); ctx.stroke();
  ctx.restore();
  // window frame
  windowPath(); ctx.lineWidth = 54; ctx.strokeStyle = OUT; ctx.stroke();
  ctx.lineWidth = 38; ctx.strokeStyle = '#f7e1b5'; ctx.stroke();
  ctx.lineWidth = 22; ctx.strokeStyle = OUT;
  ctx.beginPath(); ctx.moveTo(540, 470); ctx.lineTo(540, 1150); ctx.moveTo(170, 860); ctx.lineTo(910, 860); ctx.stroke();
  ctx.lineWidth = 10; ctx.strokeStyle = '#f7e1b5'; ctx.stroke();
  RR(120, 1140, 840, 42, 14, '#f7e1b5', 7);
  // curtains
  for (const s of [-1, 1]) {
    ctx.save(); ctx.translate(540, 0); ctx.scale(s, 1); ctx.translate(-540, 0);
    ctx.beginPath();
    ctx.moveTo(60, 430); ctx.lineTo(300, 430);
    ctx.quadraticCurveTo(250, 760, 200, 930);
    ctx.quadraticCurveTo(250, 1080, 290, 1260);
    ctx.lineTo(60, 1260); ctx.closePath();
    fillStroke('#ff8fb6', 7);
    ctx.lineWidth = 5; ctx.strokeStyle = 'rgba(45,27,78,0.35)';
    for (const x of [120, 180]) { ctx.beginPath(); ctx.moveTo(x, 450); ctx.quadraticCurveTo(x + 10, 930, x - 10, 1240); ctx.stroke(); }
    RR(150, 905, 90, 40, 20, '#ffd166', 6);
    ctx.restore();
  }
  RR(40, 410, 1000, 30, 15, '#c98a55', 7);
  E(40, 425, 26, 26, '#ffd166', 6); E(1040, 425, 26, 26, '#ffd166', 6);
  // floor
  ctx.fillStyle = '#d99c66'; ctx.fillRect(-200, 1560, W + 400, 560);
  ctx.strokeStyle = '#b97d4b'; ctx.lineWidth = 5;
  for (let r = 0; r < 5; r++) {
    const y = 1560 + r * 85; ctx.beginPath(); ctx.moveTo(-200, y); ctx.lineTo(W + 200, y); ctx.stroke();
    for (let c = -1; c < 6; c++) { const x = c * 260 + (r % 2 ? 130 : 0); ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y + 85); ctx.stroke(); }
  }
  ctx.fillStyle = '#f5e6c8'; ctx.fillRect(-200, 1532, W + 400, 30);
  ctx.strokeStyle = OUT; ctx.lineWidth = 6;
  ctx.beginPath(); ctx.moveTo(-200, 1532); ctx.lineTo(W + 200, 1532); ctx.moveTo(-200, 1562); ctx.lineTo(W + 200, 1562); ctx.stroke();
}

// ---------- bear ----------
function drawEyes(o) {
  for (const s of [-1, 1]) {
    const x = s * 85, y = -35;
    ctx.lineCap = 'round'; ctx.lineWidth = 10; ctx.strokeStyle = OUT;
    const type = (o.eyes === 'open' && o.blink > 0.6) ? 'closed' : o.eyes;
    if (type === 'open') {
      const sy = 1 - o.blink;
      E(x, y, 36, 38 * Math.max(0.15, sy), '#ffffff', 7);
      ctx.save(); ctx.beginPath(); ctx.ellipse(x, y, 36, 38 * Math.max(0.15, sy), 0, 0, Math.PI * 2); ctx.clip();
      const lx = o.look[0] - s * (o.cross || 0), ly = o.look[1];
      E(x + lx, y + ly, 22, 23, OUT, 0);
      E(x + lx + 8, y + ly - 9, 8, 8, '#ffffff', 0);
      E(x + lx - 7, y + ly + 9, 4, 4, '#ffffff', 0);
      ctx.restore();
    } else if (type === 'closed') {
      ctx.beginPath(); ctx.arc(x, y - 12, 30, 0.18 * Math.PI, 0.82 * Math.PI); ctx.stroke();
    } else if (type === 'happy') {
      ctx.beginPath(); ctx.arc(x, y + 16, 30, 1.18 * Math.PI, 1.82 * Math.PI); ctx.stroke();
    }
  }
}
const GERMS_TOP = [[-76, 0.22], [0, 0.52], [76, 0.82]];
const GERMS_BOT = [[-38, 0.22], [38, 0.52], [76, 0.82]];
function drawGerm(x, y, k) {
  if (k <= 0.02) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(k, k);
  starPath(0, 0, 13, 6, 0.75, 0.3); fillStroke('#86d94a', 3);
  E(-4, -2, 2.6, 2.6, OUT, 0); E(4, -2, 2.6, 2.6, OUT, 0);
  ctx.restore();
}
function drawMouth(o) {
  ctx.lineCap = 'round';
  if (o.mouth === 'smile') {
    ctx.lineWidth = 8; ctx.strokeStyle = OUT; ctx.beginPath();
    ctx.moveTo(0, 62); ctx.lineTo(0, 86);
    ctx.moveTo(-52, 74); ctx.quadraticCurveTo(-26, 108, 0, 86); ctx.quadraticCurveTo(26, 108, 52, 74);
    ctx.stroke();
  } else if (o.mouth === 'yawn') {
    const k = o.yawn;
    ctx.beginPath(); ctx.ellipse(0, 128, 30 + 22 * k, 18 + 52 * k, 0, 0, Math.PI * 2);
    fillStroke('#8a2846', 8);
    ctx.save(); ctx.beginPath(); ctx.ellipse(0, 128, 30 + 22 * k, 18 + 52 * k, 0, 0, Math.PI * 2); ctx.clip();
    E(0, 128 + 46 * k, 34 + 10 * k, 12 + 24 * k, PINK, 0);
    ctx.restore();
    ctx.beginPath(); ctx.ellipse(0, 128, 30 + 22 * k, 18 + 52 * k, 0, 0, Math.PI * 2); fillStroke(null, 8);
  } else if (o.mouth === 'grin') {
    const mouthPath = () => { ctx.beginPath(); ctx.roundRect(-96, 92, 192, 94, 44); };
    mouthPath(); fillStroke('#7a1f3d', 0);
    ctx.save(); mouthPath(); ctx.clip();
    E(0, 175, 70, 24, '#e0607e', 0);
    const topC = lerpColor('#e3c86a', '#ffffff', o.topClean), botC = lerpColor('#e3c86a', '#ffffff', o.botClean);
    for (let i = 0; i < 5; i++) {
      RR(-95 + i * 38, 84, 36, 42, 9, topC, 4);
      RR(-95 + i * 38, 152, 36, 40, 9, botC, 4);
    }
    for (const [gx, thr] of GERMS_TOP) drawGerm(gx, 110, 1 - prog(o.topClean, thr, thr + 0.07));
    for (const [gx, thr] of GERMS_BOT) drawGerm(gx, 168, 1 - prog(o.botClean, thr, thr + 0.07));
    if (o.glint > 0 && o.glint < 1) {
      const gx = lerp(-180, 180, o.glint);
      ctx.save(); ctx.translate(gx, 140); ctx.rotate(0.45);
      ctx.fillStyle = 'rgba(255,255,255,0.9)'; ctx.fillRect(-12, -90, 24, 180);
      ctx.fillStyle = 'rgba(255,255,255,0.6)'; ctx.fillRect(18, -90, 9, 180);
      ctx.restore();
    }
    ctx.restore();
    mouthPath(); fillStroke(null, 8);
  }
}
function drawHead(o) {
  if (!o.cap) for (const s of [-1, 1]) { E(s * 160, -170, 78, 78, FUR); E(s * 160, -170, 44, 44, PINK, 0); }
  E(0, 0, 232, 216, FUR);
  // tuft
  ctx.beginPath(); ctx.moveTo(-30, -212); ctx.quadraticCurveTo(-10, -250, 0, -214); ctx.quadraticCurveTo(14, -246, 30, -212);
  fillStroke(FUR, 7);
  ctx.globalAlpha = 0.55; E(-152, 70, 44, 27, PINK, 0); E(152, 70, 44, 27, PINK, 0); ctx.globalAlpha = 1;
  E(0, 92, 138, 110, MUZ, 7);
  drawEyes(o);
  drawMouth(o);
  E(0, 38, 42, 29, OUT, 0); E(-13, 29, 13, 7, 'rgba(255,255,255,0.75)', 0);
  if (o.cap) {
    ctx.beginPath();
    ctx.moveTo(-222, -60);
    ctx.quadraticCurveTo(-200, -300, 30, -300);
    ctx.quadraticCurveTo(230, -300, 330, -90);
    ctx.quadraticCurveTo(250, -150, 222, -60);
    ctx.quadraticCurveTo(0, -150, -222, -60);
    fillStroke('#5b8def', 8);
    ctx.fillStyle = 'rgba(255,255,255,0.5)';
    for (const [x, y] of [[-120, -170], [-20, -240], [80, -190], [180, -170], [-60, -130]]) { starPath(x, y, 16, 5, 0.45); ctx.fill(); }
    ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-226, -62); ctx.quadraticCurveTo(0, -150, 226, -62);
    ctx.lineWidth = 58; ctx.strokeStyle = OUT; ctx.stroke(); ctx.lineWidth = 44; ctx.strokeStyle = '#ffffff'; ctx.stroke();
    E(330, -90, 42, 42, '#ffe066', 7);
  }
}
function drawArm(sx, sy, px, py) {
  ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(px, py);
  ctx.lineWidth = 90; ctx.strokeStyle = OUT; ctx.stroke();
  ctx.lineWidth = 74; ctx.strokeStyle = PJ; ctx.stroke();
  E(px, py, 46, 46, FUR, 8);
  E(px, py + 8, 22, 16, MUZ, 0);
}
function drawBody(cx) {
  E(cx - 115, 1622, 92, 52, FUR); E(cx + 115, 1622, 92, 52, FUR);
  E(cx - 115, 1632, 46, 24, MUZ, 0); E(cx + 115, 1632, 46, 24, MUZ, 0);
  const bodyPath = () => { ctx.beginPath(); ctx.ellipse(cx, 1350, 252, 292, 0, 0, Math.PI * 2); };
  bodyPath(); fillStroke(PJ, 0);
  ctx.save(); bodyPath(); ctx.clip();
  ctx.fillStyle = 'rgba(255,255,255,0.55)';
  for (let r = 0; r < 8; r++) for (let c = 0; c < 7; c++) {
    ctx.beginPath(); ctx.arc(cx - 270 + c * 90 + (r % 2 ? 45 : 0), 1070 + r * 80, 14, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
  bodyPath(); fillStroke(null, 8);
  for (const y of [1210, 1320, 1430]) E(cx, y, 15, 15, '#ffe066', 5);
}
function drawBrush(b) {
  ctx.save(); ctx.translate(b.x, b.y); ctx.rotate(b.rot); if (b.scale) ctx.scale(b.scale, b.scale);
  RR(30, -16, 310, 32, 16, '#4dd0c8', 7);
  ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.roundRect(70, -8, 220, 8, 4); ctx.fill();
  starPath(300, 0, 10, 5, 0.45); ctx.fillStyle = '#ffe066'; ctx.fill();
  RR(-74, -8, 120, 24, 11, '#4dd0c8', 7);
  RR(-68, -46, 104, 42, 7, '#ffffff', 6);
  ctx.strokeStyle = '#9ed8ff'; ctx.lineWidth = 4;
  for (let i = 1; i < 6; i++) { ctx.beginPath(); ctx.moveTo(-68 + i * 17.3, -42); ctx.lineTo(-68 + i * 17.3, -8); ctx.stroke(); }
  if (b.paste > 0.01) {
    const L = 106 * b.paste;
    ctx.save(); ctx.beginPath(); ctx.roundRect(-72, -76, L + 6, 34, 17); fillStroke('#ffffff', 6);
    ctx.beginPath(); ctx.roundRect(-72, -76, L + 6, 34, 17); ctx.clip();
    ctx.fillStyle = '#5fd3a0'; ctx.fillRect(-72, -64, L + 6, 9);
    ctx.fillStyle = '#ff7aa8'; ctx.fillRect(-72, -53, L + 6, 5);
    ctx.restore();
  }
  ctx.restore();
}
function drawTube(x, y, rot, squeeze) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
  RR(-14, -36, 28, 40, 6, '#ff6b6b', 6);
  RR(-30, -66, 60, 34, 8, '#ff6b6b', 6);
  ctx.save(); ctx.translate(0, -160); ctx.scale(1 + 0.18 * squeeze, 1 - 0.08 * squeeze);
  ctx.beginPath();
  ctx.moveTo(-48, 96); ctx.lineTo(48, 96); ctx.lineTo(66, -96); ctx.lineTo(-66, -96); ctx.closePath();
  fillStroke('#ffffff', 7);
  ctx.beginPath(); ctx.moveTo(-54, 40); ctx.lineTo(54, 40); ctx.lineTo(60, -30); ctx.lineTo(-60, -30); ctx.closePath();
  fillStroke('#4d96ff', 0);
  starPath(0, 5, 26, 5, 0.45, 0); ctx.fillStyle = '#ffe066'; ctx.fill();
  RR(-72, -122, 144, 30, 6, '#dfe6f0', 6);
  ctx.restore();
  ctx.restore();
}

// ---------- scene 1: bedroom, yawn + brushing ----------
const OMEGA = 2 * Math.PI * 2.2;
function brushAmp(t) {
  return 48 * (prog(t, 6.2, 6.45) * (1 - prog(t, 9.8, 10.0)) + prog(t, 10.3, 10.5) * (1 - prog(t, 13.8, 14.0)));
}
const CLEAN_SPARKLES = [
  [-150, 130, 14.30], [150, 100, 14.45], [-60, 230, 14.60], [100, 235, 14.75],
  [210, -170, 14.95], [-230, -140, 15.10], [260, 40, 15.30], [-260, 30, 15.45],
];
function scene1(t) {
  const cx = 540, hy = 880 + 6 * Math.sin(t * 2.4), my = hy + 105;
  // camera zoom onto the face during brushing
  const z = 1 + 0.55 * easeInOut(prog(t, 5.5, 6.4)) - 0.3 * easeInOut(prog(t, 14.0, 14.8)) - 0.25 * easeInOut(prog(t, 16.9, 17.7));
  ctx.save();
  ctx.translate(540, 1000); ctx.scale(z, z); ctx.translate(-540, -1000);
  drawRoom(t);
  E(540, 1660, 420, 82, '#ff9ecf', 7); E(540, 1660, 330, 58, null, 5);

  const yawn = t < 3 ? easeInOut(prog(t, 0.3, 1.0)) * (1 - easeInOut(prog(t, 1.9, 2.5))) : 0;
  let blink = 0;
  for (const b of [2.85, 7.6, 12.4]) { const d = Math.abs(t - b); if (d < 0.1) blink = Math.max(blink, 1 - d / 0.1); }
  const o = { eyes: 'open', mouth: 'smile', blink, look: [0, 0], yawn, topClean: 0, botClean: 0, glint: 0 };
  if (yawn > 0.2) { o.eyes = 'closed'; o.mouth = 'yawn'; }
  if (t >= 5.9 && t < 17.7) o.mouth = 'grin';
  o.topClean = prog(t, 6.4, 9.6); o.botClean = prog(t, 10.5, 13.6);
  o.glint = prog(t, 14.4, 14.9);
  if (t > 14.3 && t < 17.5) o.eyes = 'happy';
  if (t >= 3.0 && t < 5.4) o.look = [0, 14];

  // brush pose
  const paste = easeInOut(prog(t, 4.2, 5.0));
  let brush = null;
  if (t >= 3.0 && t < 14.6) {
    const floatY = 1470 + 8 * Math.sin(t * 3);
    if (t < 5.4) {
      const p = prog(t, 3.0, 3.55);
      brush = { x: lerp(-450, 430, easeOutBack(p)), y: floatY, rot: lerp(-0.8, 0, easeOut(p)) };
    } else if (t < 6.2) {
      const p = easeInOut(prog(t, 5.4, 6.2));
      brush = { x: lerp(430, cx + 18, p), y: lerp(1470 + 8 * Math.sin(16.2), my + 26, p) - Math.sin(p * Math.PI) * 120, rot: -0.3 * Math.sin(p * Math.PI) };
    } else if (t < 14.0) {
      const top = my + 26, bot = my + 90;
      const yy = lerp(top, bot, easeInOut(prog(t, 10.0, 10.3)));
      const ph = Math.sin(OMEGA * (t - 6.2));
      brush = { x: cx + 18 + brushAmp(t) * ph, y: yy, rot: 0.05 * ph * brushAmp(t) / 48 };
    } else {
      const p = easeIn(prog(t, 14.0, 14.6));
      brush = { x: lerp(cx + 18, 1450, p), y: lerp(my + 90, 1250, p) - Math.sin(p * Math.PI) * 160, rot: p * 3 };
    }
    brush.paste = paste;
    if (t >= 6.2 && t < 14.0) o.look = [(brush.x - cx - 18) * 0.12, 16];
  }

  // arms
  const restL = [cx - 268, 1440], restR = [cx + 268, 1440];
  const upL = [cx - 335, 770], upR = [cx + 335, 770];
  const tada = easeOutBack(prog(t, 14.3, 14.8)) * (1 - easeInOut(prog(t, 16.8, 17.5)));
  let pL = [lerp(restL[0], upL[0], yawn), lerp(restL[1], upL[1], yawn)];
  let pR = [lerp(restR[0], upR[0], yawn), lerp(restR[1], upR[1], yawn)];
  const wave = Math.sin(t * 9);
  pL = [lerp(pL[0], cx - 330 + 25 * wave, tada), lerp(pL[1], 960, tada)];
  pR = [lerp(pR[0], cx + 330 - 25 * wave, tada), lerp(pR[1], 960, tada)];
  const hold = brush ? easeInOut(prog(t, 5.4, 6.0)) * (1 - easeInOut(prog(t, 14.0, 14.3))) : 0;
  if (brush && hold > 0) {
    const gx = brush.x + 300 * Math.cos(brush.rot), gy = brush.y + 300 * Math.sin(brush.rot);
    pR = [lerp(pR[0], gx, hold), lerp(pR[1], gy, hold)];
  }
  const armRFront = hold > 0.01;

  drawBody(cx);
  drawArm(cx - 205, 1170, pL[0], pL[1]);
  if (!armRFront) drawArm(cx + 205, 1170, pR[0], pR[1]);
  ctx.save(); ctx.translate(cx, hy); drawHead(o);

  // foam bubbles while brushing
  const foamFade = 1 - prog(t, 14.0, 14.5);
  for (let i = 0; i < 16; i++) {
    const t0 = 6.5 + i * 0.42;
    if (t < t0 || foamFade <= 0) continue;
    const k = easeOutBack(prog(t, t0, t0 + 0.3)) * foamFade;
    const side = i % 2 ? 1 : -1;
    const bx = side * (95 + rand(i + 1) * 70) + 4 * Math.sin(t * 5 + i);
    const by = 95 + rand(i + 2) * 110 + 3 * Math.cos(t * 4 + i);
    const r = (9 + rand(i + 3) * 15) * k;
    E(bx, by, r, r, 'rgba(255,255,255,0.95)', 3);
    E(bx - r * 0.35, by - r * 0.35, r * 0.25, r * 0.25, '#bfe9ff', 0);
  }
  // pop sparkles where germs vanish
  const germSpark = [];
  for (const [gx, thr] of GERMS_TOP) germSpark.push([gx, 110, 6.4 + (thr + 0.07) * 3.2]);
  for (const [gx, thr] of GERMS_BOT) germSpark.push([gx, 168, 10.5 + (thr + 0.07) * 3.1]);
  for (const [gx, gy, ts] of germSpark) {
    const p = prog(t, ts - 0.05, ts + 0.45);
    if (p > 0 && p < 1) sparkle(gx, gy - 20 * p, 26 * Math.sin(p * Math.PI), p * 2);
  }
  // clean sparkles
  for (const [sx, sy, ts] of CLEAN_SPARKLES) {
    if (t < ts || t > 17.7) continue;
    const k = easeOutBack(prog(t, ts, ts + 0.3)) * (1 - prog(t, 17.3, 17.7));
    sparkle(sx, sy, (34 + 8 * Math.sin(t * 6 + sx)) * k, t * 1.5 + sx);
  }
  ctx.restore();

  if (brush) drawBrush(brush);
  if (armRFront) drawArm(cx + 205, 1170, pR[0], pR[1]);

  // toothpaste tube
  if (t >= 3.4 && t < 5.5) {
    let x, y, rot, sq = 0;
    const fy = 1470 + 8 * Math.sin(t * 3) - 64;
    if (t < 3.95) { const p = prog(t, 3.4, 3.95); x = lerp(1450, 375, easeOutBack(p)); y = lerp(1100, fy, easeOut(p)); rot = lerp(1.8, 0.6, easeOut(p)); }
    else if (t < 5.0) { x = 375 + 100 * paste; y = fy; rot = 0.6; sq = t > 4.15 ? Math.pow(Math.sin(prog(t, 4.15, 5.0) * Math.PI * 3), 2) : 0; }
    else { const p = easeIn(prog(t, 5.0, 5.45)); x = lerp(475, 1500, p); y = lerp(fy, 800, p); rot = 0.6 + 3 * p; }
    drawTube(x, y, rot, sq);
  }
  ctx.restore();
}

// ---------- scene 2: tucked into bed ----------
function scene2(t) {
  drawRoom(t, 1);
  ctx.fillStyle = 'rgba(18,10,60,0.38)'; ctx.fillRect(0, 0, W, H);
  // lamp glow + bedside table
  const lg = ctx.createRadialGradient(1000, 1280, 20, 1000, 1280, 520);
  lg.addColorStop(0, 'rgba(255,214,130,0.55)'); lg.addColorStop(1, 'rgba(255,214,130,0)');
  ctx.fillStyle = lg; ctx.fillRect(0, 0, W, H);
  RR(950, 1390, 200, 190, 16, '#c98a55', 7);
  RR(990, 1330, 22, 62, 6, '#f7e1b5', 6);
  ctx.beginPath(); ctx.moveTo(950, 1340); ctx.lineTo(1052, 1340); ctx.lineTo(1030, 1240); ctx.lineTo(972, 1240); ctx.closePath();
  fillStroke('#ffd166', 7);
  // bed
  const breath = 6 * Math.sin(t * 2.2);
  RR(150, 990, 780, 440, 70, '#c98a55', 8);
  RR(200, 1040, 680, 300, 50, '#dca46c', 6);
  ctx.save(); ctx.translate(540, 1110); ctx.scale(1.4, 1.4);
  ctx.beginPath(); ctx.moveTo(0, 18); ctx.bezierCurveTo(-40, -10, -28, -40, 0, -22); ctx.bezierCurveTo(28, -40, 40, -10, 0, 18);
  ctx.fillStyle = '#ff8fb6'; ctx.fill(); ctx.restore();
  RR(170, 1500, 54, 110, 12, '#a86e3e', 7); RR(856, 1500, 54, 110, 12, '#a86e3e', 7);
  RR(120, 1330, 840, 210, 34, '#ffffff', 8);
  E(540, 1215, 260, 92, '#fff7e6', 8);
  // bear head on pillow
  ctx.save(); ctx.translate(530, 1110); ctx.rotate(-0.13); ctx.scale(0.7, 0.7);
  drawHead({ eyes: 'closed', mouth: 'smile', blink: 0, look: [0, 0], cap: true });
  ctx.restore();
  // quilt
  const qy = 1265 + breath;
  const quilt = () => { ctx.beginPath(); ctx.roundRect(100, qy, 880, 330, 56); };
  quilt(); fillStroke('#ff9ecf', 0);
  ctx.save(); quilt(); ctx.clip();
  const cols = ['#ffd166', '#80d0ff', '#b8f2a0', '#ff9ecf', '#c9a7ff'];
  for (let r = 0; r < 3; r++) for (let c = 0; c < 6; c++) {
    ctx.fillStyle = cols[(r * 2 + c) % cols.length]; ctx.fillRect(100 + c * 147, qy + 50 + r * 100, 147, 100);
    ctx.save(); ctx.setLineDash([12, 10]); ctx.strokeStyle = 'rgba(45,27,78,0.4)'; ctx.lineWidth = 4;
    ctx.strokeRect(100 + c * 147 + 10, qy + 60 + r * 100, 127, 80); ctx.restore();
  }
  ctx.restore();
  quilt(); fillStroke(null, 8);
  RR(96, qy - 6, 888, 70, 35, '#ffffff', 8);
  E(400, qy + 10, 46, 38, FUR, 7); E(670, qy + 10, 46, 38, FUR, 7);
  // Zzz
  for (let k = 0; k < 4; k++) {
    const t0 = 18.9 + k * 1.1, age = t - t0;
    if (age < 0 || age > 2.6) continue;
    const a = clamp(age / 0.3) * (1 - prog(age, 1.9, 2.6));
    const x = 720 + age * 70 + 18 * Math.sin(age * 3), y = 980 - age * 160, s = 54 + age * 34;
    ctx.save(); ctx.globalAlpha = a; ctx.translate(x, y); ctx.rotate(-0.2 + 0.1 * Math.sin(age * 2));
    ctx.font = `700 ${s}px Fredoka, sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.lineJoin = 'round'; ctx.lineWidth = s * 0.22; ctx.strokeStyle = OUT; ctx.strokeText('Z', 0, 0);
    ctx.fillStyle = '#ffffff'; ctx.fillText('Z', 0, 0);
    ctx.restore();
  }
  // vignette
  const vg = ctx.createRadialGradient(540, 1100, 500, 540, 1100, 1300);
  vg.addColorStop(0, 'rgba(10,5,40,0)'); vg.addColorStop(1, 'rgba(10,5,40,0.55)');
  ctx.fillStyle = vg; ctx.fillRect(0, 0, W, H);
}

// ---------- captions ----------
const CAPTIONS = [
  { a: 0.2, b: 2.85, lines: ['Bedtime,', 'Little Bear!'] },
  { a: 3.0, b: 5.85, lines: ['First...', 'Toothpaste!'] },
  { a: 6.1, b: 9.95, lines: ['Brush the', 'TOP!'] },
  { a: 10.1, b: 13.9, lines: ['Brush the', 'BOTTOM!'] },
  { a: 14.1, b: 17.75, lines: ['Sparkly', 'CLEAN!'] },
  { a: 18.5, b: 23.5, lines: ['Your turn!', 'Goodnight!'] },
];
function drawCaption(t) {
  for (const c of CAPTIONS) {
    if (t < c.a || t > c.b) continue;
    const s = easeOutElastic(prog(t, c.a, c.a + 0.7)) * (1 - easeIn(prog(t, c.b - 0.2, c.b)));
    if (s <= 0.001) continue;
    ctx.save(); ctx.translate(540, 270); ctx.rotate(0.035 * Math.sin(t * 3)); ctx.scale(s, s);
    ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
    c.lines.forEach((line, li) => {
      let size = li === 0 ? 104 : 150;
      ctx.font = `700 ${size}px Fredoka, sans-serif`;
      let w = ctx.measureText(line).width;
      if (w > 980) { size *= 980 / w; ctx.font = `700 ${size}px Fredoka, sans-serif`; w = ctx.measureText(line).width; }
      const y = li === 0 ? -78 : 50;
      let x = -w / 2;
      [...line].forEach((ch, i) => {
        const cw = ctx.measureText(ch).width;
        const bob = li === 1 ? 10 * Math.sin(t * 7 - i * 0.6) : 0;
        ctx.lineWidth = size * 0.2; ctx.strokeStyle = OUT;
        ctx.strokeText(ch, x, y + bob + 8);
        ctx.strokeText(ch, x, y + bob);
        ctx.fillStyle = li === 0 ? '#ffffff' : ['#ffd93d', '#ff8fb6', '#7ce0ff', '#9cf08a'][i % 4];
        ctx.fillText(ch, x, y + bob);
        x += cw;
      });
    });
    ctx.restore();
  }
}

// ---------- frame ----------
window.DURATION = DURATION;
window.renderFrame = function (t) {
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.globalAlpha = 1;
  ctx.clearRect(0, 0, W, H);
  const T1 = 17.8, T2 = 18.45;
  if (t < T2) scene1(t);
  if (t >= T1) {
    const p = easeInOut(prog(t, T1, T2)), r = p * 1500;
    ctx.save(); ctx.beginPath(); ctx.arc(540, 1100, Math.max(1, r), 0, Math.PI * 2); ctx.clip();
    scene2(t); ctx.restore();
    if (p > 0 && p < 1) {
      ctx.beginPath(); ctx.arc(540, 1100, r, 0, Math.PI * 2);
      ctx.lineWidth = 40; ctx.strokeStyle = OUT; ctx.stroke();
      ctx.lineWidth = 26; ctx.strokeStyle = '#ffe066'; ctx.stroke();
      for (let i = 0; i < 12; i++) {
        const a = i * Math.PI / 6 + p * 2;
        starPath(540 + Math.cos(a) * r, 1100 + Math.sin(a) * r, 34, 5, 0.45, a);
        fillStroke('#ffffff', 5);
      }
    }
  }
  drawCaption(t);
};
