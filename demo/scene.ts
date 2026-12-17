import {writeFile} from 'node:fs/promises';
import path from 'node:path';

const setup = async ({agent}: {agent: string}): Promise<void> => {
  const auth = {
    'openai-codex': {type: 'oauth', access: 'demo', refresh: 'demo', expires: 4_102_444_800_000},
  };

  await writeFile(path.join(agent, 'auth.json'), JSON.stringify(auth));
};

export default [
  {
    cols: 67,
    rows: 10,
    marker: 'Fast mode on',
    model: 'openai-codex/gpt-6.3-astra',
    status: ['gpt-6.3-astra', 'medium', 'fast'],
    steps: [['/openai-fast', '\r']],
    setup,
  },
];
