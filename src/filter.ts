export interface BlockWindow {
  fromBlock: number;
  toBlock: number;
}

export interface LogFilter {
  fromBlock: number;
  toBlock: number;
  address?: string;
  topics: Array<string | null>;
}

const TOPIC_PATTERN = /^0x[0-9a-fA-F]{1,64}$/;
const ADDRESS_PATTERN = /^0x[0-9a-fA-F]{40}$/;

export function parseBlockNumber(raw: string): number {
  const value = raw.trim();
  if (value.length === 0) {
    throw new Error('block number is empty');
  }
  const parsed = value.startsWith('0x') || value.startsWith('0X')
    ? Number.parseInt(value.slice(2), 16)
    : Number.parseInt(value, 10);
  if (!Number.isSafeInteger(parsed) || parsed < 0) {
    throw new Error(`invalid block number: ${raw}`);
  }
  return parsed;
}

export function parseBlockWindow(spec: string): BlockWindow {
  const text = spec.trim();
  if (text.length === 0) {
    throw new Error('block window is empty');
  }
  const parts = text.split('-');
  if (parts.length > 2 || parts.some((part) => part.length === 0)) {
    throw new Error(`invalid block window: ${spec}`);
  }
  const fromBlock = parseBlockNumber(parts[0]);
  const toBlock = parts.length === 2 ? parseBlockNumber(parts[1]) : fromBlock;
  if (toBlock < fromBlock) {
    throw new Error('block window ends before it starts');
  }
  return { fromBlock, toBlock };
}

export function normalizeTopic(raw: string): string | null {
  const text = raw.trim();
  if (text === '*' || text.toLowerCase() === 'any') {
    return null;
  }
  if (!TOPIC_PATTERN.test(text)) {
    throw new Error(`invalid topic: ${raw}`);
  }
  const body = text.slice(2).toLowerCase();
  return `0x${body.padEnd(64, '0')}`;
}

export function normalizeAddress(raw: string): string {
  const text = raw.trim();
  if (!ADDRESS_PATTERN.test(text)) {
    throw new Error(`invalid address: ${raw}`);
  }
  return text.toLowerCase();
}

export function buildFilter(window: BlockWindow, topics: string[], address?: string): LogFilter {
  const filter: LogFilter = {
    fromBlock: window.fromBlock,
    toBlock: window.toBlock,
    topics: topics.map(normalizeTopic),
  };
  if (address !== undefined && address.trim().length > 0) {
    filter.address = normalizeAddress(address);
  }
  return filter;
}

export function splitWindow(window: BlockWindow, maxSpan: number): BlockWindow[] {
  if (!Number.isSafeInteger(maxSpan) || maxSpan <= 0) {
    throw new Error('chunk size must be a positive integer');
  }
  const chunks: BlockWindow[] = [];
  let cursor = window.fromBlock;
  while (cursor <= window.toBlock) {
    const end = Math.min(cursor + maxSpan - 1, window.toBlock);
    chunks.push({ fromBlock: cursor, toBlock: end });
    cursor = end + 1;
  }
  return chunks;
}

export function formatFilter(filter: LogFilter): string {
  return JSON.stringify(filter, null, 2);
}
