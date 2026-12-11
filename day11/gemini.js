import fs from 'node:fs';

const RULE_RE = new RegExp(
  '^acc\\s*=\\s*(?:acc\\s*([+-])\\s*(-?\\d+)|(-?\\d+)\\s*-\\s*acc)' +
  '(?:\\s+if\\s+acc\\s*([<>]=?|==|!=)\\s*(-?\\d+))?$'
);

const NEG_MAP = {
  '!=': '==',
  '<': '>=',
  '<=': '>',
  '==': '!=',
  '>': '<=',
  '>=': '<'
};

function parseRules(filepath)
{
  const lines = fs.readFileSync(filepath, 'utf8').split(/\r?\n/);
  const rules = [];

  for (const raw of lines)
  {
    const line = raw.trim();
    if (!line)
    {
      continue;
    }

    const match = RULE_RE.exec(line);
    if (!match)
    {
      throw new Error(`Unrecognized rule: ${line}`);
    }

    const [ , addOp, addK, subC, op, thresh ] = match;
    let kind;
    let k;

    if (addK !== undefined)
    {
      kind = 'add';
      k = addOp === '+' ? BigInt(addK) : -BigInt(addK);
    }
    else
    {
      kind = 'sub';
      k = BigInt(subC);
    }

    rules.push({
      k,
      kind,
      op: op ?? null,
      thresh: thresh !== undefined ? BigInt(thresh) : null
    });
  }

  return rules;
}

function intersect(lo, hi, op, thresh, negate)
{
  if (op === null)
  {
    return lo <= hi ? [ lo, hi ] : null;
  }

  const effectiveOp = negate ? NEG_MAP[op] : op;
  let a = lo;
  let b = hi;

  if (effectiveOp === '<')
  {
    if (thresh - 1n < b)
    {
      b = thresh - 1n;
    }
  }
  else if (effectiveOp === '<=')
  {
    if (thresh < b)
    {
      b = thresh;
    }
  }
  else if (effectiveOp === '>')
  {
    if (thresh + 1n > a)
    {
      a = thresh + 1n;
    }
  }
  else if (effectiveOp === '>=')
  {
    if (thresh > a)
    {
      a = thresh;
    }
  }
  else if (effectiveOp === '==')
  {
    return thresh >= a && thresh <= b ? [ thresh, thresh ] : null;
  }

  return a <= b ? [ a, b ] : null;
}

function pushConditionFiltered(out, lo, hi, op, thresh, negate)
{
  if (lo > hi)
  {
    return;
  }

  if (op !== null && (op === '!=' && !negate || op === '==' && negate))
  {
    if (thresh >= lo && thresh <= hi)
    {
      if (lo <= thresh - 1n)
      {
        out.push([ lo, thresh - 1n ]);
      }
      if (thresh + 1n <= hi)
      {
        out.push([ thresh + 1n, hi ]);
      }
    }
    else
    {
      out.push([ lo, hi ]);
    }
    return;
  }

  const clipped = intersect(lo, hi, op, thresh, negate);
  if (clipped !== null)
  {
    out.push(clipped);
  }
}

function mergeIntervals(intervals)
{
  if (intervals.length === 0)
  {
    return [];
  }

  intervals.sort((a, b) =>
  {
    if (a[0] !== b[0])
    {
      return a[0] < b[0] ? -1 : 1;
    }
    if (a[1] !== b[1])
    {
      return a[1] < b[1] ? -1 : 1;
    }
    return 0;
  });

  const merged = [ intervals[0] ];
  for (let i = 1; i < intervals.length; i += 1)
  {
    const prev = merged[merged.length - 1];
    const curr = intervals[i];
    if (curr[0] <= prev[1] + 1n)
    {
      if (curr[1] > prev[1])
      {
        prev[1] = curr[1];
      }
    }
    else
    {
      merged.push(curr);
    }
  }

  return merged;
}

function countValidInitialValues(rules, target)
{
  const t = BigInt(target);
  let intervals = [ [ t, t ] ];

  for (let i = rules.length - 1; i >= 0; i -= 1)
  {
    const { k, kind, op, thresh } = rules[i];
    const next = [];

    for (const [ lo, hi ] of intervals)
    {
      const trueLo = kind === 'add' ? lo - k : k - hi;
      const trueHi = kind === 'add' ? hi - k : k - lo;
      pushConditionFiltered(next, trueLo, trueHi, op, thresh, false);

      if (op !== null)
      {
        pushConditionFiltered(next, lo, hi, op, thresh, true);
      }
    }

    intervals = mergeIntervals(next);
    if (intervals.length === 0)
    {
      break;
    }
  }

  let total = 0n;
  for (const [ lo, hi ] of intervals)
  {
    total += hi - lo + 1n;
  }

  return total;
}

export default function gemini(fileName)
{
  const rules = parseRules(fileName);
  const totalCount = countValidInitialValues(rules, 2026);

  return totalCount;
}
