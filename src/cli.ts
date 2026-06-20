#!/usr/bin/env node
import { parseArgs } from 'node:util';
import { pathToFileURL } from 'node:url';
import { buildFilter, formatFilter, parseBlockWindow, splitWindow } from './filter.ts';

const HELP = `Usage: evfilter <from-to|block> [options]

Options:
  --topic <value>     Topic filter, repeatable; use * for a wildcard
  --address <value>   20-byte log emitter address
  --chunk <n>         Split the window into chunks of at most n blocks
  -h, --help          Show this help
`;

function usageError(message: string): number {
  process.stderr.write(`${message}\n\n${HELP}`);
  return 2;
}

export function main(argv: string[]): number {
  let parsed;
  try {
    parsed = parseArgs({
      args: argv,
      allowPositionals: true,
      options: {
        topic: { type: 'string', multiple: true },
        address: { type: 'string' },
        chunk: { type: 'string' },
        help: { type: 'boolean', short: 'h' },
      },
    });
  } catch (error) {
    return usageError((error as Error).message);
  }

  if (parsed.values.help) {
    process.stdout.write(HELP);
    return 0;
  }

  const [windowSpec] = parsed.positionals;
  if (windowSpec === undefined) {
    return usageError('missing block window');
  }

  try {
    const window = parseBlockWindow(windowSpec);
    const topicArgs = parsed.values.topic ?? [];
    const filter = buildFilter(window, topicArgs, parsed.values.address);
    const chunkText = parsed.values.chunk;
    if (chunkText !== undefined) {
      const chunkSize = Number.parseInt(chunkText, 10);
      const chunks = splitWindow(window, chunkSize);
      const filters = chunks.map((chunk) => buildFilter(chunk, topicArgs, parsed.values.address));
      process.stdout.write(`${JSON.stringify(filters, null, 2)}\n`);
    } else {
      process.stdout.write(`${formatFilter(filter)}\n`);
    }
    return 0;
  } catch (error) {
    process.stderr.write(`${(error as Error).message}\n`);
    return 1;
  }
}

const invokedPath = process.argv[1];
if (invokedPath !== undefined && import.meta.url === pathToFileURL(invokedPath).href) {
  process.exitCode = main(process.argv.slice(2));
}
