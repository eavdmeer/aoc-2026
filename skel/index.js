#!/usr/bin/env node

import * as fs from 'fs/promises';
import makeDebug from 'debug';

const debug = makeDebug('dayxx');

if (process.argv[2])
{
  dayxx(process.argv[2])
    .then(console.log);
}

function solve1(data)
{
  debug({ data });
  return 0;
}

function solve2(data)
{
  debug({ data });
  return 0;
}

export default async function dayxx(target)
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
  const sol1a = 0;
  if (target.includes('example') && part1 !== sol1a)
  {
    throw new Error(`Invalid part 1 solution: ${part1}. Expecting; ${sol1a}`);
  }
  const sol1b = 0;
  if (target === 'data.txt' && part1 !== sol1b)
  {
    throw new Error(`Invalid part 1 solution: ${part1}. Expecting; ${sol1b}`);
  }

  const part2 = solve2(data);
  const sol2a = 0;
  if (target.includes('example') && part2 !== sol2a)
  {
    throw new Error(`Invalid part 2 solution: ${part2}. Expecting; ${sol2a}`);
  }
  const sol2b = 0;
  if (target === 'data.txt' && part2 !== sol2b)
  {
    throw new Error(`Invalid part 2 solution: ${part2}. Expecting; ${sol2b}`);
  }

  return { day: 'dayxx', part1, part2, duration: performance.now() - start };
}
