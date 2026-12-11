#!/usr/bin/env node

import * as fs from 'fs/promises';
import makeDebug from 'debug';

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

  const solution = new Set([ 2026 ]);

  for (let i = data.length - 1; i >= 0; i--)
  {
    const [ a, op, b ] = data[i][0];
    const [ c, cop, d ] = data[i]?.[1] ?? [ '', '', 0 ];

    debug({ a, op, b, c, cop, d });
    const values = [ ...solution.values() ];
    let code;
    if (a === 'acc')
    {
      code = `acc ${op === '+' ? '-' : '+'} ${b}`;
    }
    else
    {
      code = `${a} - acc`;
    }
    if (cop === '')
    {
      solution.clear();
      values.map(acc => eval(code)).forEach(acc => solution.add(acc));
    }
    else
    {
      [ ...solution.values() ].forEach(acc => solution.add(eval(code)));
    }
    debug(solution);
  }

  return [ ...solution.values() ].filter(v => run(data, v) === 2026).length;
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
  const sol2b = 0;
  if (target === 'data.txt' && part2 !== sol2b)
  {
    throw new Error(`Invalid part 2 solution: ${part2}. Expecting; ${sol2b}`);
  }

  return { day: 'day11', part1, part2, duration: performance.now() - start };
}
