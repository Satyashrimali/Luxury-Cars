// Renders scene.html frame by frame with headless Chromium and encodes an MP4.
// Usage:
//   node render.js                  -> out/brush-teeth-bear.mp4 (needs out/audio.wav, see audio.py)
//   node render.js --stills 1,4.5,8 -> out/still_<t>.png for quick previews
const { chromium } = require('playwright');
const { spawn } = require('child_process');
const fs = require('fs');
const path = require('path');

const FPS = 30;
const dir = __dirname;
const outDir = path.join(dir, 'out');
fs.mkdirSync(outDir, { recursive: true });

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1080, height: 1920 }, deviceScaleFactor: 1 });
  await page.goto('file://' + path.join(dir, 'scene.html'));
  const fontB64 = fs.readFileSync(path.join(dir, 'assets', 'Fredoka.woff2')).toString('base64');
  await page.evaluate(async (b64) => {
    const f = new FontFace('Fredoka', `url(data:font/woff2;base64,${b64})`, { weight: '300 700' });
    await f.load(); document.fonts.add(f);
  }, fontB64);
  const duration = await page.evaluate(() => window.DURATION);

  const stillsArg = process.argv.indexOf('--stills');
  if (stillsArg !== -1) {
    for (const ts of process.argv[stillsArg + 1].split(',')) {
      await page.evaluate((t) => window.renderFrame(t), parseFloat(ts));
      await page.screenshot({ path: path.join(outDir, `still_${ts}.png`) });
    }
    await browser.close();
    return;
  }

  const audio = path.join(outDir, 'audio.wav');
  const outFile = path.join(outDir, 'brush-teeth-bear.mp4');
  const ffArgs = ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', String(FPS), '-i', '-'];
  if (fs.existsSync(audio)) ffArgs.push('-i', audio, '-c:a', 'aac', '-b:a', '192k');
  ffArgs.push('-c:v', 'libx264', '-preset', 'medium', '-crf', '18', '-pix_fmt', 'yuv420p',
    '-r', String(FPS), '-t', String(duration), '-movflags', '+faststart', outFile);
  const ff = spawn('ffmpeg', ffArgs, { stdio: ['pipe', 'inherit', 'inherit'] });

  const total = Math.round(duration * FPS);
  for (let i = 0; i < total; i++) {
    await page.evaluate((t) => window.renderFrame(t), i / FPS);
    const buf = await page.screenshot({ type: 'png' });
    if (!ff.stdin.write(buf)) await new Promise((r) => ff.stdin.once('drain', r));
    if (i % 60 === 0) process.stdout.write(`frame ${i}/${total}\n`);
  }
  ff.stdin.end();
  await new Promise((r) => ff.on('close', r));
  await browser.close();
  console.log('wrote', outFile);
})();
