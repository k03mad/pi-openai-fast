import assert from 'node:assert/strict';
import {mkdtemp, readFile, readdir, rm, writeFile} from 'node:fs/promises';
import {registerHooks} from 'node:module';
import {tmpdir} from 'node:os';
import path from 'node:path';
import {test} from 'node:test';

import type {ExtensionAPI} from '@earendil-works/pi-coding-agent';

let concurrentWrite: ((file: string) => Promise<void>) | undefined;

export const lock = async (
  file: string,
  options: {onCompromised: (error: Error) => void},
): Promise<() => boolean> => {
  if (concurrentWrite) {
    await concurrentWrite(file);
  } else {
    options.onCompromised(new Error('lock lost'));
  }

  return () => true;
};

test('preserves runtime state on lock loss and reads concurrent edits only after acquiring the lock', async t => {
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
  const on = t.mock.fn();
  const setStatus = t.mock.fn();

  const ctx = {
    hasUI: true,
    model: {provider: 'openai'},
    modelRegistry: {isUsingOAuth: (): boolean => true},
    ui: {notify, setStatus},
  };

  fast({on, registerCommand} as unknown as ExtensionAPI);

  const emit = (key: string, event = {}): unknown =>
    on.mock.calls.find(call => call.arguments[0] === key)?.arguments[1](event, ctx);

  const toggle = registerCommand.mock.calls[0]?.arguments[1].handler;
  await emit('session_start');
  await toggle('', ctx);
  assert.deepEqual(setStatus.mock.calls.at(-1)?.arguments, ['openai-fast', undefined]);
  assert.equal(emit('before_provider_request', {payload: {}}), undefined);
  assert.match(notify.mock.calls[0]?.arguments[0], /Cannot save/u);
  assert.equal(await readFile(file, 'utf8'), '{}');
  assert.deepEqual(await readdir(dir), ['ext-config.json']);

  concurrentWrite = async (locked): Promise<void> => {
    assert.equal(locked, file);
    await writeFile(file, JSON.stringify({other: 'new'}));
  };

  t.after(() => {
    concurrentWrite = undefined;
  });

  await toggle('', ctx);

  assert.deepEqual(JSON.parse(await readFile(file, 'utf8')), {
    'other': 'new',
    'openai-fast': {enabled: true},
  });
});
