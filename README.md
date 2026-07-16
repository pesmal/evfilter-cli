# evfilter-cli

Builds `eth_getLogs` filter ranges from an inclusive block window and a topic list. The CLI validates inputs, expands short topic fragments to 32-byte topics, and prints JSON that can be copied into a provider call.

## Quick start

```sh
git clone https://github.com/pesmal/evfilter-cli
cd evfilter-cli
node --experimental-strip-types src/cli.ts 18000000-18001000 --topic 0xdd
```

The package script runs the same entry point:

```sh
npm run evfilter -- 18000000-18001000 --topic 0xdd --address 0x00000000000000000000000000000000000000aa
```

## Options

| Flag | Value | Meaning |
| --- | --- | --- |
| positional | `FROM-TO` or `BLOCK` | Inclusive block window; decimal or `0x` hex |
| `--topic` | `0x...` or `*` | Repeatable topic filter; short hex is right-padded to 32 bytes |
| `--address` | `0x...` | Optional 20-byte log emitter address |
| `--chunk` | integer | Split the window into chunks of at most this many blocks |
| `-h`, `--help` | none | Print usage |

## Sample output

```sh
node --experimental-strip-types src/cli.ts 18000000-18000002 --topic 0xdddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddd
```

```json
{
  "fromBlock": 18000000,
  "toBlock": 18000002,
  "topics": [
    "0xdddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddd"
  ]
}
```

With `--chunk`, the command prints an array of filters instead:

```sh
node --experimental-strip-types src/cli.ts 18000000-18000002 --chunk 2 --topic '*'
```

## Exit codes

| Code | Meaning |
| --- | --- |
| 0 | Filter printed |
| 1 | Invalid block window, topic, address, or chunk size |
| 2 | Missing positional argument or unknown flag |

## Tests

```sh
npm test
```

The tests use `node:test` and cover window parsing, topic padding, wildcard topics, address validation, and chunk boundaries.