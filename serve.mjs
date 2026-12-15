import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';

const fileTypes = { html: 'text/html', mjs: 'text/javascript', css: 'text/css' };
const port = Number(process.env.PORT ?? 4173);

createServer(async (request, response) => {
  const pathname = new URL(request.url, 'http://localhost').pathname;
  const file = pathname === '/' ? 'index.html' : pathname.slice(1);
  if (!/^[a-z-]+\.(?:html|mjs|css)$/.test(file)) {
    response.writeHead(404).end();
    return;
  }
  let body;
  try {
    body = await readFile(new URL(`./app/${file}`, import.meta.url));
  } catch (error) {
    response.writeHead(error.code === 'ENOENT' ? 404 : 500).end();
    return;
  }
  response.writeHead(200, {
    'Content-Type': `${fileTypes[file.split('.').at(-1)]}; charset=utf-8`,
    'Cache-Control': 'no-store',
  }).end(body);
}).listen(port, '127.0.0.1', () => console.log(`Учебный ритм · http://127.0.0.1:${port}`));
