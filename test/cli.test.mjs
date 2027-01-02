// CLI（list・render・open）のテスト。先に npm run build（pretest で実行）が必要
import assert from 'node:assert/strict';
import { spawn, spawnSync } from 'node:child_process';
import fs from 'node:fs';
import net from 'node:net';
import os from 'node:os';
import path from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';

const bin = fileURLToPath(new URL('../bin/character-maker.mjs', import.meta.url));

const run = (args, cwd) => spawnSync(process.execPath, [bin, ...args], { cwd, encoding: 'utf8' });

function tempDir(t) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'character-maker-'));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  return dir;
}

function writeSpec(dir, spec) {
  const file = path.join(dir, 'spec.json');
  fs.writeFileSync(file, JSON.stringify(spec));
  return file;
}

function pngSize(file) {
  const b = fs.readFileSync(file);
  assert.equal(b.subarray(0, 8).toString('hex'), '89504e470d0a1a0a', 'PNG の署名');
  return { width: b.readUInt32BE(16), height: b.readUInt32BE(20) };
}

const freePort = () =>
  new Promise((resolve) => {
    const server = net.createServer();
    server.listen(0, '127.0.0.1', () => {
      const { port } = server.address();
      server.close(() => resolve(port));
    });
  });

test('list は人物・向き・ポーズなどの一覧を出す', (t) => {
  const r = run(['list'], tempDir(t));
  assert.equal(r.status, 0, r.stderr);
  assert.match(r.stdout, /person: .*adultMan/);
  assert.match(r.stdout, /facing: .*front/);
  assert.match(r.stdout, /pose: .*stand/);
  assert.match(r.stdout, /\[cat\] の recipe/);
});

test('render は指定の高さで PNG を書き、name を省くと既定の名前になる', (t) => {
  const dir = tempDir(t);
  const spec = writeSpec(dir, [
    { name: 'neko', person: 'cat', view: 'face' },
    { person: 'adultMan', item: 'flip', text: 'テスト' },
  ]);
  const out = path.join(dir, 'out');
  const r = run(['render', spec, out, '--height', '256'], dir);
  assert.equal(r.status, 0, r.stderr);
  assert.equal(pngSize(path.join(out, 'neko.png')).height, 256);
  assert.equal(pngSize(path.join(out, 'character-adultMan-front-stand-calm.png')).height, 256);
});

test('知らない値はエラーになり、何も書き出さない', (t) => {
  const dir = tempDir(t);
  const spec = writeSpec(dir, [
    { name: 'ok', person: 'cat' },
    { name: 'bad', person: 'dragon' },
  ]);
  const out = path.join(dir, 'out');
  const r = run(['render', spec, out], dir);
  assert.equal(r.status, 1);
  assert.match(r.stderr, /person の値 "dragon"/);
  assert.ok(!fs.existsSync(out), '出力フォルダを作らない');
});

test('text は item が flip のときだけ使える', (t) => {
  const dir = tempDir(t);
  const spec = writeSpec(dir, { person: 'adultMan', text: 'こんにちは' });
  const r = run(['render', spec, path.join(dir, 'out')], dir);
  assert.equal(r.status, 1);
  assert.match(r.stderr, /text は item が flip のときだけ使えます/);
});

test('name が重複するとエラーになり、何も書き出さない', (t) => {
  const dir = tempDir(t);
  const spec = writeSpec(dir, [
    { name: 'same', person: 'cat' },
    { name: 'same', person: 'rabbit' },
  ]);
  const out = path.join(dir, 'out');
  const r = run(['render', spec, out], dir);
  assert.equal(r.status, 1);
  assert.match(r.stderr, /name same が重複しています/);
  assert.ok(!fs.existsSync(out));
});

test('open は編集画面を配信し、公開フォルダの外は返さない', async (t) => {
  const port = await freePort();
  const child = spawn(process.execPath, [bin, 'open', '--port', String(port)], { stdio: ['ignore', 'pipe', 'pipe'] });
  t.after(() => child.kill());
  await new Promise((resolve, reject) => {
    let err = '';
    child.stdout.on('data', (d) => {
      if (String(d).includes(`http://127.0.0.1:${port}/`)) resolve();
    });
    child.stderr.on('data', (d) => {
      err += d;
    });
    child.on('exit', (code) => reject(new Error(`終了しました: ${code} ${err}`)));
  });
  const index = await fetch(`http://127.0.0.1:${port}/`);
  assert.equal(index.status, 200);
  assert.match(await index.text(), /キャラメーカー/);
  const js = await fetch(`http://127.0.0.1:${port}/main.js`);
  assert.equal(js.status, 200);
  assert.match(js.headers.get('content-type'), /javascript/);
  const outside = await fetch(`http://127.0.0.1:${port}/%2e%2e%2fpackage.json`);
  assert.equal(outside.status, 404);
});
