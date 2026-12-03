import fs from 'node:fs';

const KEY = 'e68f3a9b1c744f2d890b2e345a1c9d8e';
const HOST = 'aerolex.cl';
const KEY_LOCATION = `https://${HOST}/${KEY}.txt`;

const sitemap = fs.readFileSync('sitemap.xml', 'utf8');
const urlList = [...sitemap.matchAll(/<loc>(.*?)<\/loc>/g)].map(m => m[1]);

if (!urlList.length) {
  console.error('No URLs found in sitemap.xml');
  process.exit(1);
}

const payload = JSON.stringify({
  host: HOST,
  key: KEY,
  keyLocation: KEY_LOCATION,
  urlList
});

const endpoints = [
  'https://api.indexnow.org/indexnow',
  'https://www.bing.com/indexnow'
];

const keyCheck = await fetch(KEY_LOCATION);
if (!keyCheck.ok) {
  console.error(`IndexNow key check failed at ${KEY_LOCATION}: HTTP ${keyCheck.status}`);
  process.exit(1);
}

console.log(`Submitting ${urlList.length} canonical URLs from sitemap.xml to IndexNow...`);
for (const endpoint of endpoints) {
  const res = await fetch(endpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
    body: payload
  });
  console.log(`${endpoint} -> HTTP ${res.status} ${res.statusText}`);
  if (!res.ok) process.exitCode = 1;
}
