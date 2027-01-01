import katex from 'katex';

/** What's left for all formulas of a file. */
export interface MathBudget {
  formulas: number;
  characters: number;
  elements: number;
  milliseconds: number;
}

export const createMathBudget = (): MathBudget => ({
  formulas: 128,
  characters: 16_384,
  elements: 50_000,
  milliseconds: 250,
});

const MAX_LENGTH = 2048;
const MAX_BRACES = 64;
const MAX_ELEMENTS = 10_000;
const MAX_DEPTH = 256;

/** They change how the rest is read, or write to the console. */
const FORBIDDEN = [
  'def',
  'gdef',
  'edef',
  'xdef',
  'global',
  'long',
  'let',
  'futurelet',
  'newcommand',
  'renewcommand',
  'providecommand',
  'show',
  'message',
  'errmessage',
];

const MACROS = Object.fromEntries(
  FORBIDDEN.map((name) => [
    `\\${name}`,
    () => {
      throw new katex.ParseError(`\\${name} is disabled`);
    },
  ]),
);

const hasTooManyBraces = (formula: string) => {
  let depth = 0;

  return [...formula].some((character) => {
    if (character === '{') {
      depth += 1;
    } else if (character === '}') {
      depth = Math.max(0, depth - 1);
    }

    return depth > MAX_BRACES;
  });
};

/** The number of elements, or null when there are too many or they're too deep in each other. */
const countElements = (html: string, max: number) => {
  let count = 0;
  let depth = 0;

  for (const [tag] of html.matchAll(/<[^>]*>/g)) {
    if (tag.startsWith('</')) {
      depth -= 1;
      continue;
    }

    count += 1;

    if (count > max || depth + 1 > MAX_DEPTH) {
      return null;
    }

    if (!tag.endsWith('/>')) {
      depth += 1;
    }
  }

  return count;
};

const render = (formula: string, isDisplay: boolean) => {
  return katex.renderToString(formula, {
    displayMode: isDisplay,
    throwOnError: false,
    trust: false,
    strict: 'error',
    output: 'htmlAndMathml',
    maxSize: 20,
    maxExpand: 1000,
    macros: { ...MACROS },
  });
};

/** The HTML of a formula. Undefined when it has a mistake or takes too much, and then its source is shown. */
export const renderMath = (formula: string, isDisplay: boolean, budget: MathBudget) => {
  const isOver = budget.formulas <= 0 || budget.elements <= 0 || budget.milliseconds <= 0;

  if (isOver || formula.length > Math.min(MAX_LENGTH, budget.characters)) {
    return undefined;
  }

  budget.formulas -= 1;
  budget.characters -= formula.length;

  if (hasTooManyBraces(formula)) {
    return undefined;
  }

  const startedAt = performance.now();

  try {
    const html = render(formula, isDisplay);

    const count = html.includes('class="katex-error"')
      ? null
      : countElements(html, Math.min(MAX_ELEMENTS, budget.elements));

    if (count === null) {
      return undefined;
    }

    budget.elements -= count;

    return html;
  } catch {
    return undefined;
  } finally {
    budget.milliseconds -= performance.now() - startedAt;
  }
};
