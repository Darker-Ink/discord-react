import {
  useCallback,
  useImperativeHandle,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type AriaAttributes,
  type FocusEvent,
  type KeyboardEvent,
  type Ref,
} from 'react';
import clsx from 'clsx';
import { createEditor, Editor, Node, Range, Text, Transforms, type NodeEntry } from 'slate';
import { Editable, ReactEditor, Slate, withReact, type RenderLeafProps } from '../../slate-react';
import { setOptions, withSingleLine } from './withSingleLine';
import styles from './TokenField.module.css';

/** A part of the text that looks different. */
export interface TokenFieldToken {
  start: number;
  end: number;
  className?: string;

  /** Deleting one letter of it deletes all of it. */
  isAtomic?: boolean;
}

export interface TokenFieldSelection {
  start: number;
  end: number;
}

export interface TokenFieldHandle {
  focus: () => void;
  blur: () => void;
  isFocused: () => boolean;

  /** Puts text in the place of another part, with the cursor behind it. */
  replace: (text: string, range?: TokenFieldSelection) => void;
}

export interface TokenFieldProps extends AriaAttributes {
  ref?: Ref<TokenFieldHandle>;
  value: string;

  /** Runs for every change of the text and of what's selected. */
  onChange: (value: string, selection: TokenFieldSelection) => void;

  getTokens: (value: string) => TokenFieldToken[];
  maxLength?: number;
  placeholder?: string;
  role?: string;
  className?: string;
  onKeyDown?: (event: KeyboardEvent<HTMLDivElement>) => void;
  onFocus?: (event: FocusEvent<HTMLDivElement>) => void;
  onBlur?: (event: FocusEvent<HTMLDivElement>) => void;
}

/** How far the cursor stays away from the edge that it scrolls to. */
const SCROLL_MARGIN = 10;

const TEXT_PATH = [0, 0];

const toPoint = (offset: number) => ({ path: TEXT_PATH, offset });

/** Slate only scrolls up and down. */
const scrollToCursor = (element: HTMLElement) => {
  const selection = element.ownerDocument.getSelection();
  const range = selection?.type === 'Caret' ? selection.getRangeAt(0) : null;
  const cursor = range && element.contains(range.commonAncestorContainer) ? range.getClientRects()[0] : null;

  if (!cursor) {
    return;
  }

  const position = cursor.left - element.getBoundingClientRect().left + element.scrollLeft;

  if (position < element.scrollLeft) {
    element.scrollLeft = position - SCROLL_MARGIN;
  } else if (position > element.scrollLeft + element.offsetWidth) {
    element.scrollLeft = position - element.offsetWidth + 3;
  }
};

const renderLeaf = ({ attributes, children, leaf }: RenderLeafProps) => (
  <span {...attributes} className={(leaf as { className?: string }).className}>
    {children}
  </span>
);

const renderPlaceholder: NonNullable<Parameters<typeof Editable>[0]['renderPlaceholder']> = ({
  attributes,
  children,
}) => (
  <span {...attributes} style={{ ...attributes.style, opacity: 1 }}>
    {children}
  </span>
);

/** One line of text in which some parts look like a tag, and can still be edited. */
export const TokenField = ({
  ref,
  value,
  onChange,
  getTokens,
  maxLength = Infinity,
  placeholder,
  className,
  ...props
}: TokenFieldProps) => {
  const [editor] = useState(() => withSingleLine(withReact(createEditor())));
  const [initialValue] = useState(() => [{ type: 'line', children: [{ text: value }] }] as never[]);

  // What was typed is on its way to `value`, so it must not be taken back.
  const emitted = useRef(value);

  useLayoutEffect(() => {
    setOptions(editor, { maxLength, getTokens });
  });

  const replace = useCallback(
    (text: string, { start, end }: TokenFieldSelection = { start: 0, end: Node.string(editor).length }) => {
      Transforms.select(editor, { anchor: toPoint(start), focus: toPoint(end) });
      Editor.withoutNormalizing(editor, () => {
        if (start !== end) {
          Transforms.delete(editor);
        }

        editor.insertText(text);
      });
    },
    [editor],
  );

  useLayoutEffect(() => {
    if (value !== emitted.current) {
      emitted.current = value;
      replace(value);
    }
  }, [value, replace]);

  useImperativeHandle(
    ref,
    () => ({
      focus: () => {
        if (!editor.selection) {
          Transforms.select(editor, Editor.end(editor, []));
        }

        ReactEditor.focus(editor);
      },

      blur: () => ReactEditor.blur(editor),
      isFocused: () => ReactEditor.isFocused(editor),
      replace,
    }),
    [editor, replace],
  );

  const handleChange = () => {
    const text = Node.string(editor);
    const [start, end] = editor.selection
      ? Range.edges(editor.selection)
      : [toPoint(text.length), toPoint(text.length)];

    emitted.current = text;
    onChange(text, { start: start.offset, end: end.offset });

    if (ReactEditor.isFocused(editor)) {
      const element = ReactEditor.toDOMNode(editor, editor);

      requestAnimationFrame(() => scrollToCursor(element));
    }
  };

  const decorate = useMemo(
    () =>
      ([node, path]: NodeEntry) => {
        if (!Text.isText(node)) {
          return [];
        }

        return getTokens(node.text).map(({ start, end, className: tokenClass }) => ({
          anchor: { path, offset: start },
          focus: { path, offset: end },
          className: tokenClass,
        }));
      },
    [getTokens],
  );

  return (
    <Slate editor={editor} value={initialValue} onChange={handleChange}>
      <Editable
        {...props}
        className={clsx(styles.editor, className)}
        style={{ whiteSpace: 'pre', wordWrap: 'normal' }}
        placeholder={placeholder}
        decorate={decorate}
        renderLeaf={renderLeaf}
        renderPlaceholder={renderPlaceholder}
        autoCorrect="off"
        spellCheck={false}
      />
    </Slate>
  );
};

TokenField.displayName = 'TokenField';
