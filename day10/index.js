#!/usr/bin/env node

import * as fs from 'fs/promises';
import makeDebug from 'debug';
import { MinPriorityQueue } from '@datastructures-js/priority-queue';

const debug = makeDebug('day10');

if (process.argv[2])
{
  day10(process.argv[2])
    .then(console.log);
}

function minMoves(area)
{
  const cols = area[0].length;
  const rows = area.length;
  debug({ rows, cols });

  const robots = [];

  for (let r = 0; r < rows; r++)
  {
    for (let c = 0; c < cols; c++)
    {
      if (area[r][c] === '@')
      {
        robots.push([ r, c ]);
        area[r][c] = '.';
      }
    }
  }

  const queue = new MinPriorityQueue(v => v.length);

  robots.forEach(([ r, c ]) =>
    queue.push({ r: r, c, length: 0, seen: new Set() }));

  const solutions = [];
  while (queue.size() && solutions.length < robots.length)
  {
    const { r, c, length, seen } = queue.dequeue();

    const ch = area[r]?.[c];

    // End condition for each robot.
    if (ch === 'S')
    {
      solutions.push(length);
      continue;
    }
    if (ch === '#' || ch === undefined || seen.has(cols * r + c))
    {
      continue;
    }
    seen.add(cols * r + c);

    queue.push({ r: r + 1, c, length: length + 1, seen });
    queue.push({ r: r - 1, c, length: length + 1, seen });
    queue.push({ r, c: c + 1, length: length + 1, seen });
    queue.push({ r, c: c - 1, length: length + 1, seen });
  }

  return solutions.reduce((a, v) => a + v, 0);
}

function solve1(data)
{
  debug({ data });
  return data.reduce((a, area) => a * minMoves(area.map(v => [ ...v ])), 1);
}

function minBCMoves(area)
{
  const cols = area[0].length;
  const rows = area.length;
  debug({ rows, cols });

  const robots = [];

  for (let r = 0; r < rows; r++)
  {
    for (let c = 0; c < cols; c++)
    {
      if (area[r][c] === '@')
      {
        robots.push([ r, c ]);
        area[r][c] = '.';
      }
    }
  }

  const queue = new MinPriorityQueue(v => v.length);

  queue.push({
    cmds: [],
    bots: robots.map(v => [ ...v ]),
    length: 0,
    seen: new Set() });

  while (queue.size())
  {
    const { cmds, bots, length, seen } = queue.dequeue();

    // Solution condition
    if (bots.every(([ r, c ]) => area[r][c] === 'S'))
    {
      debug({ cmds, length: cmds.length });
      return cmds.length;
    }

    // Crystal collision detection
    if (bots.some(([ r, c ]) => area[r][c] === '#'))
    {
      continue;
    }
    const key = bots.map(([ r, c ]) => `${r},${c}`).join('-');

    if (seen.has(key)) { continue; }
    seen.add(key);

    queue.push({ cmds: [ 'D', ...cmds ], bots: bots.map(([ r, c ]) =>
      [ area[r + 1][c] === '#' ? r : r + 1, c ]), length: length + 1, seen });
    queue.push({ cmds: [ 'U', ...cmds ], bots: bots.map(([ r, c ]) =>
      [ area[r - 1][c] === '#' ? r : r - 1, c ]), length: length + 1, seen });
    queue.push({ cmds: [ 'R', ...cmds ], bots: bots.map(([ r, c ]) =>
      [ r, area[r][c + 1] === '#' ? c : c + 1 ]), length: length + 1, seen });
    queue.push({ cmds: [ 'L', ...cmds ], bots: bots.map(([ r, c ]) =>
      [ r, area[r][c - 1] === '#' ? c : c - 1 ]), length: length + 1, seen });
  }

  throw new Error('No solution!');
}

function solve2(data)
{
  debug({ data });
  return data.reduce((a, area) => a * minBCMoves(area.map(v => [ ...v ])), 1);
}

export default async function day10(target)
{
  const start = performance.now();
  debug('starting');

  const buffer = await fs.readFile(target);

  const data = buffer
    .toString()
    .trim()
    .split(/\s*\n\n\s*/)
    .filter(v => v)
    .map(v => v.split(/\s*\n\s*/).map(l => l.split('')));

  const part1 = solve1(data);
  const sol1a = 48384;
  if (target.includes('example') && part1 !== sol1a)
  {
    throw new Error(`Invalid part 1 solution: ${part1}. Expecting; ${sol1a}`);
  }
  const sol1b = 47145369600;
  if (target === 'data.txt' && part1 !== sol1b)
  {
    throw new Error(`Invalid part 1 solution: ${part1}. Expecting; ${sol1b}`);
  }

  const part2 = solve2(data);
  const sol2a = 21 * 16 * 34;
  if (target.includes('example') && part2 !== sol2a)
  {
    throw new Error(`Invalid part 2 solution: ${part2}. Expecting; ${sol2a}`);
  }
  const sol2b = 0;
  if (target === 'data.txt' && part2 !== sol2b)
  {
    throw new Error(`Invalid part 2 solution: ${part2}. Expecting; ${sol2b}`);
  }

  return { day: 'day10', part1, part2, duration: performance.now() - start };
}
