import { execFile } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const UUID_BIN = path.join(__dirname, 'uuid.mjs');
const DEMO_CONFIG = path.join(
  __dirname,
  '../../examples/demo-game/ashwake-hollow.config.json',
);

function run(...args) {
  return new Promise((resolve) => {
    execFile('node', [UUID_BIN, ...args], (err, stdout, stderr) => {
      resolve({ code: err?.code ?? 0, stdout, stderr });
    });
  });
}

describe('uuid.mjs', () => {
  it('prints id and @UUID for a known actor', async () => {
    const { code, stdout } = await run(
      '--config',
      DEMO_CONFIG,
      'actors/rook-vantle.json',
      'Rook Vantle',
    );
    const lines = stdout.trim().split('\n');
    assert.equal(code, 0);
    assert.equal(lines[0], '4e3dd5ad90e47600');
    assert.equal(
      lines[1],
      '@UUID[Compendium.ashwake-hollow-oneshot.actors.Actor.4e3dd5ad90e47600]{Rook Vantle}',
    );
  });

  it('derives a display name from the filename when omitted', async () => {
    const { code, stdout } = await run(
      '--config',
      DEMO_CONFIG,
      'actors/rook-vantle.json',
    );
    const lines = stdout.trim().split('\n');
    assert.equal(code, 0);
    assert.match(lines[1], /\{Rook Vantle\}$/);
  });

  it('exits non-zero without --config', async () => {
    const { code, stderr } = await run('actors/rook-vantle.json');
    assert.notEqual(code, 0);
    assert.match(stderr, /--config/);
  });

  it('exits non-zero without a path argument', async () => {
    const { code, stderr } = await run('--config', DEMO_CONFIG);
    assert.notEqual(code, 0);
    assert.match(stderr, /Usage/);
  });

  it('rejects an invalid type prefix', async () => {
    const { code, stderr } = await run(
      '--config',
      DEMO_CONFIG,
      'widgets/foo.json',
    );
    assert.notEqual(code, 0);
    assert.match(stderr, /type/i);
  });

  it('rejects a path that does not end in .json', async () => {
    const { code, stderr } = await run(
      '--config',
      DEMO_CONFIG,
      'actors/rook-vantle.txt',
    );
    assert.notEqual(code, 0);
    assert.match(stderr, /\.json/);
  });
});
