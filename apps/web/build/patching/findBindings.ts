import type { ESTree } from 'vite';

type Node = ESTree.Node;

/** Something at the top level of a module that a plugin can replace. */
export interface Binding {
  name: string;

  /** Where its declaration ends. */
  end: number;
}

interface Bindings {
  bindings: Binding[];

  /** Where each `const` of the top level starts. */
  constants: number[];

  /** Where the last code starts that runs right away, and may keep what was declared before it. 0 without any. */
  lastRun: number;
}

/** What React's refresh adds in dev mode. */
const GENERATED_RE = /^(_c\d*|_s\d*|_jsxFileName)$/;

const FUNCTIONS = new Set(['ArrowFunctionExpression', 'FunctionExpression', 'FunctionDeclaration']);

/** Apart from variables. Enums are only there before TypeScript is removed. */
const NAMED = new Set(['FunctionDeclaration', 'ClassDeclaration', 'TSEnumDeclaration']);

const isNode = (value: unknown): value is Node => typeof (value as Node | null)?.type === 'string';

const getChildren = (node: Node) => Object.values(node).flat().filter(isNode);

/** The names in `a`, `{ b: c }` and `[d = 1]`. */
const getPatternNames = (pattern: Node): string[] => {
  if (pattern.type === 'Identifier') {
    return [pattern.name];
  }

  if (pattern.type === 'Property') {
    return getPatternNames(pattern.value);
  }

  if (pattern.type === 'AssignmentPattern') {
    return getPatternNames(pattern.left);
  }

  return getChildren(pattern).flatMap(getPatternNames);
};

const getNames = (declaration: Node): string[] => {
  if (declaration.type === 'VariableDeclaration') {
    return declaration.declarations.flatMap(({ id }) => getPatternNames(id));
  }

  return NAMED.has(declaration.type) && 'id' in declaration && declaration.id?.type === 'Identifier'
    ? [declaration.id.name]
    : [];
};

/** Whether it uses a name as soon as the module runs, and not only in a function. */
const isRunning = (node: Node): boolean => {
  if (FUNCTIONS.has(node.type)) {
    return false;
  }

  if (node.type === 'VariableDeclaration') {
    return node.declarations.some(({ init }) => init && isRunning(init));
  }

  return node.type === 'Identifier' || getChildren(node).some(isRunning);
};

const getDeclaration = (statement: Node): Node | null => {
  if (statement.type === 'ImportDeclaration' || statement.type === 'ExportAllDeclaration') {
    return null;
  }

  return statement.type === 'ExportNamedDeclaration' || statement.type === 'ExportDefaultDeclaration'
    ? statement.declaration
    : statement;
};

/** Everything at the top level of a module that has a name. */
export const findBindings = ({ body }: ESTree.Program): Bindings => {
  const result: Bindings = { bindings: [], constants: [], lastRun: 0 };

  for (const statement of body) {
    const declaration = getDeclaration(statement);

    if (!declaration) {
      continue;
    }

    const names = getNames(declaration).filter((name) => !GENERATED_RE.test(name));

    result.bindings.push(...names.map((name) => ({ name, end: statement.end })));

    if (declaration.type === 'VariableDeclaration' && declaration.kind === 'const') {
      result.constants.push(declaration.start);
    }

    if (isRunning(declaration)) {
      result.lastRun = statement.start;
    }
  }

  return result;
};
