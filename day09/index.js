#!/usr/bin/env node

import assert from 'node:assert/strict';
import * as fs from 'fs/promises';
import makeDebug from 'debug';
import { MaxPriorityQueue } from '@datastructures-js/priority-queue';

const debug = makeDebug('day09');

let data;

if (process.argv[2])
{
  day09(process.argv[2])
    .then(console.log);
}

function solve1()
{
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

function solve2()
{
  debug(data.map(v => v.join('')).join('\n'));

  const rows = data.length;
  const cols = data[0].length;

  const queue = new MaxPriorityQueue(v => v.length);

  const upConnected = ch => '|F7'.includes(ch);
  const rightConnected = ch => '7J-'.includes(ch);
  const leftConnected = ch => 'FL-'.includes(ch);
  const downConnected = ch => 'LJ|'.includes(ch);

  const dcopy = arr => arr.map(row => [ ...row ]);

  const show = b => debug(b.map(v => v.join('')).join('\n'));

  /*
  const showQueue = q => debug(q.toArray().map(v =>
    `(${v.r},${v.c}) ch=${v.board[v.r][v.c]} l=${v.length} v=(${[ ...v.visited ]})`));
  */

  queue.push({ board: data, r: 0, c: 1, length: 0, visited: new Set([ 0 ]) });

  let runs = 0;
  let nb;
  while (queue.size())
  {
    runs++;
    debug({ left: queue.size() });
    const { board, r, c, length, visited } = queue.dequeue();

    const ch = board[r][c];

    debug({ ch, r, c, length, visited });
    assert(visited !== undefined, 'BAD visited');
    assert(board !== undefined, 'BAD board');

    // Out of bounds check
    if(r < 0 || c < 0 || r >= rows || c >= cols)
    {
      debug('OUT OF BOUNDS');
      continue;
    }

    // Avoid loops
    if (visited.has(cols * r + c))
    {
      debug('VISITED');
      continue;
    }
    visited.add(cols * r + c);

    // Check end condition
    if (visited.size === rows * cols)
    {
      console.log('GREAT SUCCESS');
      return board;
    }

    const above = board[r - 1]?.[c] ?? 'x';
    const left = board[r][c - 1] ?? 'x';
    const right = board[r][c + 1] ?? 'x';
    const below = board[r + 1]?.[c] ?? 'x';

    debug({ above, left, right, below });

    if (ch === 'F')
    {
      if (downConnected(below))
      {
        queue.push({ board, r: r + 1, c, length: length + 1, visited: new Set(visited) });
      }
      else if (below === '.')
      {
        // Try |
        nb = dcopy(board);
        nb[r + 1][c] = '|';
        queue.push({ board: nb, r: r + 1, c, length: length + 1, visited: new Set(visited) });
        // Try L
        nb = dcopy(board);
        nb[r + 1][c] = 'L';
        queue.push({ board: nb, r: r + 1, c, length: length + 1, visited: new Set(visited) });
        // Try J
        nb = dcopy(board);
        nb[r + 1][c] = 'J';
        queue.push({ board: nb, r: r + 1, c, length: length + 1, visited: new Set(visited) });
      }
      if (rightConnected(right))
      {
        queue.push({ board, r, c: c + 1, length: length + 1, visited: new Set(visited) });
      }
      else if (right === '.')
      {
        // Try -
        nb = dcopy(board);
        nb[r][c + 1] = '-';
        queue.push({ board: nb, r, c: c + 1, length: length + 1, visited: new Set(visited) });
        // Try J
        nb = dcopy(board);
        nb[r][c + 1] = 'J';
        queue.push({ board: nb, r, c: c + 1, length: length + 1, visited: new Set(visited) });
        // Try 7
        nb = dcopy(board);
        nb[r][c + 1] = '7';
        queue.push({ board: nb, r, c: c + 1, length: length + 1, visited: new Set(visited) });
      }
    }
    else if (ch === '7')
    {
      if (downConnected(below))
      {
        queue.push({ board, r: r + 1, c, length: length + 1, visited: new Set(visited) });
      }
      else if (below === '.')
      {
        // Try |
        nb = dcopy(board);
        nb[r + 1][c] = '|';
        queue.push({ board: nb, r: r + 1, c, length: length + 1, visited: new Set(visited) });
        // Try L
        nb = dcopy(board);
        nb[r + 1][c] = 'L';
        queue.push({ board: nb, r: r + 1, c, length: length + 1, visited: new Set(visited) });
        // Try J
        nb = dcopy(board);
        nb[r + 1][c] = 'J';
        queue.push({ board: nb, r: r + 1, c, length: length + 1, visited: new Set(visited) });
      }
      if (leftConnected(left))
      {
        queue.push({ board, r, c: c - 1, length: length + 1, visited: new Set(visited) });
      }
      else if (left === '.')
      {
        // Try -
        nb = dcopy(board);
        nb[r][c - 1] = '-';
        queue.push({ board: nb, r, c: c - 1, length: length + 1, visited: new Set(visited) });
        // Try L
        nb = dcopy(board);
        nb[r][c - 1] = 'L';
        queue.push({ board: nb, r, c: c - 1, length: length + 1, visited: new Set(visited) });
        // Try F
        nb = dcopy(board);
        nb[r][c - 1] = 'F';
        queue.push({ board: nb, r, c: c - 1, length: length + 1, visited: new Set(visited) });
      }
    }
    else if (ch === 'L')
    {
      debug('FOUND L');
      if (upConnected(above))
      {
        debug('TRY up', r - 1, c);
        queue.push({ board, r: r - 1, c, length: length + 1, visited: new Set(visited) });
      }
      else if (above === '.')
      {
        // Try |
        debug('TRY | above');
        nb = dcopy(board);
        nb[r - 1][c] = '|';
        queue.push({ board: nb, r: r - 1, c, length: length + 1, visited: new Set(visited) });
        // Try F
        debug('TRY F above');
        nb = dcopy(board);
        nb[r - 1][c] = 'F';
        queue.push({ board: nb, r: r - 1, c, length: length + 1, visited: new Set(visited) });
        // Try 7
        debug('TRY 7 above');
        nb = dcopy(board);
        nb[r - 1][c] = '7';
        queue.push({ board: nb, r: r - 1, c, length: length + 1, visited: new Set(visited) });
      }
      if (rightConnected(right))
      {
        queue.push({ board, r, c: c + 1, length: length + 1, visited: new Set(visited) });
      }
      else if (right === '.')
      {
        // Try -
        debug('TRY - right');
        nb = dcopy(board);
        nb[r][c + 1] = '-';
        queue.push({ board: nb, r, c: c + 1, length: length + 1, visited: new Set(visited) });
        // Try J
        debug('TRY J right');
        nb = dcopy(board);
        nb[r][c + 1] = 'J';
        queue.push({ board: nb, r, c: c + 1, length: length + 1, visited: new Set(visited) });
        // Try 7
        debug('TRY 7 right');
        nb = dcopy(board);
        nb[r][c + 1] = '7';
        queue.push({ board: nb, r, c: c + 1, length: length + 1, visited: new Set(visited) });
      }
    }
    else if (ch === 'J')
    {
      debug('FOUND J');
      if (upConnected(above))
      {
        debug('TRY', r - 1, c);
        queue.push({ board, r: r - 1, c, length: length + 1, visited: new Set(visited) });
      }
      else if (above === '.')
      {
        // Try |
        debug('TRY | above');
        nb = dcopy(board);
        nb[r - 1][c] = '|';
        queue.push({ board: nb, r: r - 1, c, length: length + 1, visited: new Set(visited) });
        // Try F
        debug('TRY F above');
        nb = dcopy(board);
        nb[r - 1][c] = 'F';
        queue.push({ board: nb, r: r - 1, c, length: length + 1, visited: new Set(visited) });
        // Try 7
        debug('TRY 7 above');
        nb = dcopy(board);
        nb[r - 1][c] = '7';
        queue.push({ board: nb, r: r - 1, c, length: length + 1, visited: new Set(visited) });
      }
      if (leftConnected(left))
      {
        debug('TRY', r, c - 1);
        queue.push({ board, r, c: c - 1, length: length + 1, visited: new Set(visited) });
      }
      else if (left === '.')
      {
        // Try -
        debug('TRY - left');
        nb = dcopy(board);
        nb[r][c - 1] = '-';
        queue.push({ board: nb, r, c: c - 1, length: length + 1, visited: new Set(visited) });
        // Try L
        debug('TRY L left');
        nb = dcopy(board);
        nb[r][c - 1] = 'L';
        queue.push({ board: nb, r, c: c - 1, length: length + 1, visited: new Set(visited) });
        // Try F
        debug('TRY F left');
        nb = dcopy(board);
        nb[r][c - 1] = 'F';
        queue.push({ board: nb, r, c: c - 1, length: length + 1, visited: new Set(visited) });
      }
    }
    else if (ch === '|')
    {
      debug('FOUND |');
      if (upConnected(above))
      {
        debug('TRY above', r - 1, c);
        queue.push({ board, r: r - 1, c, length: length + 1, visited: new Set(visited) });
      }
      else if (above === '.')
      {
        // Try |
        debug('TRY | above');
        nb = dcopy(board);
        nb[r - 1][c] = '|';
        show(nb);
        queue.push({ board: nb, r: r - 1, c, length: length + 1, visited: new Set(visited) });
        // Try F
        debug('TRY F above');
        nb = dcopy(board);
        nb[r - 1][c] = 'F';
        show(nb);
        queue.push({ board: nb, r: r - 1, c, length: length + 1, visited: new Set(visited) });
        // Try 7
        debug('TRY 7 above');
        nb = dcopy(board);
        nb[r - 1][c] = '7';
        show(nb);
        queue.push({ board: nb, r: r - 1, c, length: length + 1, visited: new Set(visited) });
      }
      if (downConnected(below))
      {
        debug('TRY below');
        queue.push({ board, r: r + 1, c, length: length + 1, visited: new Set(visited) });
      }
      else if (below === '.')
      {
        // Try |
        debug('TRY | below');
        nb = dcopy(board);
        nb[r + 1][c] = '|';
        show(nb);
        queue.push({ board: nb, r: r + 1, c, length: length + 1, visited: new Set(visited) });
        // Try L
        debug('TRY L below');
        nb = dcopy(board);
        nb[r + 1][c] = 'L';
        show(nb);
        queue.push({ board: nb, r: r + 1, c, length: length + 1, visited: new Set(visited) });
        // Try J
        debug('TRY J below');
        nb = dcopy(board);
        nb[r + 1][c] = 'J';
        show(nb);
        queue.push({ board: nb, r: r + 1, c, length: length + 1, visited: new Set(visited) });
      }
    }
    else if (ch === '-')
    {
      if (leftConnected(left))
      {
        queue.push({ board, r, c: c - 1, length: length + 1, visited: new Set(visited) });
      }
      else if (left === '.')
      {
        // Try -
        nb = dcopy(board);
        nb[r][c - 1] = '-';
        queue.push({ board: nb, r, c: c - 1, length: length + 1, visited: new Set(visited) });
        // Try L
        nb = dcopy(board);
        nb[r][c - 1] = 'L';
        queue.push({ board: nb, r, c: c - 1, length: length + 1, visited: new Set(visited) });
        // Try F
        nb = dcopy(board);
        nb[r][c - 1] = 'F';
        queue.push({ board: nb, r, c: c - 1, length: length + 1, visited: new Set(visited) });
      }
      if (rightConnected(right))
      {
        queue.push({ board, r, c: c + 1, length: length + 1, visited: new Set(visited) });
      }
      else if (right === '.')
      {
        // Try -
        nb = dcopy(board);
        nb[r][c + 1] = '-';
        queue.push({ board: nb, r, c: c + 1, length: length + 1, visited: new Set(visited) });
        // Try J
        nb = dcopy(board);
        nb[r][c + 1] = 'J';
        queue.push({ board: nb, r, c: c + 1, length: length + 1, visited: new Set(visited) });
        // Try 7
        nb = dcopy(board);
        nb[r][c + 1] = '7';
        queue.push({ board: nb, r, c: c + 1, length: length + 1, visited: new Set(visited) });
      }
    }
    else
    {
      show(board);
      throw new Error(`Unexpected character: '${ch}'`);
    }
  }
  console.log('NO SOLUTION!', runs, 'RUNS');

  return 0;
}

export default async function day09(target)
{
  const start = performance.now();
  debug('starting');

  const buffer = await fs.readFile(target);

  data = buffer
    .toString()
    .trim()
    .split(/\s*\n\s*/)
    .filter(v => v)
    .map(v => v.split(''));

  const part1 = solve1();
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

  const part2 = solve2();
  const sol2a = 2663193;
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
