// "Little Red Car Learns Colours" — 22s vertical kids short.
// renderFrame(t) draws the frame at time t (seconds). Fully deterministic.
const W = 1080, H = 1920;
const cv = document.getElementById('c');
const ctx = cv.getContext('2d');
const OUT = '#2d1b4e';
const DURATION = 22;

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
    i ? ctx.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr) : ctx.moveTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr);
  }
  ctx.closePath();
}
function sparkle(x, y, r, rot = 0) {
  if (r <= 0.5) return;
  starPath(x, y, r, 4, 0.3, rot); ctx.fillStyle = '#fff6b0'; ctx.fill();
  starPath(x, y, r * 0.5, 4, 0.35, rot); ctx.fillStyle = '#ffffff'; ctx.fill();
}

// ---------- timeline ----------
const PAINTS = [
  { name: 'BLUE', color: '#3d8bff', light: '#9cc4ff', hit: 3.9 },
  { name: 'YELLOW', color: '#ffd23f', light: '#fff0a6', hit: 6.9 },
  { name: 'GREEN', color: '#35c96a', light: '#a6efbf', hit: 9.9 },
  { name: 'PURPLE', color: '#a55eea', light: '#dcbcff', hit: 12.9 },
];
const RAINBOW_HIT = 15.9;
const RAINBOW = ['#ff4b4b', '#ff9f2e', '#ffd23f', '#35c96a', '#3d8bff', '#a55eea'];
const CAR_X = 540, ROAD_Y = 1520, SPEED = 700;

// world scroll: integrate a piecewise speed curve
function speedAt(t) {
  if (t < 3.0) return 0;
  if (t < 3.4) return SPEED * easeInOut(prog(t, 3.0, 3.4));
  if (t < 18.4) return SPEED;
  return SPEED * (1 - easeInOut(prog(t, 18.4, 19.2)));
}
const DT = 1 / 600, TABLE = [0];
for (let i = 1; i <= DURATION / DT + 10; i++) TABLE.push(TABLE[i - 1] + speedAt((i - 0.5) * DT) * DT);
function worldX(t) { const f = clamp(t, 0, DURATION) / DT, i = Math.floor(f); return lerp(TABLE[i], TABLE[i + 1], f - i); }
PAINTS.forEach(p => { p.wx = worldX(p.hit); });
const RAINBOW_WX = worldX(RAINBOW_HIT);

// car's screen x (enters from the left at the start)
function carScreenX(t) { return t < 1.3 ? lerp(-480, CAR_X, easeOut(prog(t, 0, 1.3))) : CAR_X; }

// ---------- background ----------
function drawBackground(t, wx) {
  const sky = ctx.createLinearGradient(0, 0, 0, 1250);
  sky.addColorStop(0, '#5ec8ff'); sky.addColorStop(1, '#c9f0ff');
  ctx.fillStyle = sky; ctx.fillRect(0, 0, W, 1300);
  // sun
  const sx = 830, sy = 830;
  ctx.save(); ctx.translate(sx, sy); ctx.rotate(t * 0.4);
  for (let i = 0; i < 12; i++) { ctx.rotate(Math.PI / 6); RR(110, -14, 60, 28, 14, '#ffc93c', 6); }
  ctx.restore();
  E(sx, sy, 100, 100, '#ffe066', 8);
  E(sx - 42, sy + 25, 16, 10, 'rgba(255,140,120,0.6)', 0); E(sx + 42, sy + 25, 16, 10, 'rgba(255,140,120,0.6)', 0);
  E(sx - 32, sy - 14, 9, 12, OUT, 0); E(sx + 32, sy - 14, 9, 12, OUT, 0);
  ctx.lineCap = 'round'; ctx.lineWidth = 7; ctx.strokeStyle = OUT;
  ctx.beginPath(); ctx.arc(sx, sy + 12, 30, 0.2 * Math.PI, 0.8 * Math.PI); ctx.stroke();
  // clouds
  for (let i = 0; i < 5; i++) {
    const span = 1700;
    let x = ((i * 430 - wx * 0.15 - t * 12) % span + span) % span - 300;
    const y = 760 + rand(i) * 230, s = 0.8 + rand(i + 9) * 0.5;
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    ctx.beginPath();
    ctx.arc(-70, 10, 50, Math.PI * 0.5, Math.PI * 1.5); ctx.arc(-10, -25, 60, Math.PI, Math.PI * 1.95);
    ctx.arc(65, 5, 48, Math.PI * 1.4, Math.PI * 0.5); ctx.closePath();
    fillStroke('#ffffff', 7);
    ctx.restore();
  }
  // far hills
  ctx.beginPath(); ctx.moveTo(0, 1300);
  for (let x = 0; x <= W + 20; x += 20) ctx.lineTo(x, 1090 + 60 * Math.sin((x + wx * 0.25) * 0.006) + 30 * Math.sin((x + wx * 0.25) * 0.013));
  ctx.lineTo(W, 1300); ctx.closePath(); fillStroke('#8ddc7a', 7);
  // near hills
  ctx.beginPath(); ctx.moveTo(0, 1320);
  for (let x = 0; x <= W + 20; x += 20) ctx.lineTo(x, 1180 + 40 * Math.sin((x + wx * 0.5) * 0.009 + 1));
  ctx.lineTo(W, 1320); ctx.closePath(); fillStroke('#5cc65a', 7);
  // trees
  const span = 1500;
  for (let i = 0; i < 6; i++) {
    const x = ((i * 250 + rand(i) * 120 - wx * 0.6) % span + span) % span - 200;
    const y = 1290, s = 0.7 + rand(i + 3) * 0.4;
    RR(x - 14 * s, y - 90 * s, 28 * s, 95 * s, 8, '#a8693d', 6);
    E(x, y - 130 * s, 75 * s, 70 * s, i % 2 ? '#3fb35a' : '#4fc26a', 7);
    E(x - 22 * s, y - 150 * s, 18 * s, 12 * s, 'rgba(255,255,255,0.25)', 0);
  }
  // grass strip + road
  ctx.fillStyle = '#7fd86d'; ctx.fillRect(0, 1290, W, 60);
  ctx.fillStyle = '#5f6b85'; ctx.fillRect(0, 1350, W, 270);
  ctx.strokeStyle = OUT; ctx.lineWidth = 8;
  ctx.beginPath(); ctx.moveTo(0, 1350); ctx.lineTo(W, 1350); ctx.moveTo(0, 1620); ctx.lineTo(W, 1620); ctx.stroke();
  ctx.fillStyle = '#ffffff';
  const dashOff = ((-wx % 220) + 220) % 220;
  for (let i = -1; i < 7; i++) {
    ctx.beginPath(); ctx.roundRect(dashOff + i * 220 - 60, 1430, 120, 18, 9); ctx.fill();
  }
  // foreground grass + flowers
  ctx.fillStyle = '#6ccf5c'; ctx.fillRect(0, 1620, W, 300);
  for (let i = 0; i < 9; i++) {
    const x = ((i * 170 + rand(i + 20) * 90 - wx * 1.25) % 1530 + 1530) % 1530 - 150;
    const y = 1700 + rand(i + 30) * 160;
    const c = ['#ff7aa8', '#ffd23f', '#ffffff', '#b98cff'][i % 4];
    ctx.strokeStyle = '#3a9a46'; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y + 50); ctx.stroke();
    for (let k = 0; k < 5; k++) { const a = k * Math.PI * 2 / 5 + t; E(x + Math.cos(a) * 16, y + Math.sin(a) * 16, 12, 12, c, 4); }
    E(x, y, 10, 10, '#ffb72e', 4);
  }
}

// ---------- car ----------
function bodyPath() {
  ctx.beginPath();
  ctx.moveTo(-300, -95);
  ctx.lineTo(-300, -190);
  ctx.quadraticCurveTo(-300, -235, -250, -238);
  ctx.lineTo(-195, -240);
  ctx.quadraticCurveTo(-175, -400, -40, -405);
  ctx.lineTo(70, -405);
  ctx.quadraticCurveTo(160, -400, 200, -245);
  ctx.lineTo(265, -235);
  ctx.quadraticCurveTo(318, -225, 318, -170);
  ctx.lineTo(318, -95);
  ctx.quadraticCurveTo(318, -70, 290, -70);
  ctx.lineTo(-275, -70);
  ctx.quadraticCurveTo(-300, -70, -300, -95);
  ctx.closePath();
}
function paintFill(paint) {
  if (paint === 'rainbow') {
    for (let i = 0; i < 6; i++) { ctx.fillStyle = RAINBOW[i]; ctx.fillRect(-340, -420 + i * 58.5, 700, 60); }
  } else { ctx.fillStyle = paint; ctx.fillRect(-340, -420, 700, 360); }
}
function wheel(x, y, ang) {
  E(x, y, 82, 82, '#33344a', 8);
  E(x, y, 46, 46, '#d7dbe6', 6);
  ctx.save(); ctx.translate(x, y); ctx.rotate(ang);
  ctx.strokeStyle = '#8b90a3'; ctx.lineWidth = 8; ctx.lineCap = 'round';
  for (let i = 0; i < 5; i++) { ctx.rotate(Math.PI * 2 / 5); ctx.beginPath(); ctx.moveTo(10, 0); ctx.lineTo(38, 0); ctx.stroke(); }
  ctx.restore();
  E(x, y, 13, 13, '#ff4b4b', 5);
}
// layers: [{paint, boundary}] — paint applies where local x > boundary (front first)
function drawCar(c) {
  ctx.save();
  ctx.translate(c.x, ROAD_Y - c.hop);
  E(0, c.hop + 4, 330 - c.hop * 0.4, 26, 'rgba(30,20,60,0.25)', 0);
  wheel(-180, -82 + c.hop * 0, c.wheelAng);
  wheel(185, -82, c.wheelAng);
  ctx.translate(0, -80 + c.bob);
  ctx.rotate(c.tilt);
  ctx.scale(1 + c.squash * 0.06, 1 - c.squash * 0.08);
  ctx.translate(0, 80);
  // body paint layers
  bodyPath(); ctx.save(); ctx.clip();
  paintFill(c.layers[0].paint);
  for (let i = 1; i < c.layers.length; i++) {
    const b = c.layers[i].boundary;
    if (b > 340) continue;
    ctx.save(); ctx.beginPath(); ctx.rect(Math.max(b, -400), -440, 800, 400); ctx.clip(); paintFill(c.layers[i].paint); ctx.restore();
  }
  // shine
  ctx.fillStyle = 'rgba(255,255,255,0.28)';
  ctx.beginPath(); ctx.roundRect(-270, -220, 520, 26, 13); ctx.fill();
  ctx.restore();
  bodyPath(); fillStroke(null, 9);
  // window
  ctx.beginPath();
  ctx.moveTo(-160, -250); ctx.quadraticCurveTo(-140, -375, -40, -378); ctx.lineTo(70, -378);
  ctx.quadraticCurveTo(140, -372, 172, -250); ctx.closePath();
  fillStroke('#d9f4ff', 8);
  ctx.save(); ctx.clip(); ctx.fillStyle = 'rgba(255,255,255,0.7)';
  ctx.beginPath(); ctx.moveTo(-120, -260); ctx.lineTo(-60, -380); ctx.lineTo(-30, -380); ctx.lineTo(-90, -260); ctx.fill();
  ctx.restore();
  // eyes in the window, looking forward
  for (const [ex, front] of [[-40, false], [70, true]]) {
    const ey = -312;
    const closed = c.blink > 0.6 || (front && c.wink > 0.5);
    if (closed) {
      ctx.lineWidth = 9; ctx.strokeStyle = OUT; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.arc(ex, ey - 6, 30, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke();
    } else {
      E(ex, ey, 38, 44, '#ffffff', 7);
      E(ex + 12 + c.look, ey + 4, 22, 25, OUT, 0);
      E(ex + 20 + c.look, ey - 6, 8, 8, '#ffffff', 0);
    }
  }
  // door + handle
  ctx.lineWidth = 6; ctx.strokeStyle = 'rgba(45,27,78,0.55)';
  ctx.beginPath(); ctx.moveTo(10, -235); ctx.lineTo(10, -100); ctx.stroke();
  RR(-60, -200, 50, 14, 7, 'rgba(255,255,255,0.8)', 4);
  // smile on the front
  ctx.lineWidth = 9; ctx.strokeStyle = OUT; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.arc(250, -175, 40, 0.15 * Math.PI, 0.75 * Math.PI); ctx.stroke();
  E(245, -128, 18, 12, 'rgba(255,120,150,0.55)', 0);
  // lights + bumpers
  E(300, -200, 18, 24, '#fff3a6', 6);
  RR(-310, -185, 22, 40, 8, '#ff6b6b', 6);
  RR(290, -110, 46, 34, 14, '#d7dbe6', 7);
  RR(-326, -110, 46, 34, 14, '#d7dbe6', 7);
  // headlight beam glint
  if (c.honk > 0) {
    ctx.save(); ctx.globalAlpha = c.honk; ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 10; ctx.lineCap = 'round';
    for (const a of [-0.5, 0, 0.5]) { ctx.beginPath(); ctx.moveTo(350 + 20 * Math.cos(a), -200 + 60 * Math.sin(a)); ctx.lineTo(350 + 70 * Math.cos(a), -200 + 90 * Math.sin(a) * 1.4); ctx.stroke(); }
    ctx.restore();
  }
  ctx.restore();
}

// ---------- puddles, splashes, rainbow, confetti ----------
function drawPuddle(p, sx) {
  if (sx < -400 || sx > 1500) return;
  ctx.save(); ctx.translate(sx, ROAD_Y + 10);
  ctx.beginPath();
  ctx.moveTo(-190, 0);
  ctx.bezierCurveTo(-200, -40, -80, -48, 0, -42); ctx.bezierCurveTo(110, -50, 210, -30, 190, 4);
  ctx.bezierCurveTo(200, 40, 60, 44, -20, 38); ctx.bezierCurveTo(-120, 44, -200, 34, -190, 0);
  fillStroke(p.color, 7);
  E(-60, -12, 60, 12, p.light, 0);
  E(70, 8, 26, 7, p.light, 0);
  ctx.restore();
}
function drawTrack(p, sx, carRear) {
  const x0 = sx, x1 = Math.min(carRear, sx + 900);
  if (x1 <= x0 + 5) return;
  const g = ctx.createLinearGradient(x0, 0, sx + 900, 0);
  g.addColorStop(0, p.color); g.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.save(); ctx.globalAlpha = 0.7; ctx.fillStyle = g;
  ctx.beginPath(); ctx.roundRect(x0, ROAD_Y + 6, x1 - x0, 16, 8); ctx.fill(); ctx.restore();
}
function drawSplash(p, t, sx) {
  for (const [wt, wo] of [[p.hit - 185 / SPEED, 0], [p.hit + 180 / SPEED, 1]]) {
    const age = t - wt;
    if (age < 0 || age > 1.2) continue;
    for (let i = 0; i < 14; i++) {
      const k = i + wo * 20 + p.hit * 3;
      const vx = (rand(k) - 0.5) * 700, vy = -500 - rand(k + 1) * 700;
      const x = sx + vx * age, y = ROAD_Y - 10 + vy * age + 1400 * age * age;
      if (y > ROAD_Y + 20) continue;
      const r = (14 + rand(k + 2) * 18) * (1 - age / 1.4);
      E(x, y, r, r * 1.15, i % 3 ? p.color : p.light, 5);
    }
  }
}
function drawRainbow(sx) {
  if (sx < -700 || sx > 1800) return;
  ctx.lineCap = 'butt';
  for (let i = 0; i < 6; i++) {
    ctx.beginPath(); ctx.arc(sx, ROAD_Y + 40, 560 - i * 44, Math.PI, 0);
    ctx.lineWidth = 48; ctx.strokeStyle = OUT; ctx.stroke();
    ctx.lineWidth = 40; ctx.strokeStyle = RAINBOW[i]; ctx.stroke();
  }
  for (const s of [-1, 1]) {
    ctx.save(); ctx.translate(sx + s * 450, ROAD_Y + 20);
    ctx.beginPath(); ctx.arc(-60, 0, 55, Math.PI * 0.5, Math.PI * 1.5); ctx.arc(0, -30, 65, Math.PI, Math.PI * 2);
    ctx.arc(60, 0, 55, Math.PI * 1.5, Math.PI * 0.5); ctx.closePath(); fillStroke('#ffffff', 7);
    ctx.restore();
  }
}
function drawConfetti(t) {
  const t0 = RAINBOW_HIT - 0.1;
  if (t < t0) return;
  const fade = 1 - prog(t, 19.0, 19.8);
  if (fade <= 0) return;
  ctx.save(); ctx.globalAlpha = fade;
  for (let i = 0; i < 70; i++) {
    const delay = rand(i + 50) * 1.2, age = t - t0 - delay;
    if (age < 0) continue;
    const x = rand(i) * W + 60 * Math.sin(age * 3 + i);
    const y = -40 + age * (380 + rand(i + 7) * 300);
    ctx.save(); ctx.translate(x, y); ctx.rotate(age * (3 + rand(i + 3) * 4));
    ctx.scale(1, Math.cos(age * 6 + i));
    ctx.fillStyle = RAINBOW[i % 6]; ctx.fillRect(-12, -7, 24, 14);
    ctx.restore();
  }
  ctx.restore();
}

// ---------- captions ----------
const CAPTIONS = [
  { a: 0.5, b: 2.9, lines: ['Beep beep!', 'Hi friends!'], colors: ['#ff4b4b', '#ff9f2e', '#ffd23f', '#35c96a', '#3d8bff', '#a55eea'] },
  ...PAINTS.map(p => ({ a: p.hit - 0.3, b: p.hit + 1.8, lines: ['Splash!', p.name + '!'], colors: [p.color] })),
  { a: 14.95, b: 15.75, lines: ['Look...', 'a RAINBOW!'], colors: RAINBOW },
  { a: 15.9, b: 18.9, lines: ['Wow!', 'RAINBOW CAR!'], colors: RAINBOW },
  { a: 19.1, b: 22.5, lines: ["What's YOUR", 'favourite colour?'], colors: RAINBOW },
];
function drawCaption(t) {
  for (const c of CAPTIONS) {
    if (t < c.a || t > c.b) continue;
    const s = easeOutElastic(prog(t, c.a, c.a + 0.7)) * (1 - easeIn(prog(t, c.b - 0.2, c.b)));
    if (s <= 0.001) continue;
    ctx.save(); ctx.translate(540, 270); ctx.rotate(0.035 * Math.sin(t * 3)); ctx.scale(s, s);
    ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
    c.lines.forEach((line, li) => {
      let size = li === 0 ? 104 : 160;
      ctx.font = `700 ${size}px Fredoka, sans-serif`;
      let w = ctx.measureText(line).width;
      if (w > 990) { size *= 990 / w; ctx.font = `700 ${size}px Fredoka, sans-serif`; w = ctx.measureText(line).width; }
      const y = li === 0 ? -80 : 52;
      let x = -w / 2, ci = 0;
      [...line].forEach((ch, i) => {
        const cw = ctx.measureText(ch).width;
        const bob = li === 1 ? 10 * Math.sin(t * 7 - i * 0.6) : 0;
        ctx.lineWidth = size * 0.2; ctx.strokeStyle = OUT;
        ctx.strokeText(ch, x, y + bob + 8); ctx.strokeText(ch, x, y + bob);
        ctx.fillStyle = li === 0 ? '#ffffff' : c.colors[ci % c.colors.length];
        if (ch !== ' ') ci++;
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
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.clearRect(0, 0, W, H);
  const wx = worldX(t);
  const cx = carScreenX(t);
  // camera: zoom 1.2x so the car fills more of the tall frame (captions stay unzoomed)
  ctx.save(); ctx.translate(540, 1250); ctx.scale(1.2, 1.2); ctx.translate(-540, -1330);
  drawBackground(t, wx);

  const rbx = CAR_X + RAINBOW_WX - wx;
  drawRainbow(rbx);
  for (const p of PAINTS) { const sx = CAR_X + p.wx - wx; drawPuddle(p, sx); drawTrack(p, sx, cx - 260); }

  // car state
  const layers = [{ paint: '#ff4b4b', boundary: -999 }];
  for (const p of PAINTS) layers.push({ paint: p.color, boundary: CAR_X + p.wx - wx - cx });
  layers.push({ paint: 'rainbow', boundary: rbx - cx });
  let blink = 0;
  for (const b of [2.0, 8.3, 14.2, 21.3]) { const d = Math.abs(t - b); if (d < 0.1) blink = Math.max(blink, 1 - d / 0.1); }
  const skid = Math.sin(Math.PI * prog(t, 1.05, 1.6));
  const honk = Math.max(Math.sin(Math.PI * prog(t, 1.75, 2.0)), Math.sin(Math.PI * prog(t, 2.1, 2.35)));
  const stopTilt = Math.sin(Math.PI * prog(t, 18.9, 19.5));
  let hop = 0, squash = honk * 0.7;
  for (const h of [3.2, ...PAINTS.map(p => p.hit + 0.55), RAINBOW_HIT + 0.55, 19.6, 20.9]) {
    const p = prog(t, h, h + 0.5);
    if (p > 0 && p < 1) hop = Math.max(hop, 70 * Math.sin(Math.PI * p));
    const land = prog(t, h + 0.5, h + 0.7);
    if (land > 0 && land < 1) squash = Math.max(squash, Math.sin(Math.PI * land));
  }
  const moving = speedAt(t) > 1 || t < 1.3;
  const car = {
    x: cx, layers, blink, honk, hop, squash,
    wink: prog(t, 20.2, 20.25) * (1 - prog(t, 20.75, 20.8)),
    bob: moving ? 3 * Math.sin(t * 22) : 2 * Math.sin(t * 3),
    tilt: 0.06 * skid + 0.05 * stopTilt - (t > 3 && t < 3.4 ? 0.03 : 0),
    wheelAng: (cx + wx) / 82, look: honk * 6,
  };
  // skid smoke
  for (let i = 0; i < 6; i++) {
    const age = t - (1.0 + i * 0.07);
    if (age < 0 || age > 0.9) continue;
    const r = 30 + age * 90;
    ctx.save(); ctx.globalAlpha = 0.8 * (1 - age / 0.9);
    E(cx - 260 - age * 180 - i * 15, ROAD_Y - 40 - age * 80 - rand(i) * 30, r, r * 0.8, '#ffffff', 5);
    ctx.restore();
  }
  drawCar(car);
  for (const p of PAINTS) drawSplash(p, t, CAR_X + p.wx - wx);
  // honk notes
  if (t > 1.7 && t < 2.6) {
    for (const [ts, dy] of [[1.75, 0], [2.1, -60]]) {
      const age = t - ts; if (age < 0 || age > 0.5) continue;
      ctx.save(); ctx.globalAlpha = 1 - age / 0.5;
      const bx = cx + 170 + age * 100 + (dy ? 60 : 0), by = ROAD_Y - 470 + dy - age * 90, bs = 1 + 0.3 * easeOutBack(clamp(age / 0.15));
      ctx.translate(bx, by); ctx.rotate(0.15); ctx.scale(bs, bs);
      ctx.font = '700 80px Fredoka, sans-serif'; ctx.textAlign = 'center'; ctx.lineJoin = 'round';
      ctx.lineWidth = 16; ctx.strokeStyle = OUT; ctx.strokeText('BEEP!', 0, 0);
      ctx.fillStyle = '#ffd23f'; ctx.fillText('BEEP!', 0, 0);
      ctx.restore();
    }
  }
  // sparkles around the rainbow car
  if (t > RAINBOW_HIT + 0.3) {
    for (let i = 0; i < 8; i++) {
      const a = i * Math.PI / 4 + t * 0.8, k = easeOutBack(prog(t, RAINBOW_HIT + 0.3 + i * 0.08, RAINBOW_HIT + 0.6 + i * 0.08));
      sparkle(cx + Math.cos(a) * 400, ROAD_Y - 230 + Math.sin(a) * 260, (26 + 8 * Math.sin(t * 6 + i)) * k, t * 2 + i);
    }
  }
  ctx.restore();
  drawConfetti(t);
  drawCaption(t);
};
