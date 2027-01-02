import type { ESTree } from 'vite';
import { findBindings } from './findBindings.ts';

interface Options {
  /** What the registry knows the module by. */
  id: string;

  /** The file of the registry. */
  registry: string;

  /** Puts the names in the code, and not only how many there are. Builds have them in a file of their own. */
  hasNames: boolean;
}

const toCases = (names: string[]) => {
  return names.map((name, index) => `case ${index}:return w?${name}=v:${name};`).join('');
};

/**
 * Makes everything at the top level of a module replaceable. Who imports it sees the new value too, because imports always
 * have the current one.
 *
 *     const Row = …; const Card = memo(Row);
 *     let   Row = …;$p&&$p(0); let   Card = memo(Row);$p&&$p();
 *
 * `$p` only exists when a plugin patches something of the module. Nothing moves to another line or changes its length in
 * front of other code, so the source maps stay right.
 */
export const makePatchable = (code: string, program: ESTree.Program, { id, registry, hasNames }: Options) => {
  const { bindings, constants, lastRun } = findBindings(program);

  if (!bindings.length) {
    return null;
  }

  const names = bindings.map(({ name }) => name);

  const args = [
    JSON.stringify(id),
    `(i,w,v)=>{switch(i){${toCases(names)}}}`,
    JSON.stringify(hasNames ? names : names.length),
  ];

  const edits = [
    ...constants.map((start) => ({ start, end: start + 'const'.length, text: 'let  ' })),

    ...bindings.flatMap(({ end }, index) => (end <= lastRun ? [{ start: end, end, text: `;$p&&$p(${index});` }] : [])),
  ].sort((a, b) => a.start - b.start);

  let last = 0;
  let result = `import{register as $r}from${JSON.stringify(registry)};const $p=$r(${args.join()});`;

  for (const { start, end, text } of edits) {
    result += code.slice(last, start) + text;
    last = end;
  }

  return { code: `${result}${code.slice(last)}\n;$p&&$p();`, names };
};
