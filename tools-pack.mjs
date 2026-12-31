// node tools-pack.mjs CLIPS_DIR  → public/voice/voice.bin + voice.json
import fs from 'node:fs'; import { LINES } from './src/lines.js'; const d = process.argv[2], idx = {}, b = []; let o = 0;
for (const k of Object.keys(LINES)) { const f = `${d}/${k}.mp3`; if (!fs.existsSync(f)) { console.log('missing', k); continue; } const x = fs.readFileSync(f); idx[k] = [o, x.length]; o += x.length; b.push(x); }
fs.mkdirSync('public/voice', { recursive: true }); fs.writeFileSync('public/voice/voice.bin', Buffer.concat(b)); fs.writeFileSync('public/voice/voice.json', JSON.stringify(idx)); console.log(Object.keys(idx).length, 'clips', (o / 1e6).toFixed(2), 'MB');
