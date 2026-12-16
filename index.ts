import {randomUUID} from 'node:crypto';
import {readFile, rename, rm, writeFile} from 'node:fs/promises';
import path from 'node:path';

import {
  type ExtensionAPI,
  type ExtensionContext,
  getAgentDir,
} from '@earendil-works/pi-coding-agent';
import {lock} from 'proper-lockfile';

const KEY = 'openai-fast';

const isObject = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

interface Config {
  'openai-fast'?: {enabled?: boolean};
}

const readConfig = async (file: string): Promise<Config> => {
  let raw: string;

  try {
    raw = await readFile(file, 'utf8');
  } catch (err) {
    if (err instanceof Error && 'code' in err && err.code === 'ENOENT') {
      return {};
    }

    throw err;
  }

  const config: unknown = JSON.parse(raw);

  if (!isObject(config)) {
    throw new TypeError('Expected a JSON object');
  }

  const settings = config[KEY];

  if (
    settings !== undefined &&
    (!isObject(settings) ||
      (settings['enabled'] !== undefined && typeof settings['enabled'] !== 'boolean'))
  ) {
    throw new TypeError('Expected openai-fast.enabled to be a boolean');
  }

  return config;
};

const toggleFast = async (file: string): Promise<boolean> => {
  let lockError: Error | undefined;

  const release = await lock(file, {
    realpath: false,
    retries: {retries: 5, minTimeout: 100, maxTimeout: 1000},
    onCompromised: error => {
      lockError = error;
    },
  });

  const temp = `${file}.${randomUUID()}.tmp`;

  try {
    // Another Pi session may have changed the shared file since startup.
    const config = await readConfig(file);
    const enabled = !config[KEY]?.enabled;
    config[KEY] = {...config[KEY], enabled};
    await writeFile(temp, `${JSON.stringify(config, null, 2)}\n`, {flag: 'wx', mode: 0o600});

    if (lockError) {
      throw lockError;
    }

    await rename(temp, file);
    return enabled;
  } finally {
    try {
      await rm(temp, {force: true});
    } finally {
      await release();
    }
  }
};

const isSubscription = ({model, modelRegistry}: ExtensionContext): boolean =>
  model !== undefined &&
  (model.provider === 'openai' || model.provider === 'openai-codex') &&
  modelRegistry.isUsingOAuth(model);

export default function openaiFast(pi: ExtensionAPI): void {
  const file = path.join(getAgentDir(), 'ext-config.json');
  let enabled = false;

  const updateStatus = (ctx: ExtensionContext): void => {
    if (ctx.hasUI) {
      ctx.ui.setStatus(KEY, enabled && isSubscription(ctx) ? 'fast' : undefined);
    }
  };

  pi.on('session_start', async (_event, ctx) => {
    try {
      const config = await readConfig(file);
      enabled = config[KEY]?.enabled ?? false;
    } catch {
      enabled = false;

      ctx.ui.notify(
        'Cannot read openai-fast.enabled from ext-config.json. Fast mode is off.',
        'error',
      );
    }

    updateStatus(ctx);
  });

  pi.registerCommand(KEY, {
    description: 'Toggle fast mode for OpenAI subscriptions (saved across sessions)',
    handler: async (args, ctx) => {
      if (args.trim()) {
        ctx.ui.notify('Usage: /openai-fast (toggles fast mode)', 'warning');
        return;
      }

      try {
        enabled = await toggleFast(file);
      } catch {
        ctx.ui.notify('Cannot save fast mode. Check ext-config.json and its permissions.', 'error');
        return;
      }

      updateStatus(ctx);
      const note = isSubscription(ctx) ? '' : ' (applies only to OpenAI subscriptions)';
      ctx.ui.notify(`Fast mode ${enabled ? 'on' : 'off'}${note}`, 'info');
    },
  });

  pi.on('model_select', (_event, ctx) => updateStatus(ctx));

  pi.on('before_provider_request', (event, ctx) => {
    if (!enabled || !isSubscription(ctx) || !isObject(event.payload)) {
      return;
    }

    return {...event.payload, service_tier: 'priority'};
  });
}
