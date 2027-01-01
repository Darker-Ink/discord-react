import { Editor, Node, Range, Transforms } from 'slate';
import type { ReactEditor } from '../../slate-react';
import type { TokenFieldToken } from './TokenField';

export interface TokenFieldOptions {
  maxLength: number;
  getTokens: (value: string) => TokenFieldToken[];
}

const NO_OPTIONS: TokenFieldOptions = { maxLength: Infinity, getTokens: () => [] };

/** The props of the field that an editor is in. */
const optionsByEditor = new WeakMap<Editor, TokenFieldOptions>();

export const setOptions = (editor: Editor, options: TokenFieldOptions) => void optionsByEditor.set(editor, options);

/** Keeps everything on one line, and deletes atomic tokens at once. */
export const withSingleLine = <Base extends Editor & ReactEditor>(editor: Base): Base => {
  const { insertText, deleteBackward, deleteForward } = editor;
  const getOptions = () => optionsByEditor.get(editor) ?? NO_OPTIONS;

  const deleteToken = (isForward: boolean) => {
    const { selection } = editor;

    if (!selection || !Range.isCollapsed(selection)) {
      return false;
    }

    const { path, offset } = selection.anchor;

    const token = getOptions()
      .getTokens(Node.string(editor))
      .find(({ start, end, isAtomic }) => {
        return isAtomic && (isForward ? offset >= start && offset < end : offset > start && offset <= end);
      });

    if (token) {
      Transforms.delete(editor, {
        at: { anchor: { path, offset: token.start }, focus: { path, offset: token.end } },
      });
    }

    return token !== undefined;
  };

  editor.insertBreak = () => {};
  editor.insertSoftBreak = () => {};

  editor.deleteBackward = (unit) => {
    if (!deleteToken(false)) {
      deleteBackward(unit);
    }
  };

  editor.deleteForward = (unit) => {
    if (!deleteToken(true)) {
      deleteForward(unit);
    }
  };

  editor.insertText = (text) => {
    const selected = editor.selection ? Editor.string(editor, editor.selection).length : 0;
    const room = getOptions().maxLength - (Node.string(editor).length - selected);

    if (room > 0) {
      insertText(text.replaceAll('\n', '').slice(0, room));
    }
  };

  editor.insertData = (data) => {
    const text = data.getData('text/plain');

    if (text) {
      editor.insertText(text);
    }
  };

  return editor;
};
