import { ErrorCode } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { useState } from 'react';
import type { APIGuild } from 'discord-api-types/v10';
import {
  Button,
  ButtonGroup,
  GuildIcon,
  GuildIconSizes,
  Heading,
  LegacyModalFooter,
  LegacyModalHeader,
  ModalContent,
  ModalRoot,
  SearchableSelect,
  Stack,
  Text,
  type ModalRenderProps,
} from 'discord-mana';
import { UserError, useSubmit } from '@/features/modals';
import { ChannelIcon } from '@/shared/components/ChannelIcon';
import type { ChannelSummary } from '@/shared/lib/channels';
import { client } from '@/shared/lib/client';
import styles from './FollowChannelModal.module.css';

type GuildName = Pick<APIGuild, 'id' | 'name' | 'icon'>;

export interface FollowDestination {
  guild: GuildName;

  /** Text and announcement channels they can manage webhooks in. */
  channels: ChannelSummary[];
}

interface FollowChannelModalProps extends ModalRenderProps {
  channel: ChannelSummary;
  guild: GuildName;
  destinations: FollowDestination[];

  /** Where the last followed channel went. */
  lastDestination?: { guildId: string; channelId: string };

  onFollowed?: () => void;
}

const LABEL_ID = 'follow-channel-title';

const getDefaultChannelId = ({ channels }: FollowDestination) => {
  return (channels.find(({ name }) => name === 'general') ?? channels[0])?.id ?? null;
};

const toFollowError = (error: unknown) => {
  const hasTooManyWebhooks = error instanceof Object && 'code' in error && error.code === ErrorCode.TooManyWebhooks;

  return new UserError(
    hasTooManyWebhooks ? intl.string(t.FOLLOW_MODAL_TOO_MANY_WEBHOOKS) : intl.string(t.FOLLOW_MODAL_FAIL),
  );
};

/** Sends an announcement channel's posts to a channel in another server. */
export const FollowChannelModal = ({
  channel,
  guild,
  destinations,
  lastDestination,
  onFollowed,
  transitionState,
  onClose,
}: FollowChannelModalProps) => {
  const [guildId, setGuildId] = useState(lastDestination?.guildId ?? null);
  const [channelId, setChannelId] = useState(lastDestination?.channelId ?? null);
  const destination = destinations.find((option) => option.guild.id === guildId);
  const canFollow = destinations.length > 0;

  const follow = async () => {
    if (!channelId) {
      return;
    }

    try {
      await client.channels.follow(channel.id, channelId);
    } catch (error) {
      throw toFollowError(error);
    }

    onFollowed?.();
  };

  const { submit, isPending, error } = useSubmit(follow, onClose);

  const selectGuild = (nextId: unknown) => {
    const next = destinations.find((option) => option.guild.id === nextId);

    if (next && next !== destination) {
      setGuildId(next.guild.id);
      setChannelId(getDefaultChannelId(next));
    }
  };

  return (
    <ModalRoot className={styles.modal} transitionState={transitionState} aria-labelledby={LABEL_ID}>
      <LegacyModalHeader className={styles.header}>
        <GuildIcon guild={guild} size={GuildIconSizes.LARGE} />

        <div className={styles.channel}>
          <div className={styles.channelName}>
            <ChannelIcon className={styles.channelIcon} channel={channel} size="custom" width={20} height={20} />

            <Text variant="body-md/medium" lineClamp={1}>
              {channel.name}
            </Text>
          </div>
        </div>
      </LegacyModalHeader>

      <ModalContent className={styles.content}>
        <Stack className={styles.intro} gap={8} align="center">
          <Heading id={LABEL_ID} variant="heading-lg/semibold">
            {intl.string(t.FOLLOW_MODAL_TITLE)}
          </Heading>

          <Text variant="body-sm/normal" color="text-muted">
            {intl.string(t.FOLLOW_MODAL_BODY)}
          </Text>

          {channel.nsfw && (
            <Text variant="body-sm/normal" color="text-feedback-critical">
              {intl.string(t.FOLLOW_MODAL_WARNING)}
            </Text>
          )}
        </Stack>

        <Stack gap={16}>
          <SearchableSelect
            label={intl.string(t.FORM_LABEL_SEND_TO)}
            selectionMode="single"
            disabled={!canFollow}
            value={guildId}
            onSelectionChange={selectGuild}
            options={destinations.map((option) => ({
              id: option.guild.id,
              value: option.guild.id,
              label: option.guild.name,
              leading: <GuildIcon guild={option.guild} size={GuildIconSizes.MINI} />,
            }))}
          />

          <SearchableSelect
            label={intl.string(t.FORM_LABEL_SELECT_CHANNEL)}
            selectionMode="single"
            disabled={!destination}
            value={channelId}
            onSelectionChange={(nextId: unknown) => setChannelId(nextId as string)}
            options={(destination?.channels ?? []).map((option) => ({
              id: option.id,
              value: option.id,
              label: option.name ?? '',
              leading: <ChannelIcon className={styles.optionIcon} channel={option} size="xs" />,
            }))}
          />

          <Text
            className={styles.note}
            variant="body-sm/normal"
            color={error || !canFollow ? 'text-feedback-critical' : 'text-muted'}
          >
            {error ?? (canFollow ? intl.string(t.FOLLOW_MODAL_HINT) : intl.string(t.FOLLOW_MODAL_HINT_NO_PERMS))}
          </Text>
        </Stack>
      </ModalContent>

      <LegacyModalFooter>
        <ButtonGroup direction="horizontal-reverse">
          <Button
            variant="primary"
            text={intl.string(t.FOLLOW)}
            loading={isPending}
            disabled={!destination || !channelId}
            onClick={() => void submit()}
          />

          <Button variant="secondary" text={intl.string(t.CANCEL)} onClick={onClose} />
        </ButtonGroup>
      </LegacyModalFooter>
    </ModalRoot>
  );
};
