/**
 * Puts a blank line between the members of an interface, a type or an object when one of them is documented or takes up
 * several lines. In objects, only functions and calls count, so plain nested data stays together.
 */

const isMultiline = (node) => node.loc.start.line !== node.loc.end.line;

const FUNCTION_LIKE = new Set(['ArrowFunctionExpression', 'FunctionExpression', 'CallExpression']);

const isLargeProperty = (node) => isMultiline(node) && FUNCTION_LIKE.has(node.value?.type);

export const blankLinesBetweenMembers = {
  meta: {
    type: 'layout',
    fixable: 'whitespace',
    schema: [],
    messages: { missing: 'Expected a blank line before this member.' },
  },

  create: ({ sourceCode, report }) => {
    /** The member itself, or the first comment above it. */
    const getStart = (member, previous) =>
      sourceCode.getCommentsBefore(member).find((comment) => comment.loc.start.line > previous.loc.end.line) ?? member;

    const isDocumented = (member) => sourceCode.getCommentsBefore(member).some(({ type }) => type === 'Block');

    const check = (members, isLarge) => {
      members.slice(1).forEach((member, index) => {
        const previous = members[index];
        const start = getStart(member, previous);
        const needsBlankLine = [previous, member].some((node) => isLarge(node) || isDocumented(node));

        if (!needsBlankLine || start.loc.start.line - previous.loc.end.line > 1) {
          return;
        }

        report({
          node: member,
          messageId: 'missing',
          fix: (fixer) => fixer.insertTextBefore(start, '\n'),
        });
      });
    };

    return {
      TSInterfaceBody: ({ body }) => check(body, isMultiline),
      TSTypeLiteral: ({ members }) => check(members, isMultiline),
      ObjectExpression: ({ properties }) => check(properties, isLargeProperty),
    };
  },
};
