#!/usr/bin/env node

import * as fs from 'fs/promises';
import makeDebug from 'debug';

const debug = makeDebug('day09');

if (process.argv[2])
{
  day09(process.argv[2])
    .then(console.log);
}

function solve1(data)
{
  debug({ data });

  // Printing cost
  const cost = new Map([
    [ '|', 2 ],
    [ '-', 3 ],
    [ 'F', 5 ],
    [ '7', 7 ],
    [ 'L', 11 ],
    [ 'J', 13 ]
  ]);
  const rows = data.length;
  const cols = data[0].length;

  let changed = 0;

  const upFree = ch => '.|F7'.includes(ch);
  const downFree = ch => '.LJ|'.includes(ch);
  const leftFree = ch => '.-FL'.includes(ch);
  const rightFree = ch => '.-7J'.includes(ch);

  const upConnected = ch => '|F7'.includes(ch);
  const rightConnected = ch => '7J-'.includes(ch);
  const leftConnected = ch => 'FL-'.includes(ch);
  const downConnected = ch => 'LJ|'.includes(ch);

  do
  {
    changed = 0;

    for (let r = 0; r < rows; r++)
    {
      for (let c = 0; c < cols; c++)
      {
        const ch = data[r][c];
        if (ch !== '.') { continue; }

        const above = data[r - 1]?.[c] ?? 'x';
        const left = data[r][c - 1] ?? 'x';
        const right = data[r][c + 1] ?? 'x';
        const below = data[r + 1]?.[c] ?? 'x';

        debug({ r, c, ch });
        // debug({ above, left, right, below });

        if(! leftFree(left) && ! upFree(above))
        {
          changed++;
          data[r][c] = 'F';
        }
        else if (rightConnected(right) && downConnected(below))
        {
          changed++;
          data[r][c] = 'F';
        }
        else if (! rightFree(right) && ! upFree(above))
        {
          changed++;
          data[r][c] = '7';
        }
        else if (leftConnected(left) && downConnected(below))
        {
          changed++;
          data[r][c] = '7';
        }
        else if (! leftFree(left) && ! downFree(below))
        {
          changed++;
          data[r][c] = 'L';
        }
        else if (rightConnected(right) && upConnected(above))
        {
          changed++;
          data[r][c] = 'L';
        }
        else if (! rightFree(right) && ! downFree(below))
        {
          changed++;
          data[r][c] = 'J';
        }
        else if (leftConnected(left) && 'F7|'.includes(above))
        {
          changed++;
          data[r][c] = 'J';
        }
        else if (leftConnected(left) && '7J-'.includes(right))
        {
          changed++;
          data[r][c] = '-';
        }
        else if (! upFree(above) && ! downFree(below))
        {
          changed++;
          data[r][c] = '-';
        }
        else if ('F7|'.includes(above) && downConnected(below))
        {
          changed++;
          data[r][c] = '|';
        }
        else if (! leftFree(left) && ! rightFree(right))
        {
          changed++;
          data[r][c] = '|';
        }
      }
    }
    debug({ data, changed });
  } while (changed > 0);

  let total = 0;

  // The position factor starts at 1; it goes up by 1 for each tile between
  // this tile and the top edge of the board, and it goes up by 1000 for each
  // tile between this tile and the left edge of the board.
  const posFactor = (r, c) => 1 + r + 1000 * c;

  for (let r = 0; r < rows; r++)
  {
    for (let c = 0; c < cols; c++)
    {
      const ch = data[r][c];
      if ('#.'.includes(ch)) { continue; }
      total += cost.get(ch) * posFactor(r, c);
    }
  }

  return total;
}

function solve2(data)
{
  debug({ data });

  return 0;
}

export default async function day09(target)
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
  const sol1a = 1853455;
  if (target.includes('example') && part1 !== sol1a)
  {
    throw new Error(`Invalid part 1 solution: ${part1}. Expecting; ${sol1a}`);
  }
  const sol1b = 8037864807;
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

  return { day: 'day09', part1, part2, duration: performance.now() - start };
}
