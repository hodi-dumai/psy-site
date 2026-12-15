// Brings data from Figma into design/figma.json. Never touches site code — it only writes the snapshot.
//
// How it works: starts a receiver on http://localhost:9232/snapshot and waits until
// scripts/figma-extract.plugin.js (run inside Figma through figma-console -> figma_execute)
// posts the cleaned tree of page v2. The Figma REST API is not used: on the Starter plan its rate
// limit blocks the token for ~5 days after a few requests.
//
// Format: no ids, no coordinates/sizes; keys sorted, children order kept — so `git diff` is readable.
// Run: npm run figma:snapshot (then run the extract script in Figma; 3 minute timeout).
import http from 'node:http';
import { writeFileSync } from 'node:fs';

const PORT = 9232; // listed in the figma-console plugin allowedDomains (9224–9232)

const sortKeys = (v) =>
  Array.isArray(v) ? v.map(sortKeys)
  : v && typeof v === 'object' ? Object.fromEntries(Object.keys(v).sort().map((k) => [k, sortKeys(v[k])]))
  : v;

const server = http.createServer((req, res) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  res.setHeader('Access-Control-Allow-Private-Network', 'true');
  if (req.method === 'OPTIONS') return void res.writeHead(204).end();
  if (req.method !== 'POST' || req.url !== '/snapshot') return void res.writeHead(404).end();
  const chunks = [];
  req.on('data', (c) => chunks.push(c));
  req.on('end', () => {
    const body = Buffer.concat(chunks).toString('utf8'); // decode once: chunks may split multi-byte characters
    writeFileSync('design/figma.json', JSON.stringify(sortKeys(JSON.parse(body)), null, 2) + '\n');
    res.writeHead(200).end('ok');
    console.log('design/figma.json written');
    server.close();
    process.exit(0);
  });
});
server.listen(PORT, 'localhost', () =>
  console.log(`Waiting for a snapshot on http://localhost:${PORT}/snapshot — run scripts/figma-extract.plugin.js in Figma (3 min timeout)`));
setTimeout(() => { console.error('Timeout: no snapshot received'); process.exit(1); }, 180000);
