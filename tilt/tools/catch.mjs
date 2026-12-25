// Takes the pictures the page sends while recording: node tilt/tools/catch.mjs <folder>
// then, on /tilt/ in the browser's console: (await import('/tilt/js/record.js')).all()
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path';
const dir = path.resolve(process.argv[2]); fs.mkdirSync(dir, { recursive: true });
http.createServer((q, s) => {
  const name = path.basename(q.url); if (q.method !== 'POST' || !/^[\w-]+\.png$/.test(name)) return s.writeHead(204).end();
  const b = []; q.on('data', (d) => b.push(d)).on('end', () => { fs.writeFileSync(path.join(dir, name), Buffer.concat(b)); s.writeHead(204).end(); });
}).listen(8882, '127.0.0.1');
