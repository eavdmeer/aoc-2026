#!/usr/bin/env node

import * as fs from 'fs/promises';
import makeDebug from 'debug';

const debug = makeDebug('day05');

if (process.argv[2])
{
  day05(process.argv[2])
    .then(console.log);
}

function oct(n)
{
  // debug(`oct ${n}`);
  return parseInt(Number(n).toString(8), 10);
}

function bksp(n)
{
  // debug(`bksp ${n}`);
  return parseInt(Number(n).toString().slice(0, -1) || 0, 10);
}

function num(btn, n)
{
  // debug(`num ${btn} ${n}`);
  return parseInt(`${n}${btn.replace(/[^\d]/g, '')}`, 10);
}

function mul(btn, n)
{
  // debug(`mul ${btn} ${n}`);
  return n * parseInt(btn.replace(/[^\d]/g, ''), 10);
}

function div(btn, n)
{
  // debug(`div ${btn} ${n}`);
  return Math.floor(n / parseInt(btn.replace(/[^\d]/g, ''), 10));
}

function repl(btn, n)
{
  // debug(`repl ${btn} ${n}`);
  const a = Array.from(btn.matchAll(/\d/g));
  return parseInt(`${n}`.replaceAll(a[0][0], a[1][0]), 10);
}

function press(a, btn)
{
  return btn === 'oct' ? oct(a) :
    btn === 'bksp' ? bksp(a) :
      /^\d$/.test(btn) ? num(btn, a) :
        /^\*\d$/.test(btn) ? mul(btn, a) :
          /^\/\d$/.test(btn) ? div(btn, a) :
            /^\d->\d$/.test(btn) ? repl(btn, a) : 0;
}

function run(prg)
{
  return prg.reduce(press, 0);
}

function getSets(items, size)
{
  function *generate(current)
  {
    if (current.length === size)
    {
      yield [ ...current ];
      return;
    }
    for (let i = 0; i < items.length; i += 1)
    {
      current.push(items[i]);
      yield* generate(current);
      current.pop();
    }
  }
  return generate([]);
}

function solve1(buttons)
{
  debug({ buttons });

  const unique = new Set();

  for (const set of getSets(buttons, 3)) { unique.add(set.reduce(press, 0)); }

  debug({ unique: [ ...unique.values() ].sort((a, b) => a - b) });

  return Array.from(unique.values()).reduce((a, b) => a + b, 0);
}

function solve2(buttons)
{
  debug({ buttons });

  const visited = new Set();

  const queue = [ 0 ];

  while (queue.length > 0)
  {
    const current = queue.shift();
    if (visited.has(current)) { continue; }
    visited.add(current);
    buttons.forEach(btn =>
    {
      const newval = press(current, btn);
      if (newval <= 9999) { queue.push(newval); }
    });
  }
  debug({ visited: [ ...visited.values() ].sort((a, b) => a - b) });

  return Array.from(visited.values()).reduce((a, b) => a + b, 0);
}

export default async function day05(target)
{
  const start = performance.now();
  debug('starting');

  const buffer = await fs.readFile(target);

  const data = buffer
    .toString()
    .trim()
    .split(/\s+/)
    .filter(v => v)
    .map(v => v.replace(/[[\]]/g, ''));

  const part1 = solve1(data);
  const sol1a = 4268;
  if (target.includes('example') && part1 !== sol1a)
  {
    throw new Error(`Invalid part 1 solution: ${part1}. Expecting; ${sol1a}`);
  }
  const sol1b = 23672;
  if (target === 'data.txt' && part1 !== sol1b)
  {
    throw new Error(`Invalid part 1 solution: ${part1}. Expecting; ${sol1b}`);
  }

  const part2 = solve2(data);
  const sol2a = 35332647;
  if (target.includes('example') && part2 !== sol2a)
  {
    throw new Error(`Invalid part 2 solution: ${part2}. Expecting; ${sol2a}`);
  }
  const sol2b = 40676585;
  if (target === 'data.txt' && part2 !== sol2b)
  {
    throw new Error(`Invalid part 2 solution: ${part2}. Expecting; ${sol2b}`);
  }

  return { day: 'day05', part1, part2, duration: performance.now() - start };
}
