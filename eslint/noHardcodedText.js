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
const SHOWN_ENDING = /(?:Description|Heading|Label|Message|Placeholder|Subtitle|Text|Title|Tooltip)$/;

/** Functions that give text, such as `getLabel` and `describeError`. */
const GIVES_TEXT =
  /^(?:describe|explain)[A-Z]|^(?:get|create|format)\w*(?:Description|Label|Placeholder|Subtitle|Text|Title|Tooltip)$/;

/** Nobody reads these, or only developers do. `location` is where a request to Discord came from. */
const NOT_SHOWN = new Set([
  'accept',
  'autoComplete',
  'className',
  'd',
  'key',
  'location',
  'rel',
  'rootMargin',
  'style',
]);

/** Calls where text is a selector or a date's format, or for developers. */
const TECHNICAL_CALL =
  /^(?:console|cn|clsx|matches|closest|matchMedia|createContext|formatDate|querySelector(?:All)?)$/;

/** The same in every language, or only for Discord's server. */
const FIXED = new Set(['Mac OS', 'Mac OS X', 'Add Friend', 'Custom Status', 'Join Guild']);

/** These only have something else in them. */
const WRAPPERS = new Set(['JSXExpressionContainer', 'TSAsExpression', 'TSSatisfiesExpression']);

const isShown = (name) => SHOWN.has(name) || SHOWN_ENDING.test(name ?? '');

const hasWords = (text) => /\p{L}{2}/u.test(text);

/** `variant="text"` and ids look like text, but they're in lower case without spaces. */
const isSentence = (text) => hasWords(text) && (/^\p{Lu}/u.test(text.trim()) || text.trim().includes(' '));

/** A capital letter and more words after it, so it's text wherever it is. */
const isProse = (text) => /^\p{Lu}[\p{L}’']*,? .*\p{L}{2}/su.test(text.trim()) && !FIXED.has(text.trim());

const getName = (node) => {
  if (node?.type === 'Literal') {
    return node.value;
  }

  return typeof node?.name === 'string' ? node.name : null;
};

/** The name of what's called: `log` for both `log()` and `console.log()`. */
const getCallNames = ({ callee }) =>
  callee.type === 'MemberExpression' ? [getName(callee.object), getName(callee.property)] : [getName(callee)];

const isFunction = ({ type }) => type === 'ArrowFunctionExpression' || type === 'FunctionExpression';

/** Where the search for what's around a text ends. */
const OUTER = new Set(['ArrowFunctionExpression', 'ExpressionStatement', 'ReturnStatement', 'VariableDeclaration']);

const TECHNICAL = new Set(['ImportDeclaration', 'TSLiteralType']);

/** Other things that are made with `new` have text for developers, like `Error`. */
const SHOWN_CLASSES = new Set(['FormError', 'Notification', 'UserError']);

const isTechnicalIn = (parent, child) => {
  switch (parent.type) {
    case 'SwitchCase':
      return parent.test === child;

    case 'BinaryExpression':
      // The others compare it with something.
      return parent.operator !== '+';

    case 'NewExpression':
      return !SHOWN_CLASSES.has(getName(parent.callee));

    case 'CallExpression':
      // `super` is for errors, like the text in `new Error`.
      return parent.callee.type === 'Super' || getCallNames(parent).some((name) => TECHNICAL_CALL.test(name ?? ''));

    case 'Property':
      return parent.key === child || NOT_SHOWN.has(getName(parent.key));

    case 'JSXAttribute':
      return NOT_SHOWN.has(getName(parent.name));

    default:
      return TECHNICAL.has(parent.type);
  }
};

/** Inside of something where text isn't for people, like an error for developers or a type. */
const isTechnical = (node) => {
  for (let child = node, { parent } = node; parent && !OUTER.has(parent.type); child = parent, { parent } = parent) {
    if (isTechnicalIn(parent, child)) {
      return true;
    }
  }

  return false;
};

const isInFunction = (node) => {
  for (let { parent } = node; parent; parent = parent.parent) {
    if (isFunction(parent)) {
      return true;
    }
  }

  return false;
};

/** No text in the code: it has to come from `@discord/i18n`. */
export const noHardcodedText = {
  meta: {
    type: 'problem',
    messages: {
      hardcoded: 'Use a message, like intl.string(t.LOGIN). `pnpm messages find` looks for one.',
      locale: 'This follows the language of the device. Use intl.data, or intl.currentLocale as the locale.',
      tooEarly: 'This stays in the first language. Keep the message here, and make the text inside of a function.',
    },
    schema: [],
  },

  create: (context) => {
    const reported = new Set();

    const report = (node, messageId = 'hardcoded') => {
      if (!reported.has(node)) {
        reported.add(node);
        context.report({ node, messageId });
      }
    };

    /** For places that are always shown. */
    const check = (node) => {
      switch (node?.type) {
        case 'Literal':
          return typeof node.value === 'string' && isSentence(node.value) && report(node);

        case 'TemplateLiteral':
          return node.quasis.some(({ value }) => hasWords(value.raw)) && report(node);

        case 'LogicalExpression':
          return [node.left, node.right].forEach(check);

        case 'ConditionalExpression':
          return [node.consequent, node.alternate].forEach(check);

        default:
          // `{text}` in JSX, or `text as Type`.
          return WRAPPERS.has(node?.type) && check(node.expression);
      }
    };

    /** For places that can have anything. */
    const checkProse = (node, text) => isProse(text) && !isTechnical(node) && report(node);

    /** What the functions around here are called, from the outside in. */
    const functionNames = [];

    const enterFunction = (node) => {
      const { parent } = node;

      const name = getName(
        parent.type === 'VariableDeclarator' ? parent.id : parent.type === 'Property' ? parent.key : null,
      );

      functionNames.push(name);

      if (node.body.type !== 'BlockStatement' && (isShown(name) || GIVES_TEXT.test(name ?? ''))) {
        check(node.body);
      }
    };

    const leaveFunction = () => functionNames.pop();

    return {
      JSXText: (node) => hasWords(node.value) && report(node),

      JSXAttribute: ({ name, value }) => isShown(getName(name)) && check(value),

      'JSXElement > JSXExpressionContainer': check,
      'JSXFragment > JSXExpressionContainer': check,

      AssignmentPattern: ({ left, right }) => isShown(getName(left)) && check(right),

      Property: ({ key, value, computed }) => !computed && isShown(getName(key)) && check(value),

      VariableDeclarator: ({ id, init }) => isShown(getName(id)) && check(init),

      ArrowFunctionExpression: enterFunction,
      'ArrowFunctionExpression:exit': leaveFunction,
      FunctionExpression: enterFunction,
      'FunctionExpression:exit': leaveFunction,

      ReturnStatement: ({ argument }) => {
        const name = functionNames.at(-1) ?? '';

        return (isShown(name) || GIVES_TEXT.test(name)) && check(argument);
      },

      Literal: (node) => typeof node.value === 'string' && checkProse(node, node.value),

      TemplateLiteral: (node) => checkProse(node, node.quasis.map(({ value }) => value.raw).join('0')),

      CallExpression: (node) => {
        const [object, method] = getCallNames(node);

        if (/^toLocale(?:Date|Time)?String$/.test(method ?? '') && node.arguments.length === 0) {
          report(node, 'locale');
        }

        if ((object === 'intl' || object === 'helpArticle') && !isInFunction(node)) {
          report(node, 'tooEarly');
        }
      },
    };
  },
};
