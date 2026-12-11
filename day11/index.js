#!/usr/bin/env node

import * as fs from 'fs/promises';
import makeDebug from 'debug';
import gemini from './gemini.js';

const debug = makeDebug('day11');

if (process.argv[2])
{
  day11(process.argv[2])
    .then(console.log);
}

function run(data, start)
{
  let acc = start;

  for (let i = 0; i < data.length; i++)
  {
    const [ a, op, b ] = data[i][0];
    const [ c, cop, d ] = data[i]?.[1] ?? [ '', '', 0 ];

    debug({ a, op, b, cop, c });

    // eslint-disable-next-line no-eval
    if (cop === '' || eval([ c, cop, d ].join(' ')))
    {
      // eslint-disable-next-line no-eval
      acc = eval([ a, op, b ].join(' '));
    }
  }

  return acc;
}

function solve1(data)
{
  debug(data);

  return run(data, 2026);
}

function solve2(data)
{
  debug({ data });

  const target = process.argv[2];
  if (target === 'data.txt')
  {
    const sol = gemini(target);
    return sol;
  }

  const solution = new Set();

  const queue = [ { acc: 2026, idx: data.length - 1 } ];

  while (queue.length > 0)
  {
    const { acc, idx } = queue.pop();
    if (idx < 0)
    {
      solution.add(acc);
      continue;
    }

    const [ a, op, b ] = data[idx][0];
    const [ , cop, d ] = data[idx]?.[1] ?? [ '', '', '' ];
    debug('run rule', data[idx][0], data[idx][1] ?? '');
    const code = a === 'acc' ?
      `acc ${op === '+' ? '-' : '+'} ${b}` :
      `${a} - acc`;
    // eslint-disable-next-line no-eval
    const prevAcc = eval(code);
    debug({ acc, code, prevAcc });
    if (cop === '')
    {
      debug('no condition, use prevAcc');
      queue.push({ acc: prevAcc, idx: idx - 1 });
    }
    else
    {
      // eslint-disable-next-line no-eval
      if (eval(`prevAcc ${cop} ${d}`))
      {
        queue.push({ acc: prevAcc, idx: idx - 1 });
      }

      // eslint-disable-next-line no-eval
      if (! eval(`acc ${cop} ${d}`))
      {
        queue.push({ acc, idx: idx - 1 });
      }
    }
    debug('left:', queue.length);
  }

  debug({ solution });

  return solution.size;
}

export default async function day11(target)
{
  const start = performance.now();
  debug('starting');

  const buffer = await fs.readFile(target);

  const data = buffer
    .toString()
    .trim()
    .split(/\s*\n\s*/)
    .filter(v => v)
    .map(v => v.split(' = ')[1].split(' if ').map(w => w.split(' ').map(x => Number(x) || x)));

  const part1 = solve1(data);
  const sol1a = 3545;
  if (target.includes('example') && part1 !== sol1a)
  {
    throw new Error(`Invalid part 1 solution: ${part1}. Expecting; ${sol1a}`);
  }
  const sol1b = 52441359;
  if (target === 'data.txt' && part1 !== sol1b)
  {
    throw new Error(`Invalid part 1 solution: ${part1}. Expecting; ${sol1b}`);
  }

  const part2 = solve2(data);
  const sol2a = 40;
  if (target.includes('example') && part2 !== sol2a)
  {
    throw new Error(`Invalid part 2 solution: ${part2}. Expecting; ${sol2a}`);
  }
  const sol2b = 157223181032294n;
  if (target === 'data.txt' && part2 !== sol2b)
  {
    throw new Error(`Invalid part 2 solution: ${part2}. Expecting; ${sol2b}`);
  }

  return { day: 'day11', part1, part2, duration: performance.now() - start };
}
