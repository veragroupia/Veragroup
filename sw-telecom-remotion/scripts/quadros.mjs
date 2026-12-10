// Renderiza quadros soltos para revisão: node scripts/quadros.mjs <composição> <q1,q2,...> [pasta] [guias]
import {bundle} from '@remotion/bundler';
import {renderStill, selectComposition} from '@remotion/renderer';
import path from 'node:path';
import fs from 'node:fs';

const [, , id = 'SwTelecomReels', lista = '0', pasta = 'out/stills', guias = ''] = process.argv;
const raiz = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const serveUrl = await bundle({entryPoint: path.join(raiz, 'src/index.ts'), publicDir: path.join(raiz, 'public')});
const inputProps = guias ? {guias: true} : {};
const comp = await selectComposition({serveUrl, id, inputProps, chromiumOptions: {gl: 'swangle'}});
fs.mkdirSync(path.join(raiz, pasta), {recursive: true});
for (const q of lista.split(',').map(Number)) {
  const t = Date.now();
  const saida = path.join(raiz, pasta, `${id}-${String(q).padStart(4, '0')}.png`);
  await renderStill({composition: comp, serveUrl, frame: q, output: saida, inputProps: {...comp.props, ...inputProps}, chromiumOptions: {gl: 'swangle'}, imageFormat: 'png', scale: 0.5});
  console.log(q, `${Date.now() - t}ms`);
}
