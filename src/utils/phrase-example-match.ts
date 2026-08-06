const IRREGULAR_FORMS: Record<string, string[]> = {
  bring: ['brought'],
  break: ['broke', 'broken'],
  come: ['came'],
  drink: ['drank', 'drunk'],
  eat: ['ate', 'eaten'],
  fall: ['fell', 'fallen'],
  fight: ['fought'],
  find: ['found'],
  get: ['got', 'gotten'],
  give: ['gave', 'given'],
  go: ['went', 'gone'],
  grow: ['grew', 'grown'],
  hang: ['hung'],
  hold: ['held'],
  make: ['made'],
  pay: ['paid'],
  ring: ['rang', 'rung'],
  run: ['ran'],
  sell: ['sold'],
  sit: ['sat'],
  take: ['took', 'taken'],
  think: ['thought'],
  throw: ['threw', 'thrown'],
  write: ['wrote', 'written'],
};

export interface PhraseMatch {
  start: number;
  end: number;
}

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function regularForms(verb: string): string[] {
  const forms = [verb];

  if (verb.endsWith('e')) {
    forms.push(`${verb}s`, `${verb}d`, `${verb.slice(0, -1)}ing`);
  } else if (/[^aeiou]y$/.test(verb)) {
    forms.push(`${verb.slice(0, -1)}ies`, `${verb.slice(0, -1)}ied`, `${verb}ing`);
  } else {
    forms.push(`${verb}s`, `${verb}ed`, `${verb}ing`);
  }

  return forms;
}

export function findPhraseExampleMatch(phrase: string, example: string): PhraseMatch | null {
  const tokens = phrase
    .replace(/\([^)]*\)/g, ' ')
    .replace(/\bsb\./gi, ' ')
    .replace(/\.{2,}|\u2026/g, ' ')
    .trim()
    .split(/\s+/)
    .filter(Boolean);

  if (tokens.length < 2) return null;

  const verb = tokens[0].toLowerCase();
  const verbForms = [...new Set([...regularForms(verb), ...(IRREGULAR_FORMS[verb] ?? [])])]
    .sort((left, right) => right.length - left.length)
    .map(escapeRegExp)
    .join('|');
  const gap = String.raw`(?:\s+[A-Za-z]+(?:['\u2019][A-Za-z]+)*[.,;:!?]?){0,5}?\s+`;
  const remainingTokens = tokens.slice(1).map((token) =>
    token.split('/').map(escapeRegExp).join('|'),
  );
  const pattern = remainingTokens.reduce(
    (result, token) => String.raw`${result}${gap}(?:${token})\b`,
    String.raw`\b(?:${verbForms})\b`,
  );
  const match = new RegExp(pattern, 'i').exec(example);

  return match?.index === undefined
    ? null
    : { start: match.index, end: match.index + match[0].length };
}
