import * as fs from 'fs/promises';
import makeDebug from 'debug';

const debug = makeDebug('day05');

if (process.argv[2])
{
  day05(process.argv[2]).then(console.log);
}

function replaceDigitArithmetic(value, fromDigit, toDigit)
{
  const sign = value < 0 ? -1 : 1;
  let current = Math.abs(Math.trunc(value));

  if (current === 0)
  {
    return sign * (fromDigit === 0 ? toDigit : 0);
  }

  let place = 1;
  let result = 0;

  while (current > 0)
  {
    const digit = current % 10;
    const mapped = digit === fromDigit ? toDigit : digit;
    result += mapped * place;
    place *= 10;
    current = Math.trunc(current / 10);
  }

  return sign * result;
}

function compileButton(btn)
{
  if (btn === 'oct')
  {
    return value =>
    {
      let out = 0;
      let place = 1;
      let remaining = Math.abs(Math.trunc(value));
      const sign = value < 0 ? -1 : 1;

      while (remaining > 0)
      {
        out += (remaining & 7) * place;
        place *= 10;
        remaining >>= 3;
      }

      return sign * out;
    };
  }

  if (btn === 'bksp')
  {
    return value => Math.trunc(value / 10);
  }

  if (/^\d$/.test(btn))
  {
    const num = Number(btn);
    return value => value * 10 + num;
  }

  if (/^\*\d$/.test(btn))
  {
    const factor = Number(btn[1]);
    return value => value * factor;
  }

  if (/^\/\d$/.test(btn))
  {
    const divisor = Number(btn[1]);
    return value => Math.floor(value / divisor);
  }

  if (/^\d->\d$/.test(btn))
  {
    const from = Number(btn[0]);
    const to = Number(btn[3]);
    return value => replaceDigitArithmetic(value, from, to);
  }

  return () => 0;
}

function solve1(ops)
{
  const len = ops.length;
  const seen = new Set();
  let total = 0;

  for (let i = 0; i < len; i += 1)
  {
    const v1 = ops[i](0);
    for (let j = 0; j < len; j += 1)
    {
      const v2 = ops[j](v1);
      for (let k = 0; k < len; k += 1)
      {
        const v3 = ops[k](v2);
        if (!seen.has(v3))
        {
          seen.add(v3);
          total += v3;
        }
      }
    }
  }

  return total;
}

function solve2(ops)
{
  const visited = new Uint8Array(10000);
  const queue = new Int32Array(10000);
  let head = 0;
  let tail = 0;
  let total = 0;

  visited[0] = 1;
  queue[tail++] = 0;

  while (head < tail)
  {
    const current = queue[head++];
    total += current;

    for (let i = 0; i < ops.length; i += 1)
    {
      const next = ops[i](current);
      if (next >= 0 && next <= 9999 && visited[next] === 0)
      {
        visited[next] = 1;
        queue[tail++] = next;
      }
    }
  }

  return total;
}

export default async function day05(target)
{
  const start = performance.now();
  debug('starting');

  const raw = await fs.readFile(target, 'utf8');
  const data = raw
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .map(token => token.replace(/[[\]]/g, ''));

  const ops = data.map(compileButton);
  const part1 = solve1(ops);

  const sol1a = 4268;
  if (target.includes('example') && part1 !== sol1a)
  {
    throw new Error(`Invalid part 1 solution: ${part1}. Expecting: ${sol1a}`);
  }

  const sol1b = 23672;
  if (target === 'data.txt' && part1 !== sol1b)
  {
    throw new Error(`Invalid part 1 solution: ${part1}. Expecting: ${sol1b}`);
  }

  const part2 = solve2(ops);

  const sol2a = 35332647;
  if (target.includes('example') && part2 !== sol2a)
  {
    throw new Error(`Invalid part 2 solution: ${part2}. Expecting: ${sol2a}`);
  }

  const sol2b = 40676585;
  if (target === 'data.txt' && part2 !== sol2b)
  {
    throw new Error(`Invalid part 2 solution: ${part2}. Expecting: ${sol2b}`);
  }

  const durationMs = performance.now() - start;

  return {
    day: 'day05',
    part1,
    part2,
    duration: durationMs
  };
}
