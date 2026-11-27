# Brush Your Teeth, Little Bear! (kids YouTube Short)

23-second vertical (1080×1920, 30 fps) animated short. All art, music and sound effects are generated in code.

- `scene.html` / `scene.js`: canvas animation (`renderFrame(t)`)
- `audio.py`: synthesises music + SFX into `out/audio.wav`
- `render.js`: captures every frame with headless Chromium (Playwright) and encodes with ffmpeg
- `assets/Fredoka.woff2`: Fredoka font (SIL Open Font License)
- `youtube-metadata.md`: title, description and tags for upload

Rebuild:
```bash
python3 audio.py && node render.js
```
Preview stills: `node render.js --stills 1,8,15`
