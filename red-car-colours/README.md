# Little Red Car Learns Colours (kids YouTube Short)

22-second vertical (1080×1920, 30 fps) animated short. All art, music and sound effects are generated in code.

- `scene.html` / `scene.js`: canvas animation (`renderFrame(t)`)
- `audio.py`: synthesises music + SFX into `out/audio.wav`
- `render.js`: captures every frame with headless Chromium (Playwright) and encodes with ffmpeg
- `youtube-metadata.md`: title, description and tags for upload

Rebuild:
```bash
python3 audio.py && node render.js
```
