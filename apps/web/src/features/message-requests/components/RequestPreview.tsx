import { intl, t } from '@discord-react/intl';
import { renderMessageMarkdown, Text } from 'discord-mana';
import clsx from 'clsx';
import type { RequestPreview as Preview } from '@/features/message-requests/hooks/useRequestPreview';
import styles from './RequestPreview.module.css';

/** What's said in place of the message. */
const getReplacement = ({ message, hasFailed, isBlocked, isIgnored }: Preview) => {
  if (hasFailed) {
    return t.MESSAGE_REQUESTS_ERROR_LOADING_PREVIEW;
  }

  if (message === null) {
    return t.MESSAGE_REQUESTS_DELETED_MESSAGE;
  }

  if (isBlocked) {
    return t.MESSAGE_REQUESTS_BLOCKED_MESSAGE;
  }

  if (isIgnored) {
    return t.MESSAGE_REQUESTS_IGNORED_MESSAGE;
  }

  return message && !message.content ? t.REPLY_QUOTE_NO_TEXT_CONTENT : null;
};

/** One line of the message. */
export const RequestPreview = (preview: Preview) => {
  const { message } = preview;
  const replacement = getReplacement(preview);

  if (!replacement && !message) {
    return null;
  }

  return (
    <Text
      className={clsx(styles.message, replacement && styles.replacement)}
      variant="body-sm/normal"
      color={replacement ? 'text-muted' : 'none'}
    >
      {replacement
        ? intl.string(replacement)
        : renderMessageMarkdown(message!.content, {
            kind: 'reply-preview',
            messageId: message!.id,
            channelId: message!.channel_id,
          })}
    </Text>
  );
};
