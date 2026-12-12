const fs = require('node:fs');
const vm = require('node:vm');
const assert = require('node:assert/strict');

const sitemap = fs.readFileSync('sitemap.xml', 'utf8');
const geositemap = fs.readFileSync('geositemap.xml', 'utf8');
const urls = [...sitemap.matchAll(/<loc>(.*?)<\/loc>/g)].map(m => m[1]);
assert(urls.length >= 15, `Expected >= 15 URLs in sitemap.xml, got ${urls.length}`);
assert.equal(geositemap.includes('reserva-derechos-finiquito-puerto-montt'), true, 'geositemap includes reserva-derechos');
assert.equal(geositemap.includes('abogado-choques-jpl-puerto-montt'), true, 'geositemap includes choques-jpl');
assert.equal(geositemap.includes('escritos-y-contratos-gratis-puerto-montt'), true, 'geositemap includes escritos gratis');

const titles = new Set();
for (const url of urls) {
  const route = new URL(url).pathname;
  const file = route === '/' ? 'index.html' : route.slice(1) + '.html';
  assert(fs.existsSync(file), `Missing HTML file for ${url}`);
  const html = fs.readFileSync(file, 'utf8');

  assert.equal((html.match(/<h1\b/g) || []).length, 1, `${file}: exactly one h1 required`);
  assert.equal((html.match(/<main\b/g) || []).length, 1, `${file}: semantic <main> landmark required`);
  assert(html.includes(`rel="canonical" href="${url}"`), `${file}: canonical must match ${url}`);
  assert(html.includes('href="https://aerolex.cl/feed.xml"'), `${file}: RSS feed discovery link required`);
  assert(!html.includes('href="#"'), `${file}: dead href="#" links forbidden`);

  const title = html.match(/<title>(.*?)<\/title>/)[1];
  assert(!titles.has(title), `${file}: duplicate title ${title}`);
  titles.add(title);

  assert(!html.includes('cdn.tailwindcss.com'), `${file}: no runtime CSS compiler`);
  assert(html.includes('href="/assets/public.css"'), `${file}: compiled CSS required`);

  for (const script of html.matchAll(/<script([^>]*)>([\s\S]*?)<\/script>/g)) {
    if (script[1].includes('application/ld+json')) JSON.parse(script[2]);
    else if (!script[1].includes('src=')) new vm.Script(script[2], { filename: file });
  }

  for (const [, href] of html.matchAll(/href="(\/[^"?#]*)(?:[?#][^"]*)?"/g)) {
    const target = href === '/' ? 'index.html' : href.slice(1);
    assert(fs.existsSync(target) || fs.existsSync(target + '.html'), `${file}: broken local link ${href}`);
  }
}

// Validate external deferred home runtime & minified assets + self-hosted fonts + WebP logo + 6 Word templates
assert(fs.existsSync('assets/home-core.js'), 'assets/home-core.js must exist');
new vm.Script(fs.readFileSync('assets/home-core.js', 'utf8'), { filename: 'assets/home-core.js' });
assert(fs.existsSync('assets/home-app.min.js') && fs.statSync('assets/home-app.min.js').size > 20000, 'assets/home-app.min.js must exist');
new vm.Script(fs.readFileSync('assets/home-app.min.js', 'utf8'), { filename: 'assets/home-app.min.js' });
assert(fs.existsSync('assets/aerolex-tracking.js'), 'assets/aerolex-tracking.js must exist');
assert(fs.existsSync('assets/aerolex-tracking.min.js'), 'assets/aerolex-tracking.min.js must exist');
new vm.Script(fs.readFileSync('assets/aerolex-tracking.min.js', 'utf8'), { filename: 'assets/aerolex-tracking.min.js' });
assert(fs.existsSync('assets/logo.webp') && fs.statSync('assets/logo.webp').size < 20000, 'lightweight <=20KB WebP logo required');
assert(fs.existsSync('assets/fonts/inter-latin.woff2') && fs.existsSync('assets/fonts/fa-solid-900.woff2'), 'self-hosted fonts required');
for (const docx of [
  'plantillas/poder-simple-chile-aerolex.docx',
  'plantillas/contrato-arriendo-ley-21461-puerto-montt.docx',
  'plantillas/reserva-derechos-finiquito-afc-ley19728.docx',
  'plantillas/carta-autodespido-despido-indirecto-art171.docx',
  'plantillas/carta-aviso-termino-arriendo-desahucio.docx',
  'plantillas/solicitud-retencion-deuda-alimentos-afp-ley21484.docx'
]) {
  assert(fs.existsSync(docx) && fs.statSync(docx).size > 1000, `Missing docx template ${docx}`);
}

// Validate GEO / AEO / LLMO machine-readable artifacts
const robots = fs.readFileSync('robots.txt', 'utf8');
assert(robots.includes('OAI-SearchBot') && robots.includes('PerplexityBot') && robots.includes('ClaudeBot'), 'robots.txt must permit AI search bots');
assert(robots.includes('sitemap.xml') && robots.includes('geositemap.xml'), 'robots.txt must declare both sitemaps');

const llms = fs.readFileSync('llms.txt', 'utf8');
const llmsFull = fs.readFileSync('llms-full.txt', 'utf8');
assert(llms.includes('llms-full.txt') && llms.includes('abogado-arriendos-puerto-montt'), 'llms.txt incomplete');
assert(llmsFull.includes('Ley 21.643') && llmsFull.includes('Ley 21.461') && llmsFull.length > 3500, 'llms-full.txt dossier incomplete');

const feed = fs.readFileSync('feed.xml', 'utf8');
assert(feed.includes('<rss') && feed.includes('abogado-arriendos-puerto-montt'), 'feed.xml invalid');

const family = fs.readFileSync('abogado-familia-puerto-montt.html', 'utf8');
assert(!family.includes('año siguiente a la sentencia'));
assert(fs.statSync('assets/public.css').size > 10000);

console.log(`SEO/GEO/AEO/CWV checks passed for ${urls.length} public pages + llms-full.txt + feed.xml + assets/home-core.js + compiled CSS (${fs.statSync('assets/public.css').size} bytes).`);
