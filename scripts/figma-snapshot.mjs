// Приносит данные из Figma в design/figma.json. Код сайта НЕ трогает — только пишет снимок.
//
// Как работает: поднимает приёмник на http://localhost:9232/snapshot и ждёт, пока
// scripts/figma-extract.plugin.js (запущенный внутри Figma через figma-console → figma_execute)
// пришлёт очищенное дерево страницы v2. REST API не используется: на плане Starter у него
// лимит, после нескольких запросов блокировка на ~5 суток.
//
// Формат: без id и координат/размеров; ключи отсортированы, порядок детей сохранён —
// git diff читаемый. Запуск: npm run figma:snapshot (затем выполнить extract в Figma, таймаут 3 мин).
import http from 'node:http';
import { writeFileSync } from 'node:fs';

const PORT = 9232; // в allowedDomains плагина figma-console (9224–9232)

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
  let body = '';
  req.on('data', (c) => (body += c));
  req.on('end', () => {
    writeFileSync('design/figma.json', JSON.stringify(sortKeys(JSON.parse(body)), null, 2) + '\n');
    res.writeHead(200).end('ok');
    console.log('design/figma.json written');
    server.close();
    process.exit(0);
  });
});
server.listen(PORT, 'localhost', () =>
  console.log(`Жду снимок на http://localhost:${PORT}/snapshot — запустите scripts/figma-extract.plugin.js в Figma (таймаут 3 мин)`));
setTimeout(() => { console.error('Таймаут: снимок не пришёл'); process.exit(1); }, 180000);
