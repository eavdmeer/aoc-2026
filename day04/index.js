#!/usr/bin/env node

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
  let seg;
  for (let i = 1; i <= bc.length; i++)
  {
    let varCode = 1 + 'z'.charCodeAt(0);

    seg = bc
      .substr(0, i)
      .replace(/\?/g, () => String.fromCharCode(varCode++));

    if (varCode >= 0xffff)
    {
      console.log('ASSERT! Out of vars!');
      return -1;
    }

    /*
    const vars = [ 'A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I', 'J', 'K',
      'L', 'M', 'N', 'O', 'P', 'Q', 'R', 'S', 'T', 'U', 'V', 'W', 'X',
      'Y', 'Z' ];
    seg = bc.substr(0, i).replace(/\?/g, () => vars.shift());

    if (vars.length === 0)
    {
      console.log('ASSERT! Out of vars!', seg);
      return -1;
    }
    */

    debug({ seg });

    const m = new Map();

    let hit = true;

    for (let i = 0; i < bc.length; i++)
    {
      const bcChar = bc.charAt(i);
      const aChar = seg.charAt(i % seg.length);

      if (bcChar === aChar || bcChar === '?') { continue; }

      if (aChar > 'z')
      {
        if (! m.has(aChar))
        {
          m.set(aChar, bcChar);
          continue;
        }
        if (m.get(aChar) !== bcChar)
        {
          hit = false;
          break;
        }
      }
      else if (bcChar !== aChar)
      {
        hit = false;
        break;
      }
    }

    if (hit)
    {
      debug(m);
      debug('shortest:', seg, 'length:', seg.length);
      return seg.length;
    }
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
