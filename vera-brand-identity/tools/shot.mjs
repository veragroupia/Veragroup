// Uso: node tools/shot.mjs entrada.html saida.png [largura] [escala]
import { createRequire } from 'module';
const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
const [,, inp, out, w='1600', scale='1'] = process.argv;
const b = await chromium.launch();
const p = await b.newPage({ viewport: { width: +w, height: 800 }, deviceScaleFactor: +scale });
await p.goto('file://' + (inp.startsWith('/') ? inp : process.cwd() + '/' + inp));
await p.waitForTimeout(300);
await p.screenshot({ path: out, fullPage: true });
await b.close();
