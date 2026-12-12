import fs from 'node:fs';
import { transformSync } from 'esbuild';

const homeSources = [
  'procedures.js',
  'assets/home-core.js',
  'soy-cliente.js',
  'home-refinement.js',
  'assistant-tools.js',
  'assets/aerolex-tracking.js'
];

const combined = homeSources.map(f => `/* ${f} */\n;` + fs.readFileSync(f, 'utf8')).join('\n');
const homeMin = transformSync(combined, {
  minify: true,
  legalComments: 'none',
  target: ['es2020']
});
fs.writeFileSync('assets/home-app.min.js', homeMin.code, 'utf8');

const trackMin = transformSync(fs.readFileSync('assets/aerolex-tracking.js', 'utf8'), {
  minify: true,
  legalComments: 'none',
  target: ['es2020']
});
fs.writeFileSync('assets/aerolex-tracking.min.js', trackMin.code, 'utf8');

console.log(`Built assets/home-app.min.js (${homeMin.code.length} bytes) & assets/aerolex-tracking.min.js (${trackMin.code.length} bytes).`);
