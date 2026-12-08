#!/usr/bin/env node

import * as fs from 'fs/promises';
import makeDebug from 'debug';

const debug = makeDebug('day08');

if (process.argv[2])
{
  day08(process.argv[2])
    .then(console.log);
}

function solve1(data)
{
  debug({ data });

  const [ seed, start, length ] = data;

  debug({ seed, start, length });

  const min = start + length;

  const buffer = new Uint8Array(min + 10);

  for (let i = 0; i < seed.length; i++)
  {
    buffer[i] = seed[i].charCodeAt(0);
  }
  let len = seed.length;

  const decoder = new TextDecoder();

  debug(decoder.decode(buffer));
  for (let cnt = 1; ; cnt++)
  {
    const offset = cnt - 1;

    for (let j = offset + cnt - 1; j >= offset; j--)
    {
      buffer[len++] = buffer[j];
    }
    debug(decoder.decode(buffer));

    if (len >= start + length) { break; }
  }

  return decoder.decode(buffer.slice(start - 1, start + length - 1));
}

function getTotalLength(steps, seed)
{
  const triangle = Math.floor(steps * (steps + 1) / 2);
  return seed.length + triangle;
}

function getStepCount(pos, seed)
{
  const offset = pos - seed.length;
  const root = Math.floor(Math.sqrt(8 * offset));
  return Math.floor((1 + root) / 2);
}

function buildPassword(seed, start, length)
{
  const chars = [];
  for (let i = 0; i < length; i++)
  {
    let cursor = start + i;
    while (cursor > seed.length)
    {
      const step = getStepCount(cursor, seed);
      const totalLen = getTotalLength(step, seed);
      cursor = step + totalLen - cursor;
    }
    if (cursor > 0)
    {
      chars.push(seed[cursor - 1]);
    }
  }
  return chars.join('');
}

function solve2(data)
{
  debug({ data });

  const [ seed, start, length ] = data;

  debug({ seed, start, length });

  return buildPassword(seed, 100000000000000 + start, length);
}

export default async function day08(target)
{
  const start = performance.now();
  debug('starting');

  const buffer = await fs.readFile(target);

  const data = buffer
    .toString()
    .trim()
    .split(/\s*\n\s*/)
    .filter(v => v)
    .map(v => v.replace(/^.*: /, ''))
    .map(v => /^\d+$/.test(v) ? Number(v) : v);

  const part1 = solve1(data);
  const sol1a = 'dceacbed';
  if (target.includes('example') && part1 !== sol1a)
  {
    throw new Error(`Invalid part 1 solution: ${part1}. Expecting; ${sol1a}`);
  }
  const sol1b = 'mdjtkvmdqwdjwvmd';
  if (target === 'data.txt' && part1 !== sol1b)
  {
    throw new Error(`Invalid part 1 solution: ${part1}. Expecting; ${sol1b}`);
  }

  const part2 = solve2(data);
  const sol2a = 'edebcaac';
  if (target.includes('example') && part2 !== sol2a)
  {
    throw new Error(`Invalid part 2 solution: ${part2}. Expecting; ${sol2a}`);
  }
  const sol2b = 'wtkvvwjdqwtkdmvw';
  if (target === 'data.txt' && part2 !== sol2b)
  {
    throw new Error(`Invalid part 2 solution: ${part2}. Expecting; ${sol2b}`);
  }

  return { day: 'day08', part1, part2, duration: performance.now() - start };
}
