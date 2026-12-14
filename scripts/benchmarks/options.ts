import { parseArgs } from 'node:util';

export const matrix = [1, 5, 10, 25, 50, 100, 200];

export type Options = {
  scenario: string;
  concurrency: number[];
  duration: number;
  warmup: number;
  repetitions: number;
  seed: number;
  poolSize: number;
  output?: string;
  historySnapshot?: string;
  smoke: boolean;
  history: number;
  historyLayout: 'spread' | 'deep';
  grantHistory: 'none' | 'baseline' | 'deep' | 'wide';
};

const integer = (name: string, value: string, min: number, max: number): number => {
  const number = Number(value);
  if (!/^\d+$/.test(value) || !Number.isSafeInteger(number) || number < min || number > max) {
    throw new Error(`--${name} must be an integer from ${min} to ${max}`);
  }
  return number;
};

export function parseOptions(args: string[]) {
  const { values } = parseArgs({
    args,
    options: {
      scenario: { type: 'string' },
      concurrency: { type: 'string' },
      duration: { type: 'string' },
      warmup: { type: 'string' },
      repetitions: { type: 'string' },
      seed: { type: 'string' },
      'pool-size': { type: 'string' },
      output: { type: 'string' },
      'history-snapshot': { type: 'string' },
      smoke: { type: 'boolean' },
      history: { type: 'string' },
      'history-layout': { type: 'string' },
      'grant-history': { type: 'string' },
      cleanup: { type: 'string' },
      help: { type: 'boolean', short: 'h' },
    },
  });
  if (values.cleanup && Object.keys(values).length !== 1) {
    throw new Error('--cleanup must be used by itself');
  }
  const smoke = values.smoke ?? false;
  const concurrency = (values.concurrency ?? (smoke ? '1' : matrix.join(',')))
    .split(',')
    .map((value) => integer('concurrency', value, 1, 200));
  if (new Set(concurrency).size !== concurrency.length) {
    throw new Error('--concurrency values must be unique');
  }
  if (values.output === '') throw new Error('--output requires a file path');
  const history = integer('history', values.history ?? '0', 0, 1000000);
  const historyLayout = values['history-layout'] ?? 'spread';
  const grantHistory = values['grant-history'] ?? 'none';
  if (historyLayout !== 'spread' && historyLayout !== 'deep')
    throw new Error('Unsupported history layout');
  if (
    grantHistory !== 'none' &&
    grantHistory !== 'baseline' &&
    grantHistory !== 'deep' &&
    grantHistory !== 'wide'
  ) {
    throw new Error('Unsupported grant history');
  }
  const options: Options = {
    history,
    historyLayout,
    grantHistory,
    scenario: values.scenario ?? 'smoke-posting',
    concurrency,
    duration: integer('duration', values.duration ?? (smoke ? '1' : '60'), 1, 3600),
    warmup: integer('warmup', values.warmup ?? (smoke ? '0' : '15'), 0, 3600),
    repetitions: integer('repetitions', values.repetitions ?? (smoke ? '1' : '3'), 1, 100),
    seed: integer('seed', values.seed ?? '1', 0, 4294967295),
    poolSize: integer('pool-size', values['pool-size'] ?? '20', 1, 200),
    output: values.output,
    historySnapshot: values['history-snapshot'],
    smoke,
  };
  if (
    options.historySnapshot !== undefined &&
    (!options.historySnapshot || (!options.history && options.grantHistory === 'none'))
  ) {
    throw new Error('--history-snapshot requires a path and a history fixture');
  }
  return { options, cleanup: values.cleanup, help: values.help };
}
