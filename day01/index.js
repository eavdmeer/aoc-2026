#!/usr/bin/env node

import * as fs from 'fs/promises';
import makeDebug from 'debug';

const debug = makeDebug('day01');

if (process.argv[2])
{
  day01(process.argv[2])
    .then(console.log);
}

function solve1(data)
{
  debug({ data });
  const m = new Map();
  data
    .map(Number)
    .forEach(v => m.set(v, (m.get(v) ?? 0) + 1));

  return [ ...m.entries() ]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 3)
    .reduce((a, v) => a * v[0], 1);
}

function solve2(data)
{
  debug({ data });

  const m = new Map();
  data
    .map(Number)
    .forEach(v => m.set(v, (m.get(v) ?? 0) + 1));

  return [ ...m.entries() ]
    .sort((a, b) => b[1] - a[1])
    .slice(-3)
    .reduce((a, v) => a * v[0], 1);
}

export default async function day01(target)
{
  const start = performance.now();
  debug('starting');

  const buffer = await fs.readFile(target);

  const data = buffer
    .toString()
    .trim()
    .split(/\s*\n\s*/)
    .filter(v => v);

  const part1 = solve1(data);
  const expect1a = 186276;
  if (target.includes('example') && part1 !== expect1a)
  {
    throw new Error(`Invalid part 1 solution: ${part1}. Expecting; ${expect1a}`);
  }
  const expect1b = 134626765;
  if (target === 'data.txt' && part1 !== expect1b)
  {
    throw new Error(`Invalid part 1 solution: ${part1}. Expecting; ${expect1b}`);
  }

  const part2 = solve2(data);
  const expect2a = 193050;
  if (target.includes('example') && part2 !== expect2a)
  {
    throw new Error(`Invalid part 2 solution: ${part2}. Expecting; ${expect2a}`);
  }
  const expect2b = 220355787;
  if (target === 'data.txt' && part2 !== expect2b)
  {
    throw new Error(`Invalid part 2 solution: ${part2}. Expecting; ${expect2b}`);
  }

  return { day: 'day01', part1, part2, duration: performance.now() - start };
}
