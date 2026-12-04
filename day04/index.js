#!/usr/bin/env node

import assert from 'node:assert/strict';
import * as fs from 'fs/promises';
import makeDebug from 'debug';

const debug = makeDebug('day04');

if (process.argv[2])
{
  day04(process.argv[2])
    .then(console.log);
}

function shortest(bc)
{
  for (let len = 1; len <= bc.length; len++)
  {
    const seg = bc.substr(0, len).split('');

    let hit = true;

    for (let i = 0; i < bc.length; i++)
    {
      if (bc[i] === '?') { continue; }

      if (seg[i % len] === '?')
      {
        seg[i % len] = bc[i];
      }
      else if (bc[i] !== seg[i % len])
      {
        hit = false;
        break;
      }
    }

    if (hit) { return len; }
  }
  return -1;
}

function solve1(data)
{
  debug({ data });

  return data.map(shortest).reduce((a, b) => a + b, 0);
}

function solve2(data)
{
  debug({ data });
  return shortest(data.join(''));
}

export default async function day04(target)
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
  const sol1a = 31;
  if (target.includes('example') && part1 !== sol1a)
  {
    throw new Error(`Invalid part 1 solution: ${part1}. Expecting; ${sol1a}`);
  }
  const sol1b = 7947;
  if (target === 'data.txt' && part1 !== sol1b)
  {
    throw new Error(`Invalid part 1 solution: ${part1}. Expecting; ${sol1b}`);
  }

  const part2 = solve2(data);
  const sol2a = 16;
  if (target.includes('example') && part2 !== sol2a)
  {
    throw new Error(`Invalid part 2 solution: ${part2}. Expecting; ${sol2a}`);
  }
  const sol2b = 1759;
  if (target === 'data.txt' && part2 !== sol2b)
  {
    throw new Error(`Invalid part 2 solution: ${part2}. Expecting; ${sol2b}`);
  }

  return { day: 'day04', part1, part2, duration: performance.now() - start };
}
