import { useRef, useSyncExternalStore, type ComponentType, type ReactNode } from 'react';
import type { Editor } from 'slate';
import { FocusRing, Popout } from '@discord-mana/components';
import {
  AngleBracketsIcon,
  BoldIcon,
  EyeIcon,
  ItalicIcon,
  QuoteIcon,
  StrikethroughIcon,
  UnderlineIcon,
  type IconProps,
} from '@discord-mana/icons';
import type { ChatInputType } from '../../chatInputTypes';
import { getActiveFormats, toggleBlockType, toggleFormat, type FormatType } from '../../core/plugins/withFormatting';
import { EditorUtils, RangeUtils } from '../../core/slateUtils';
import { useChatInputI18n } from '../../i18n/chatInputI18n';
import { EmojiButton } from './ChannelTextAreaButtons';
import styles from './StaticToolbar.module.css';

type Action = FormatType | 'blockQuote';

const ICONS: Record<Action, ComponentType<IconProps<'color'>>> = {
  bold: BoldIcon,
  italics: ItalicIcon,
  underline: UnderlineIcon,
  strikethrough: StrikethroughIcon,
  blockQuote: QuoteIcon,
  inlineCode: AngleBracketsIcon,
  spoiler: EyeIcon,
};

const getPressed = (editor: Editor | null) => {
  if (!editor?.selection) return '';

  const [start, end] = RangeUtils.edges(editor.selection);
  const formats: string[] = Object.keys(getActiveFormats(editor, start, end).before);
  const block = EditorUtils.getCurrentBlock(editor);

  return (block?.[0].type === 'blockQuote' ? [...formats, 'blockQuote'] : formats).join(' ');
};

const subscribe = (onChange: () => void) => {
  document.addEventListener('selectionchange', onChange);

  return () => document.removeEventListener('selectionchange', onChange);
};

interface StaticToolbarProps {
  type: ChatInputType;
  getEditor: () => Editor | null;
  renderEmojiPicker: (closePopout: () => void) => ReactNode;
}

/** Formats the selected text. Some inputs have it above them the whole time. */
export const StaticToolbar = ({ type, getEditor, renderEmojiPicker }: StaticToolbarProps) => {
  const text = useChatInputI18n();
  const emojiRef = useRef<HTMLDivElement>(null);
  const pressed = useSyncExternalStore(subscribe, () => getPressed(getEditor())).split(' ');

  const labels: Record<Action, string> = {
    bold: text.MARKDOWN_BOLD,
    italics: text.MARKDOWN_ITALIC,
    underline: text.MARKDOWN_UNDERLINE,
    strikethrough: text.MARKDOWN_STRIKETHROUGH,
    blockQuote: text.QUOTE,
    inlineCode: text.MARKDOWN_INLINE_CODE,
    spoiler: text.SPOILER,
  };

  const run = (action: Action) => {
    const editor = getEditor();

    if (!editor?.selection) return;
    if (action === 'blockQuote') toggleBlockType(editor, action);
    else toggleFormat(editor, action);
  };

  const renderAction = (action: Action) => {
    const Icon = ICONS[action];

    return (
      <FocusRing key={action}>
        <button
          type="button"
          className={styles.button}
          aria-label={labels[action]}
          aria-pressed={pressed.includes(action)}
          onClick={() => run(action)}
        >
          <Icon size="custom" width={20} height={20} color="currentColor" className={styles.icon} />
        </button>
      </FocusRing>
    );
  };

  return (
    <div className={styles.toolbar}>
      <div className={styles.buttons}>
        {(['bold', 'italics', 'underline', 'strikethrough'] as const).map(renderAction)}
        <div className={styles.divider} />
        {!type.markdown?.disableBlockQuotes && renderAction('blockQuote')}
        {!type.markdown?.disableInlineCode && renderAction('inlineCode')}
        {renderAction('spoiler')}
      </div>

      <Popout
        targetElementRef={emojiRef}
        position="bottom"
        align="left"
        animation={Popout.Animation.NONE}
        renderPopout={({ closePopout }) => renderEmojiPicker(closePopout)}
      >
        {({ onClick, 'aria-controls': controls }, { isShown }) => (
          <div ref={emojiRef} className={styles.emojiAnchor}>
            <EmojiButton
              className={styles.emoji}
              active={isShown}
              onClick={onClick}
              aria-label={text.CHAT_INPUT_BUTTON_INSERT_EMOJI}
              aria-controls={controls}
              focusProps={{}}
            />
          </div>
        )}
      </Popout>
    </div>
  );
};

StaticToolbar.displayName = 'StaticToolbar';
