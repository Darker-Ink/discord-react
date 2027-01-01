/** Props and fields that end up on the screen or in a screen reader. */
const SHOWN = new Set([
  'aria-description',
  'aria-label',
  'aria-placeholder',
  'aria-roledescription',
  'aria-valuetext',
  'alt',
  'badgeText',
  'body',
  'buttonText',
  'cancelText',
  'confirmText',
  'description',
  'error',
  'errorMessage',
  'heading',
  'helperText',
  'hint',
  'label',
  'message',
  'note',
  'placeholder',
  'submitText',
  'subtext',
  'subtitle',
  'text',
  'title',
  'tooltip',
]);

/** Names like these with something in front, such as `innerAriaLabel`. */
const SHOWN_ENDING = /(?:Description|Heading|Label|Placeholder|Subtitle|Text|Title|Tooltip)$/;

const isShown = (name) => SHOWN.has(name) || SHOWN_ENDING.test(name ?? '');

const hasWords = (text) => /\p{L}{2}/u.test(text);

/** `variant="text"` and ids look like text, but they're in lower case without spaces. */
const isSentence = (text) => hasWords(text) && (/^\p{Lu}/u.test(text.trim()) || text.trim().includes(' '));

const getName = ({ type, name, value }) => (type === 'Literal' ? value : typeof name === 'string' ? name : null);

/** No text in the code: it has to come from `@discord-react/intl`. */
export const noHardcodedText = {
  meta: {
    type: 'problem',
    messages: { hardcoded: 'Use a message, like intl.string(t.LOGIN). `pnpm messages find` looks for one.' },
    schema: [],
  },

  create: (context) => {
    const report = (node) => context.report({ node, messageId: 'hardcoded' });

    const check = (node) => {
      switch (node?.type) {
        case 'Literal':
          return typeof node.value === 'string' && isSentence(node.value) && report(node);

        case 'TemplateLiteral':
          return node.quasis.some(({ value }) => hasWords(value.raw)) && report(node);

        case 'JSXExpressionContainer':
          return check(node.expression);

        case 'LogicalExpression':
          return [node.left, node.right].forEach(check);

        case 'ConditionalExpression':
          return [node.consequent, node.alternate].forEach(check);

        default:
          return undefined;
      }
    };

    return {
      JSXText: (node) => hasWords(node.value) && report(node),

      JSXAttribute: ({ name, value }) => isShown(getName(name)) && check(value),

      'JSXElement > JSXExpressionContainer': check,
      'JSXFragment > JSXExpressionContainer': check,

      AssignmentPattern: ({ left, right }) => isShown(getName(left)) && check(right),

      Property: ({ key, value, computed }) => !computed && isShown(getName(key)) && check(value),
    };
  },
};
