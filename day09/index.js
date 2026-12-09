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

function printCost(sol)
{
  let total = 0;

  const rows = sol.length;
  const cols = sol[0].length;

  // Printing cost
  const cost = new Map([
    [ '|', 2 ],
    [ '-', 3 ],
    [ 'F', 5 ],
    [ '7', 7 ],
    [ 'L', 11 ],
    [ 'J', 13 ]
  ]);

  // The position factor starts at 1; it goes up by 1 for each tile between
  // this tile and the top edge of the board, and it goes up by 1000 for each
  // tile between this tile and the left edge of the board.
  const posFactor = (r, c) => 1 + r + 1000 * c;

  for (let r = 0; r < rows; r++)
  {
    for (let c = 0; c < cols; c++)
    {
      const ch = sol[r][c];
      if ('#.'.includes(ch)) { continue; }
      total += cost.get(ch) * posFactor(r, c);
    }
  }

  return total;
}

function solve1()
{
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

  return printCost(data);
}

const PIPE_LIST = [ '|', '-', 'L', 'J', '7', 'F' ];
const DIRS = [ [ -1, 0 ], [ 1, 0 ], [ 0, -1 ], [ 0, 1 ] ];

function formatTime(date)
{
  const hours = String(date.getHours()).padStart(2, '0');
  const mins = String(date.getMinutes()).padStart(2, '0');
  const secs = String(date.getSeconds()).padStart(2, '0');
  return `${hours}:${mins}:${secs}`;
}

function hasPort(ch, deltaRow, deltaCol)
{
  const dirs = PORTS[ch];
  if (!dirs)
  {
    return false;
  }
  return dirs.some(([ row, col ]) => row === deltaRow && col === deltaCol);
}

function getValidPipes(board, row, col, rows, cols)
{
  const valid = [];
  for (const pipe of PIPE_LIST)
  {
    let ok = true;
    for (const [ deltaRow, deltaCol ] of PORTS[pipe])
    {
      const nextRow = row + deltaRow;
      const nextCol = col + deltaCol;
      if (nextRow < 0 || nextCol < 0 || nextRow >= rows || nextCol >= cols)
      {
        ok = false;
        break;
      }
      const neighbor = board[nextRow][nextCol];
      if (neighbor === '#')
      {
        ok = false;
        break;
      }
      if (neighbor !== '.' && !hasPort(neighbor, -deltaRow, -deltaCol))
      {
        ok = false;
        break;
      }
    }
    if (!ok)
    {
      continue;
    }
    for (const [ deltaRow, deltaCol ] of DIRS)
    {
      if (hasPort(pipe, deltaRow, deltaCol))
      {
        continue;
      }
      const nextRow = row + deltaRow;
      const nextCol = col + deltaCol;
      if (nextRow >= 0 && nextCol >= 0 && nextRow < rows && nextCol < cols)
      {
        const neighbor = board[nextRow][nextCol];
        if (neighbor !== '.' && neighbor !== '#' &&
          hasPort(neighbor, -deltaRow, -deltaCol))
        {
          ok = false;
          break;
        }
      }
    }
    if (ok)
    {
      valid.push(pipe);
    }
  }
  return valid;
}

function propagate(board, rows, cols)
{
  let changed = true;
  while (changed)
  {
    changed = false;
    for (let row = 0; row < rows; row++)
    {
      for (let col = 0; col < cols; col++)
      {
        if (board[row][col] !== '.')
        {
          continue;
        }
        const valid = getValidPipes(board, row, col, rows, cols);
        if (valid.length === 0)
        {
          return false;
        }
        if (valid.length === 1)
        {
          board[row][col] = valid[0];
          changed = true;
        }
      }
    }
  }
  return true;
}

function hasEarlyCycle(board, rows, cols, targetCount)
{
  const seen = new Uint8Array(rows * cols);
  for (let startRow = 0; startRow < rows; startRow++)
  {
    for (let startCol = 0; startCol < cols; startCol++)
    {
      const startIdx = startRow * cols + startCol;
      const startCh = board[startRow][startCol];
      if (seen[startIdx] || startCh === '.' || startCh === '#')
      {
        continue;
      }
      let col = startCol;
      let prevCol = -1;
      let prevRow = -1;
      let row = startRow;
      let steps = 0;
      while (true)
      {
        const idx = row * cols + col;
        const ch = board[row][col];
        if (ch === '.' || ch === '#')
        {
          break;
        }
        if (seen[idx])
        {
          if (row === startRow && col === startCol && steps < targetCount)
          {
            return true;
          }
          break;
        }
        seen[idx] = 1;
        steps++;
        let moved = false;
        for (const [ deltaRow, deltaCol ] of PORTS[ch])
        {
          const nextRow = row + deltaRow;
          const nextCol = col + deltaCol;
          if (nextRow === prevRow && nextCol === prevCol)
          {
            continue;
          }
          prevRow = row;
          prevCol = col;
          row = nextRow;
          col = nextCol;
          moved = true;
          break;
        }
        if (!moved)
        {
          break;
        }
      }
    }
  }
  return false;
}

function isSingleClosedLoop(board, rows, cols, targetCount)
{
  let col = 0;
  let count = 0;
  let prevCol = 0;
  let prevRow = 1;
  let row = 0;
  const visited = new Uint8Array(rows * cols);

  while (!visited[row * cols + col])
  {
    visited[row * cols + col] = 1;
    count++;
    const ch = board[row][col];
    const dirs = PORTS[ch];
    if (!dirs)
    {
      return false;
    }
    let nextCol = -1;
    let nextRow = -1;
    for (const [ deltaRow, deltaCol ] of dirs)
    {
      const candRow = row + deltaRow;
      const candCol = col + deltaCol;
      if (candRow === prevRow && candCol === prevCol)
      {
        continue;
      }
      nextRow = candRow;
      nextCol = candCol;
    }
    if (nextRow < 0 || nextCol < 0 || nextRow >= rows || nextCol >= cols)
    {
      return false;
    }
    if (!hasPort(board[nextRow][nextCol], row - nextRow, col - nextCol))
    {
      return false;
    }
    prevRow = row;
    prevCol = col;
    row = nextRow;
    col = nextCol;
  }

  return row === 0 && col === 0 && count === targetCount;
}

function solve2Alpha()
{
  const startClock = new Date();
  const startMs = performance.now();
  const rows = data.length;
  const cols = data[0].length;
  let targetCount = 0;

  for (let row = 0; row < rows; row++)
  {
    for (let col = 0; col < cols; col++)
    {
      if (data[row][col] !== '#')
      {
        targetCount++;
      }
    }
  }

  const startBoard = data.map(row => [ ...row ]);
  const stack = [ startBoard ];
  let iterations = 0;

  while (stack.length > 0)
  {
    iterations++;
    const board = stack.pop();
    if (!propagate(board, rows, cols))
    {
      continue;
    }
    if (hasEarlyCycle(board, rows, cols, targetCount))
    {
      continue;
    }

    let bestCol = -1;
    let bestOptions = null;
    let bestRow = -1;

    for (let row = 0; row < rows; row++)
    {
      for (let col = 0; col < cols; col++)
      {
        if (board[row][col] !== '.')
        {
          continue;
        }
        const options = getValidPipes(board, row, col, rows, cols);
        if (options.length === 0)
        {
          bestOptions = [];
          break;
        }
        if (!bestOptions || options.length < bestOptions.length)
        {
          bestRow = row;
          bestCol = col;
          bestOptions = options;
        }
      }
      if (bestOptions && bestOptions.length === 0)
      {
        break;
      }
    }

    if (!bestOptions)
    {
      if (isSingleClosedLoop(board, rows, cols, targetCount))
      {
        const elapsed = (performance.now() - startMs).toFixed(2);
        console.log(
          `[${formatTime(startClock)}] Solved in ${elapsed} ms (${iterations} iters)`
        );
        return board;
      }
      continue;
    }

    for (let idx = bestOptions.length - 1; idx >= 0; idx--)
    {
      const nextBoard = board.map(row => [ ...row ]);
      nextBoard[bestRow][bestCol] = bestOptions[idx];
      stack.push(nextBoard);
    }
  }

  return null;
}

function solve2(method = 2)
{
  if (method === 2)
  {
    const sol = solve2Alpha();
    return printCost(sol);
  }

  return oldsolve2();
}

function oldsolve2()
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
const PORTS = {
  '|': [ [ -1, 0 ], [ 1, 0 ] ],
  '-': [ [ 0, -1 ], [ 0, 1 ] ],
  L: [ [ -1, 0 ], [ 0, 1 ] ],
  J: [ [ -1, 0 ], [ 0, -1 ] ],
  7: [ [ 1, 0 ], [ 0, -1 ] ],
  F: [ [ 1, 0 ], [ 0, 1 ] ]
};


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
  const sol2b = 8717485859;
  if (target === 'data.txt' && part2 !== sol2b)
  {
    throw new Error(`Invalid part 2 solution: ${part2}. Expecting; ${sol2b}`);
  }

  return { day: 'day09', part1, part2, duration: performance.now() - start };
}
