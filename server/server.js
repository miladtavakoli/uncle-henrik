/* Stores saved games as files. No accounts and no dependencies: whoever knows the random code of a save can read and replace it.
 * GET /saves/<code> -> { rev, save }     PUT /saves/<code> { rev, save } -> { rev }, or 409 with the stored version when rev is old. */
import { createHash, randomUUID } from 'node:crypto';
import { mkdir, readFile, readdir, rename, writeFile } from 'node:fs/promises';
import { createServer } from 'node:http';
import { join } from 'node:path';

const DIR = process.env.DATA || '/data';
const PORT = process.env.PORT || 3000;
const MAX_BODY = 32 * 1024;
const MAX_SAVES = 100000;
const NEW_PER_HOUR = 1000;

await mkdir(DIR, { recursive: true });
let count = (await readdir(DIR)).filter((f) => f.endsWith('.json')).length;
let fresh = 0;
setInterval(() => (fresh = 0), 3600e3).unref();

/** The code itself is never written to disk. */
const fileOf = (code) => join(DIR, createHash('sha256').update(code).digest('hex') + '.json');
async function read(file) {
  try {
    return JSON.parse(await readFile(file, 'utf8'));
  } catch (e) {
    if (e.code === 'ENOENT') return null;
    throw e;
  }
}
async function body(req) {
  let size = 0;
  const parts = [];
  for await (const part of req) {
    if ((size += part.length) > MAX_BODY) return null;
    parts.push(part);
  }
  try {
    return JSON.parse(Buffer.concat(parts).toString('utf8'));
  } catch {
    return null;
  }
}
const isSave = (s) => s && typeof s === 'object' && !Array.isArray(s) && Number.isFinite(s.day) && Number.isFinite(s.money) && Number.isFinite(s.v);

/** One write at a time per save, so the version check and the write belong together. */
const queues = new Map();
function inTurn(key, job) {
  const run = (queues.get(key) || Promise.resolve()).then(job, job);
  queues.set(key, run);
  const done = () => queues.get(key) === run && queues.delete(key);
  run.then(done, done);
  return run;
}
async function store(file, { rev, save }) {
  const old = await read(file);
  if (old && old.rev !== rev) return [409, old];
  if (!old) {
    if (count >= MAX_SAVES || fresh >= NEW_PER_HOUR) return [503, { error: 'full' }];
    count++;
    fresh++;
  }
  const next = { rev: (old?.rev || 0) + 1, at: new Date().toISOString(), save };
  const temporary = `${file}.${randomUUID()}.tmp`;
  await writeFile(temporary, JSON.stringify(next));
  await rename(temporary, file);
  return [200, { rev: next.rev }];
}
async function answer(req) {
  if (req.url === '/health') return [200, { ok: true }];
  const code = /^\/saves\/([A-Z0-9]{12})$/.exec(req.url)?.[1];
  if (!code) return [404, { error: 'not found' }];
  const file = fileOf(code);
  if (req.method === 'GET') {
    const found = await read(file);
    return found ? [200, { rev: found.rev, save: found.save }] : [404, { error: 'not found' }];
  }
  if (req.method !== 'PUT') return [405, { error: 'method' }];
  const data = await body(req);
  if (!data || !Number.isInteger(data.rev) || !isSave(data.save)) return [400, { error: 'bad save' }];
  return inTurn(file, () => store(file, data));
}

createServer(async (req, res) => {
  // The Android app asks from another origin. There are no cookies to protect: the code is the key.
  res.setHeader('access-control-allow-origin', '*');
  if (req.method === 'OPTIONS') {
    res.writeHead(204, { 'access-control-allow-methods': 'GET, PUT', 'access-control-allow-headers': 'content-type', 'access-control-max-age': '86400' });
    return res.end();
  }
  let status = 500;
  let data = { error: 'server' };
  try {
    [status, data] = await answer(req);
  } catch (e) {
    console.error(e.message);
  }
  res.writeHead(status, { 'content-type': 'application/json', 'cache-control': 'no-store', connection: status === 400 ? 'close' : 'keep-alive' });
  res.end(JSON.stringify(data));
}).listen(PORT, () => console.log(`saves on ${PORT}`));
for (const signal of ['SIGTERM', 'SIGINT']) process.on(signal, () => process.exit(0));
