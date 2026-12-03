#!/usr/bin/env node

import * as fs from 'fs/promises';
import makeDebug from 'debug';

const debug = makeDebug('day03');

if (process.argv[2])
{
  day03(process.argv[2])
    .then(console.log);
}

function solve1(data)
{
  debug({ data });

  const h = data.length;
  const w = data[0].length;
  debug({ w, h });

  let total = 0;

  for (let r = 0; r < h - 1; r++)
  {
    for (let c = 0; c < w - 1; c++)
    {
      const ch = data[r][c];
      if (ch !== '#') { continue; }
      debug({ r, c, ch });
      for (let d = 1; d < Math.min(w - c, h - r); d++)
      {
        debug('check for', { d });
        total +=
          data[r][c + d] === '#' &&
          data[r + d][c] === '#' &&
          data[r + d][c + d] === '#' ? 1 : 0;
      }
    }
  }

  return total;
}

function solve2(data)
{
  debug({ data });

  const h = data.length;
  const w = data[0].length;
  debug({ w, h });

  let total = 0;

  for (let r = 0; r < h - 1; r++)
  {
    for (let c = 0; c < w - 1; c++)
    {
      const ch = data[r][c];
      if (ch !== '#') { continue; }
      debug({ r, c, ch });
      for (let dr = 0; dr < h - r; dr++)
      {
        for (let dc = 1; dc < w - c; dc++)
        {
          debug('check for', { dr, dc });

          /*
          rotations [ [ dr, dc ], [ dc, -dr ], [ -dr, -dc ] ];
          */
          total +=
            data[r + dr]?.[c + dc] === '#' &&
            data[r + dr + dc]?.[c + dc - dr] === '#' &&
            data[r + dc]?.[c - dr] === '#' ? 1 : 0;
        }
      }
    }
  }

  return total;
}

export default async function day03(target)
{
  const start = performance.now();
  debug('starting');

  const buffer = await fs.readFile(target);

  const data = buffer
    .toString()
    .trim()
    .split(/\s*\n\s*/)
    .filter(v => v)
    .map(v => v.split(''));

  const part1 = solve1(data);
  const sol1a = 5;
  if (target.includes('example') && part1 !== sol1a)
  {
    throw new Error(`Invalid part 1 solution: ${part1}. Expecting; ${sol1a}`);
  }
  const sol1b = 303;
  if (target === 'data.txt' && part1 !== sol1b)
  {
    throw new Error(`Invalid part 1 solution: ${part1}. Expecting; ${sol1b}`);
  }

  const part2 = solve2(data);
  const sol2a = 6;
  if (target.includes('example') && part2 !== sol2a)
  {
    throw new Error(`Invalid part 2 solution: ${part2}. Expecting; ${sol2a}`);
  }
  const sol2b = 1147;
  if (target === 'data.txt' && part2 !== sol2b)
  {
    throw new Error(`Invalid part 2 solution: ${part2}. Expecting; ${sol2b}`);
  }

  return { day: 'day03', part1, part2, duration: performance.now() - start };
}
