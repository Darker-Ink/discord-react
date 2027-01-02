import { getMessageLimit, type Channel, type Sticker, type UsedCommand } from '@discord/core';
import {
  AccessibilityPreferencesContext,
  ApplicationCommandInputType,
  ChannelTextArea,
  SetKeyboardModeContext,
  type ChannelTextAreaHandle,
  type MessageUploadsHandle,
  type SubmitCommand,
} from 'discord-mana';
import { useContext, useEffect, useMemo, useRef, type ClipboardEvent, type KeyboardEvent } from 'react';
import { AppLauncher } from '@/features/app-launcher';
import {
  createCommandResolvers,
  recallCommand,
  runCommand,
  USED_COMMAND_FORMAT,
  useCommandFinds,
  useCommands,
} from '@/features/commands';
import { useCanCreateThreads } from '@/features/threads/hooks/useThreadPrivacy';
import { useAttachedSticker } from '@/features/composer/hooks/useAttachedSticker';
import { useCanUpload } from '@/features/composer/hooks/useCanUpload';
import { useContentWarning } from '@/features/composer/hooks/useContentWarning';
import { useComposerFocus } from '@/features/composer/hooks/useComposerFocus';
import { useDraft } from '@/features/composer/hooks/useDraft';
import { useEditorResolvers } from '@/features/composer/hooks/useEditorResolvers';
import { useExpressionPickers } from '@/features/composer/hooks/useExpressionPickers';
import { usePendingReply } from '@/features/composer/hooks/usePendingReply';
import { useShownButtons } from '@/features/composer/hooks/useShownButtons';
import { useIsSlowModeImmune } from '@/features/composer/hooks/useSlowMode';
import { useHasUploads } from '@/features/composer/hooks/useUploads';
import { explainTooLong, findSendProblem, type SendProblem } from '@/features/composer/lib/checkMessage';
import { getContentWarning } from '@/features/composer/lib/contentWarnings';
import { removeSticker, stopReply } from '@/features/composer/lib/composerStore';
import { editLastMessage } from '@/features/composer/lib/editLastMessage';
import { focusMessages } from '@/features/composer/lib/focusMessages';
import { getPlaceholder } from '@/features/composer/lib/getPlaceholder';
import { MESSAGE_INPUT, PANEL_INPUT } from '@/features/composer/lib/inputType';
import { offerPostMedia } from '@/features/composer/lib/offerPostMedia';
import { focusOtherEditor, registerEditor } from '@/features/composer/lib/openEditors';
import { recordSentEmojis } from '@/features/composer/lib/recordSentEmojis';
import { runTextCommand } from '@/features/composer/lib/textCommands';
import { addUploads, explainUploadProblem, getOutgoingFiles } from '@/features/composer/lib/uploads';
import { TaskBar } from '@/features/server-guide/components/tasks/TaskBar';
import { messageModals } from '@/features/message-modals';
import { useIsPost } from '@/shared/hooks/useIsPost';
import { useChannelName } from '@/shared/hooks/useChannelName';
import { useEmojiPicker } from '@/shared/hooks/useEmojiPicker';
import { useCurrentUser } from '@/shared/hooks/useEntities';
import { client } from '@/shared/lib/client';
import { shakeApp } from '@/shared/lib/shakeApp';
import { startTyping } from '@/shared/lib/startTyping';
import { AttachedSticker } from './AttachedSticker';
import { AttachMenu } from './AttachMenu';
import styles from './MessageInput.module.css';
import { ReplyBar } from './ReplyBar';
import { Uploads } from './Uploads';

/** Keeps the text and the focus. */
const KEEP_TYPING = { shouldClear: false, shouldRefocus: true };

/** Nobody is told that the user types one of these. The second is a reaction to the last message. */
const IS_COMMAND = /^\/|^\+(?!\w+):?(?!:)(\w+)?:?$/;

interface MessageInputProps {
  channel: Channel;
  isInPanel?: boolean;
  isDisabled: boolean;

  /** It's disabled because the user has to join the server first. */
  isForMembers?: boolean;

  /** The user tried to send something while slow mode doesn't allow it. */
  onTooEarly: () => void;
}

export const MessageInput = ({ channel, isInPanel, isDisabled, isForMembers, onTooEarly }: MessageInputProps) => {
  const { id } = channel;
  const containerRef = useRef<HTMLDivElement>(null);
  const editorRef = useRef<ChannelTextAreaHandle>(null);
  const uploadsRef = useRef<MessageUploadsHandle>(null);
  const [draft, setDraft] = useDraft(id);
  const { keyboardModeEnabled } = useContext(AccessibilityPreferencesContext);
  const setKeyboardMode = useContext(SetKeyboardModeContext);
  const reply = usePendingReply(id);
  const hasFiles = useHasUploads(id);
  const sticker = useAttachedSticker(id);
  const limit = getMessageLimit(useCurrentUser());
  const canUpload = useCanUpload(channel);
  const isImmune = useIsSlowModeImmune(id);
  const emojiPicker = useEmojiPicker(channel);
  const editorResolvers = useEditorResolvers(channel, emojiPicker.guilds);

  const commands = useCommands(channel, { text: draft, isReplying: !!reply });
  const shownButtons = useShownButtons(channel);
  const canCreateThreads = useCanCreateThreads(channel);

  // There's nothing else in it for people who can't write.
  const hasAttachMenu = !isDisabled || canCreateThreads;

  const placeholder = getPlaceholder(channel, useChannelName(channel), useIsPost(channel));

  const { askAboutWarning, warningPopout } = useContentWarning(containerRef);

  useComposerFocus(id, editorRef);

  useEffect(() => (editorRef.current ? registerEditor(id, editorRef.current) : undefined), [id]);

  const onChange = (text: string) => {
    if (text !== '' && text !== draft && !IS_COMMAND.test(text)) {
      startTyping(id);
    }

    // The focus ring is only for moving around.
    if (text !== '' && keyboardModeEnabled) {
      setKeyboardMode(false);
    }

    setDraft(text);
  };

  const explainProblem = (problem: SendProblem, content: string) => {
    switch (problem) {
      case 'too-long':
        explainTooLong({ channelId: id, content, maxLength: limit, onUploaded: () => setDraft('') });

        return false;

      case 'slow-mode':
        shakeApp();
        onTooEarly();

        return KEEP_TYPING;

      case 'too-fast':
        void messageModals.sendingTooFast.open();

        return false;

      case 'empty':
        return KEEP_TYPING;
    }
  };

  /** A GIF or a sticker, without what's in the input. */
  const sendAlone = ({ content, sticker: only }: { content: string; sticker?: Sticker }) => {
    const problem = findSendProblem(channel, { content, hasFiles: !!only, maxLength: limit, isImmune });

    if (problem) {
      explainProblem(problem, content);

      return;
    }

    client.messages.send(id, { content, reply: reply ?? undefined, stickers: only && [only] });
    stopReply(id);
  };

  const searchWithCommand = useCommandFinds(channel, ({ isInsert, ...message }) => {
    setDraft(isInsert ? message.content : '');

    if (!isInsert) {
      sendAlone(message);
    }
  });

  const resolvers = useMemo(
    () => ({ ...editorResolvers, ...createCommandResolvers(channel), searchWithCommand }),
    [editorResolvers, channel, searchWithCommand],
  );

  const pickers = useExpressionPickers({
    channel,
    editorRef,
    listId: id,
    text: draft,
    hasAttachments: hasFiles || sticker !== undefined,
    onSend: sendAlone,
  });

  const onSubmit = async (text: string, command: SubmitCommand | null) => {
    // Only what it finds can be sent.
    if (command?.command.inputType === ApplicationCommandInputType.BUILT_IN_INTEGRATION) {
      shakeApp();

      return KEEP_TYPING;
    }

    const message = command && runCommand(channel, command);

    if (command && !message) {
      return { shouldClear: true, shouldRefocus: true };
    }

    const content = message?.content ?? text.trim();

    const problem = findSendProblem(channel, {
      content,
      hasFiles: hasFiles || sticker !== undefined,
      maxLength: limit,
      isImmune,
    });

    if (problem) {
      return explainProblem(problem, content);
    }

    const warning = getContentWarning(channel, content);

    if (warning && !(await askAboutWarning(warning))) {
      return false;
    }

    if (explainUploadProblem(id)) {
      return false;
    }

    const files = getOutgoingFiles(id);

    if (!message && !sticker && !(await offerPostMedia(channel, files))) {
      return false;
    }

    if (!hasFiles && !sticker && runTextCommand(id, content, resolvers.resolveCustomEmoji)) {
      return true;
    }

    client.messages.send(id, {
      content,
      isTts: message?.isTts,
      reply: reply ?? undefined,
      files,
      stickers: sticker && [sticker],
    });

    client.channels.stopTyping(id);
    recordSentEmojis(content);
    stopReply(id);
    removeSticker(id);
    client.uploads.take(id);

    return true;
  };

  const onKeyDown = (event: KeyboardEvent) => {
    // From a button or a field inside it.
    if (event.target !== event.currentTarget) {
      return;
    }

    const hasModifier = event.shiftKey || event.altKey || event.ctrlKey || event.metaKey;

    if (event.key === 'Escape' && keyboardModeEnabled && !hasModifier) {
      event.preventDefault();
      setKeyboardMode(false);

      return;
    }

    // What it ends in the whole channel is in `readChannel`.
    if (event.key === 'Escape' && hasFiles && !hasModifier) {
      event.preventDefault();
      client.uploads.clear(id);
    }

    if (draft !== '' || hasModifier) {
      return;
    }

    if (keyboardModeEnabled && event.key === (isInPanel ? 'ArrowLeft' : 'ArrowRight')) {
      focusOtherEditor(event.currentTarget, id);
    }

    if (event.key !== 'ArrowUp') {
      return;
    }

    // With the keyboard the messages are a list to go through, and E edits one.
    if (keyboardModeEnabled) {
      event.preventDefault();

      if (hasFiles) {
        uploadsRef.current?.focusFirst();
      } else {
        focusMessages(id);
      }
    } else if (editLastMessage(id)) {
      event.preventDefault();
    }
  };

  const onPaste = ({ clipboardData }: ClipboardEvent) => {
    const used = draft === '' && clipboardData.getData(USED_COMMAND_FORMAT);

    if (used && recallCommand(id, JSON.parse(used) as UsedCommand)) {
      return true;
    }

    const files = [...clipboardData.files];

    if (files.length > 0 && canUpload) {
      addUploads(id, files);
    }

    return files.length > 0;
  };

  return (
    <div ref={containerRef} data-composer={id}>
      <ChannelTextArea
        ref={editorRef}
        className={styles.input}
        type={isInPanel ? PANEL_INPUT : MESSAGE_INPUT}
        guildId={channel.guild_id}
        channelId={id}
        value={draft}
        placeholder={placeholder}
        disabledPlaceholder={isForMembers ? placeholder : undefined}
        disabled={isDisabled}
        maxCharacterCount={limit}
        resolvers={resolvers}
        emojiPickerProps={emojiPicker}
        {...pickers}
        {...commands}
        renderAppLauncher={({ close }) => (
          <AppLauncher
            channel={channel}
            close={close}
            pick={(command, section) => editorRef.current?.setCommand(command, section)}
          />
        )}
        shownButtons={shownButtons}
        floatingBar={!isInPanel && <TaskBar channel={channel} />}
        attachedBar={reply && <ReplyBar channel={channel} {...reply} />}
        attachments={
          <>
            <Uploads ref={uploadsRef} channelId={id} />
            <AttachedSticker listId={id} />
          </>
        }
        renderAttachButton={(className) =>
          hasAttachMenu && <AttachMenu channel={channel} isDisabled={isDisabled} className={className} />
        }
        onPaste={onPaste}
        onChange={onChange}
        onSubmit={onSubmit}
        onSubmitFailure={shakeApp}
        onKeyDown={onKeyDown}
      />

      {warningPopout}
    </div>
  );
};
