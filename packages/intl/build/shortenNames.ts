import { hashMessageKey } from '@discord/intl-loader-core';
import { parseSync, Visitor } from 'vite';

/** The package itself uses a path. */
const MODULES = ['@discord-react/intl', './messages'];

/** `t` can also be something else in a file, and what that has isn't written like this. */
const NAME = /^[A-Z\d_]+$/;

interface Access {
  start: number;
  end: number;
  name: string;
}

/** Finds `t.NAME` and `t['name']`, the last one first. */
export const findAccesses = (file: string, code: string) => {
  const accesses: Access[] = [];
  let importsMessages = false;

  const visitor = new Visitor({
    ImportDeclaration: ({ source, specifiers }) => {
      importsMessages ||= MODULES.includes(source.value) && specifiers.some(({ local }) => local.name === 't');
    },

    MemberExpression: ({ object, property, computed, start, end }) => {
      if (object.type !== 'Identifier' || object.name !== 't') {
        return;
      }

      if (!computed && property.type === 'Identifier') {
        accesses.push({ start, end, name: property.name });
      } else if (property.type === 'Literal' && typeof property.value === 'string') {
        accesses.push({ start, end, name: property.value });
      }
    },
  });

  visitor.visit(parseSync(file, code).program);

  return importsMessages ? accesses.sort((a, b) => b.start - a.start) : [];
};

/** Replaces names of messages with Discord's short ones: `t.LOGIN` becomes `t["dKhVQE"]`. */
export const shortenNames = (file: string, code: string) => {
  let result = code;

  for (const { start, end, name } of findAccesses(file, code)) {
    if (NAME.test(name)) {
      // With spaces up to the old length, what comes after it stays in place for the debugger.
      const access = `t[${JSON.stringify(hashMessageKey(name))}]`.padEnd(end - start);

      result = result.slice(0, start) + access + result.slice(end);
    }
  }

  return result;
};
