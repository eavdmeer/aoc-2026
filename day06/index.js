#!/usr/bin/env node

import assert from 'node:assert/strict';
import * as fs from 'fs/promises';
import makeDebug from 'debug';
import { MinPriorityQueue } from '@datastructures-js/priority-queue';
import util from 'node:util';

const debug = makeDebug('day06');

const connections = new Map();
const corners = [];

function dump(...args)
{
  console.log(util.inspect(...args, {
    maxArrayLength: null,
    depth: null,
    colors: false
  }));
}

if (process.argv[2])
{
  day06(process.argv[2])
    .then(console.log);
}

function connect(m, src, dst)
{
  const s = m.get(src) ?? new Set();
  s.add(dst);
  m.set(src, s);
}

function shortest(m, src, dst)
{
  debug('shortest', { src, dst });
  const queue = new MinPriorityQueue(v => v.d);

  queue.push({ light: src, d: 0 });
  const seen = new Set();

  while (queue.size())
  {
    const { light, d } = queue.dequeue();

    if (light === dst) { return d; }

    if (seen.has(light)) { continue; }
    seen.add(light);

    for (const a of m.get(light))
    {
      queue.push({ light: a, d: d + 1 });
    }
  }
  return -1;
}

function shortestPath(m, src, dst)
{
  debug('shortest', { src, dst });
  const queue = new MinPriorityQueue(v => v.d);

  queue.push({ light: src, d: 0, path: [ src ] });
  const seen = new Set();

  while (queue.size())
  {
    const { light, d, path } = queue.dequeue();

    if (light === dst) { return { path, d }; }

    if (seen.has(light)) { continue; }
    seen.add(light);

    for (const a of m.get(light))
    {
      queue.push({ light: a, d: d + 1, path: [ ...path, a ] });
    }
  }
  return { path: [], d: -1 };
}

function solve1()
{
  debug({ corners });
  console.log({ corners });

  assert(corners.length === 4, 'Unable to find the mesh corners!');

  const method = 3;

  if (method === 1)
  {
    const examine = Array.from(connections.keys())
      .filter(v => ! corners.includes(v));
    debug({ examine });

    // The middle of the mesh will be the light with equal distances to all
    // corners.
    return examine.map(src =>
      [ src, corners.map(c => shortest(connections, src, c)) ])
      .find(v => v[1].every((w, i, a) => w === a[0]))
      .at(0);
  }
  else if (method === 2)
  {
    const paths = [
      shortestPath(connections, corners[0], corners[1]),
      shortestPath(connections, corners[0], corners[2]),
      shortestPath(connections, corners[0], corners[3])
    ];
    paths.sort((a, b) => b.d - a.d);
    const { path, d } = paths[0];
    return path[d / 2];
  }
  else if (method === 3)
  {
    function clearFromMap(m, v)
    {
      // Delete node from the map
      m.delete(v);
      // Delete node from connections of other nodes
      for (const [ , s ] of m) { s.delete(v); }
    }

    // Preserve the global map
    const localmap = new Map(connections);

    while (localmap.size > 1)
    {
      // Remove all nodes with 2 (corners) or 3 (edges) vertices.
      const clear = [];
      for (const [ id, dsts ] of connections)
      {
        if (dsts.size < 4) { clear.push(id); }
      }
      clear.forEach(c => clearFromMap(localmap, c));
    }

    assert(localmap.size === 1, 'Unable to find the center!');

    // Whatever we are left with is the center.
    return Array.from(localmap.keys())[0];
  }
}

function solve2()
{
  console.log([
    shortestPath(connections, corners[0], corners[1]),
    shortestPath(connections, corners[0], corners[2]),
    shortestPath(connections, corners[0], corners[3])
  ]);
  return 0;
}

export default async function day06(target)
{
  const start = performance.now();
  debug('starting');

  const buffer = await fs.readFile(target);

  const data = buffer
    .toString()
    .trim()
    .split(/\s*\n\s*/)
    .filter(v => v)
    .map(v => v.split('-'))
    .map(a => [ Number(a[0]), a[1].split(',').map(Number).sort() ]);

  data.forEach(([ src, dsts ]) =>
  {
    dsts.forEach(dst =>
    {
      connect(connections, src, dst);
      connect(connections, dst, src);
    });
  });
  for (const [ id, dsts ] of connections)
  {
    if (dsts.size === 2) { corners.push(id); }
  }

  const part1 = solve1(data);
  const sol1a = 6;
  if (target.includes('example') && part1 !== sol1a)
  {
    throw new Error(`Invalid part 1 solution: ${part1}. Expecting; ${sol1a}`);
  }
  const sol1b = 827;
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

  return { day: 'day06', part1, part2, duration: performance.now() - start };
}
