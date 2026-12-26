import assert from 'node:assert/strict';
import {mkdir, mkdtemp, readdir, readFile, rm, writeFile} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import path from 'node:path';
import {test, type TestContext} from 'node:test';

import type {ExtensionAPI} from '@earendil-works/pi-coding-agent';

import fast from '../app/index.ts';

type Handler = (arg: unknown, ctx: unknown) => unknown;

const setup = async (
  t: TestContext,
): Promise<{
  dir: string;
  file: string;
  emit: (key: string, event?: unknown) => unknown;
  ctx: {
    model: {provider: string} | undefined;
    hasUI: boolean;
    modelRegistry: {isUsingOAuth: () => boolean};
  };
  notices: string[];
  status: (string | undefined)[];
}> => {
  const dir = await mkdtemp(path.join(tmpdir(), 'fast-'));
  t.after(() => rm(dir, {recursive: true, force: true}));
  t.mock.property(process, 'env', {...process.env, PI_CODING_AGENT_DIR: dir});
  const handlers = new Map<string, Handler>();
  const status: (string | undefined)[] = [];
  const notices: string[] = [];

  const ctx = {
    model: {provider: 'openai'} as {provider: string} | undefined,
    hasUI: true,
    modelRegistry: {isUsingOAuth: (): boolean => true},
    ui: {
      notify: (text: string): number => notices.push(text),
      setStatus: (_id: string, value?: string): number => status.push(value),
    },
  };

  fast({
    on: (key: string, fn: Handler) => handlers.set(key, fn),
    registerCommand: (key: string, {handler}: {handler: Handler}) => handlers.set(key, handler),
  } as unknown as ExtensionAPI);

  return {
    dir,
    file: path.join(dir, 'ext-config.json'),
    ctx,
    status,
    notices,
    emit(key, event = ''): unknown {
      const fn = handlers.get(key);
      assert.ok(fn);
      return fn(event, ctx);
    },
  };
};

test('defaults to off and persists toggles without overwriting concurrent changes', async t => {
  const {emit, file, status, notices} = await setup(t);
  await emit('session_start');
  assert.equal(emit('before_provider_request', {payload: {}}), undefined);
  await emit('openai-fast', 'bad');
  assert.match(notices.join(''), /Usage/u);
  await emit('openai-fast');
  assert.deepEqual(JSON.parse(await readFile(file, 'utf8')), {'openai-fast': {enabled: true}});
  await writeFile(file, JSON.stringify({'other': 1, 'openai-fast': {custom: true}}));
  await emit('openai-fast');

  assert.deepEqual(JSON.parse(await readFile(file, 'utf8')), {
    'other': 1,
    'openai-fast': {custom: true, enabled: false},
  });

  assert.deepEqual(status, [undefined, 'fast', undefined]);
});

test('only prioritizes subscription requests and updates status when switching models', async t => {
  const {emit, ctx, file, status, notices} = await setup(t);
  await writeFile(file, JSON.stringify({'openai-fast': {enabled: true}}));
  await emit('session_start');
  assert.deepEqual(status, ['fast']);
  const payload = {input: 'hello'};

  for (const provider of ['openai', 'openai-codex', 'other']) {
    ctx.model = {provider};
    ctx.modelRegistry.isUsingOAuth = (): boolean => false;
    emit('model_select');
    assert.equal(status.at(-1), undefined);
    assert.equal(emit('before_provider_request', {payload}), undefined);
    assert.deepEqual(payload, {input: 'hello'});
    ctx.modelRegistry.isUsingOAuth = (): boolean => true;
    emit('model_select');
    assert.equal(status.at(-1), provider === 'other' ? undefined : 'fast');

    assert.deepEqual(
      emit('before_provider_request', {payload}),
      provider === 'other' ? undefined : {...payload, service_tier: 'priority'},
    );

    assert.equal(emit('before_provider_request', {payload: []}), undefined);
  }

  assert.deepEqual(payload, {input: 'hello'});
  ctx.model = undefined;
  ctx.hasUI = false;
  await emit('openai-fast');
  assert.match(notices.join(''), /applies only/u);
  assert.deepEqual(status, ['fast', undefined, 'fast', undefined, 'fast', undefined, undefined]);
});

test('reports invalid settings, preserves their contents and releases the lock on failed saves', async t => {
  const {emit, dir, file, notices} = await setup(t);

  for (const raw of ['{', 'null', '[]', '{"openai-fast":false}', '{"openai-fast":{"enabled":1}}']) {
    await writeFile(file, raw);
    await emit('session_start');
    await emit('openai-fast');
    assert.equal(await readFile(file, 'utf8'), raw);
    assert.deepEqual(await readdir(dir), ['ext-config.json']);
    assert.match(notices.pop() ?? '', /Cannot save/u);
    assert.match(notices.pop() ?? '', /Cannot read/u);
  }

  await rm(file);
  await mkdir(file);
  await emit('session_start');
  assert.match(notices.join(''), /Cannot read/u);
});
