// Exporta cada prancha e os ícones em PNG. Uso: node tools/png.mjs
import { createRequire } from 'module'; import fs from 'fs';
const require = createRequire(import.meta.url); const { chromium } = require('playwright');
const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 });
await p.goto('file://' + process.cwd() + '/fase2-prancha/index.html');
await p.addStyleTag({ content: '.anim .dot,.anim .ink{animation:none!important}.nav{position:static}' });
fs.mkdirSync('fase2-prancha/png', { recursive: true });
for (const id of ['horizonte','vertice','ponto-final','impulso','cunha','portal']) {
  await p.locator('#' + id).screenshot({ path: `fase2-prancha/png/prancha-${id}.png` });
}
await p.locator('.top').screenshot({ path: 'fase2-prancha/png/capa.png' });
// isotipos e ícones em PNG transparente (512 px)
const q = await b.newPage({ viewport: { width: 512, height: 512 }, deviceScaleFactor: 1 });
for (const f of fs.readdirSync('fase2-prancha/svg').filter(f => /isotipo-cor|app-ios|app-android/.test(f))) {
  await q.setContent(`<style>html,body{margin:0;background:transparent}svg{width:512px;height:512px;display:block}</style>${fs.readFileSync('fase2-prancha/svg/' + f, 'utf8')}`);
  await q.screenshot({ path: 'fase2-prancha/png/' + f.replace('.svg', '-512.png'), omitBackground: true });
}
await b.close();
