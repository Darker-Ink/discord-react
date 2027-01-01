import { MaxLength, ChannelType, type Channel } from '@discord/core';
import { intl, t } from '@discord/i18n';
import {
  AdvancedScrollerThin,
  ChannelWelcomeContainer,
  Checkbox,
  Field,
  FieldSet,
  TextInput,
  ThreadIcon,
  ThreadLockIcon,
  type ChannelTextAreaHandle,
} from 'discord-mana';
import { useEffect, useRef, useState, type FormEvent } from 'react';
import { StarterInput, type StarterMessage } from '@/features/composer';
import { StaticMessage } from '@/features/messages/components/StaticMessage';
import { useThreadPrivacy } from '@/features/threads/hooks/useThreadPrivacy';
import { createThread } from '@/features/threads/lib/createThread';
import { suggestName } from '@/features/threads/lib/suggestName';
import { toNameLine } from '@/features/threads/lib/toNameLine';
import { useClientStore } from '@/shared/hooks/useClientStore';
import { client } from '@/shared/lib/client';
import { startTyping } from '@/shared/lib/startTyping';
import styles from './NewThread.module.css';
import { NewThreadHeader } from './NewThreadHeader';
import { StarterError } from './StarterError';

interface NewThreadProps {
  channel: Channel;

  /** The one that the thread starts from. */
  messageId?: string;
}

interface Problems {
  name?: string;
  message?: string;
}

/** The form for a new thread, next to its channel. */
export const NewThread = ({ channel, messageId }: NewThreadProps) => {
  const { id: channelId, guild_id: guildId = null } = channel;
  const inputRef = useRef<ChannelTextAreaHandle>(null);
  const [problems, setProblems] = useState<Problems>({});
  const [isCreating, setIsCreating] = useState(false);
  const { canBePublic, canBePrivate } = useThreadPrivacy(channel);

  const source = useClientStore('messages', ({ histories }) => {
    return messageId ? histories[channelId]?.messages.find(({ id }) => id === messageId) : undefined;
  });

  const { name = '', type } = useClientStore('drafts', ({ threads }) => threads[channelId]) ?? {};
  const isPrivate = !source && canBePrivate && (type === ChannelType.PrivateThread || !canBePublic);
  const suggestedName = source ? suggestName(source, guildId) : '';
  const Icon = isPrivate ? ThreadLockIcon : ThreadIcon;

  useEffect(() => inputRef.current?.focus(), [messageId]);

  const changeName = (value: string) => {
    client.drafts.saveThread(channelId, { name: toNameLine(value, false), parentMessageId: messageId });
    setProblems(({ message }) => ({ message }));

    if (value) {
      startTyping(channelId);
    } else {
      client.channels.stopTyping(channelId);
    }
  };

  const create = async (message: StarterMessage) => {
    const isEmpty = !message.content && !message.files?.length && !message.stickers?.length;
    const trimmedName = name.trim();

    const found: Problems = {
      name: !source && !trimmedName ? intl.string(t.FORM_THREAD_NAME_REQUIRED_ERROR) : undefined,

      message: isEmpty ? intl.string(t.FORM_THREAD_STARTER_MESSAGE_REQUIRED_ERROR) : undefined,
    };

    setProblems(found);

    if (isCreating || found.name || found.message) {
      return false;
    }

    setIsCreating(true);

    const { isCreated, nameError } = await createThread(channel, {
      name: trimmedName || suggestedName || intl.string(t.THREAD),
      isPrivate,
      source,
      message,
    });

    setIsCreating(false);
    setProblems({ name: nameError });

    return isCreated;
  };

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    inputRef.current?.submit();
  };

  return (
    <section className={styles.panel} aria-label={intl.string(t.CREATE_THREAD)}>
      <NewThreadHeader channelId={channelId} />

      <form className={styles.form} onSubmit={handleSubmit}>
        <AdvancedScrollerThin className={styles.scroller} fade>
          <div>
            <ChannelWelcomeContainer channelId="new-thread">
              <div className={styles.icon}>
                <Icon size="custom" width={32} height={32} color="currentColor" />
              </div>

              <FieldSet>
                <TextInput
                  label={intl.string(source ? t.THREAD_NAME_OPTIONAL : t.THREAD_NAME)}
                  placeholder={suggestedName || intl.string(t.FORM_THREAD_NAME_PLACEHOLDER)}
                  value={name}
                  maxLength={MaxLength.ChannelName}
                  error={problems.name}
                  disabled={isCreating}
                  onChange={changeName}
                  onBlur={() => name !== name.trim() && changeName(name.trim())}
                />

                {!source && canBePrivate && (
                  <Field
                    label={intl.string(t.PRIVATE_THREAD)}
                    helperText={isPrivate ? intl.string(t.FORM_THREAD_PRIVATE_THREAD_DESCRIPTION) : undefined}
                  >
                    <Checkbox
                      checked={isPrivate}
                      disabled={!canBePublic}
                      label={intl.string(t.FORM_THREAD_PRIVATE_THREAD_SECTION_LABEL)}
                      onChange={(checked) =>
                        client.drafts.saveThread(channelId, {
                          type: checked ? ChannelType.PrivateThread : ChannelType.PublicThread,
                        })
                      }
                    />
                  </Field>
                )}
              </FieldSet>
            </ChannelWelcomeContainer>

            {source && (
              <div className={styles.source}>
                <StaticMessage message={source} />
              </div>
            )}
          </div>
        </AdvancedScrollerThin>

        <div className={styles.bottom}>
          <StarterError error={problems.message} />

          <StarterInput
            channel={channel}
            hasError={problems.message !== undefined}
            inputRef={inputRef}
            onSubmit={create}
          />
        </div>
      </form>
    </section>
  );
};
