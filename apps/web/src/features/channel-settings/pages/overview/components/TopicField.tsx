import { isForum, MaxLength } from '@discord/core';
import { intl, t } from '@discord/i18n';
import clsx from 'clsx';
import { ChannelTextArea, Field } from 'discord-mana';
import { useMemo } from 'react';
import { useOverview } from '@/features/channel-settings/pages/overview/hooks/useOverview';
import { FieldError } from '@/shared/components/FieldError';
import { useEmojiPicker } from '@/shared/hooks/useEmojiPicker';
import { createResolvers } from '@/shared/lib/resolvers';
import styles from './TopicField.module.css';

const keepText = () => Promise.resolve({ shouldClear: false, shouldRefocus: true });

/** The topic of a channel, or what people should know before they post in a forum. */
export const TopicField = () => {
  const { channel, guild, values, errors, canManage, change } = useOverview();
  const isGuidelines = isForum(channel);
  const maxLength = isGuidelines ? MaxLength.PostGuidelines : MaxLength.ChannelTopic;
  const emojiPicker = useEmojiPicker(channel);
  const resolvers = useMemo(() => createResolvers(guild.id), [guild.id]);

  return (
    <Field label={intl.string(isGuidelines ? t.FORM_LABEL_CHANNEL_GUIDELINES : t.FORM_LABEL_CHANNEL_TOPIC)}>
      <ChannelTextArea
        type={isGuidelines ? 'FORUM_CHANNEL_GUIDELINES' : 'CHANNEL_TOPIC'}
        className={clsx(styles.field, !canManage && styles.disabled)}
        innerClassName={clsx(styles.text, !canManage && styles.disabled)}
        characterCountClassName={styles.count}
        guildId={guild.id}
        value={values.topic}
        placeholder={intl.string(t.CHANNEL_TOPIC_EMPTY)}
        maxCharacterCount={maxLength}
        showRemainingCharsAfterCount={maxLength}
        emojiPickerProps={emojiPicker}
        resolvers={resolvers}
        error={errors.topic}
        disabled={!canManage}
        showValueWhenDisabled
        disableThemedBackground
        onChange={(topic) => change({ topic })}
        onSubmit={keepText}
      />

      <FieldError className={styles.error} error={errors.topic ?? null} />
    </Field>
  );
};
