import assert from 'node:assert/strict';
import {mkdtemp, readFile, readdir, rm, writeFile} from 'node:fs/promises';
import {registerHooks} from 'node:module';
import {tmpdir} from 'node:os';
import path from 'node:path';
import {test} from 'node:test';

import type {ExtensionAPI} from '@earendil-works/pi-coding-agent';

// signal loss of ownership without waiting for the filesystem heartbeat
export const lock = (
  _file: string,
  options: {onCompromised: (error: Error) => void},
): Promise<() => boolean> => {
  options.onCompromised(new Error('lock lost'));
  return Promise.resolve(() => true);
};

test('does not replace settings or toggle the status after losing the shared lock', async t => {
  const dir = await mkdtemp(path.join(tmpdir(), 'fast-lock-'));
  t.after(() => rm(dir, {recursive: true, force: true}));
  t.mock.property(process, 'env', {...process.env, PI_CODING_AGENT_DIR: dir});
  const file = path.join(dir, 'ext-config.json');
  await writeFile(file, '{}');

  const hooks = registerHooks({
    resolve(name, context, next) {
      return name === 'proper-lockfile' &&
        context.parentURL === new URL('../app/index.ts', import.meta.url).href
        ? {url: import.meta.url, shortCircuit: true}
        : next(name, context);
    },
  });

  t.after(() => hooks.deregister());
  const {default: fast} = await import('../app/index.ts');
  const registerCommand = t.mock.fn();
  const notify = t.mock.fn();
  fast({on: t.mock.fn(), registerCommand} as unknown as ExtensionAPI);
  await registerCommand.mock.calls[0]?.arguments[1].handler('', {ui: {notify}});
  assert.match(notify.mock.calls[0]?.arguments[0], /Cannot save/u);
  assert.equal(await readFile(file, 'utf8'), '{}');
  assert.deepEqual(await readdir(dir), ['ext-config.json']);
});
