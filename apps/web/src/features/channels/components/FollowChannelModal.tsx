import { useState, type FormEvent } from 'react';
import { ChannelType, RESTJSONErrorCodes, type APIGuild } from 'discord-api-types/v10';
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
import { ChannelPicker } from '@/shared/components/ChannelPicker';
import type { ChannelSummary } from '@/shared/lib/channels';
import { followChannel } from '@/features/channels/lib/actions';
import styles from './FollowChannelModal.module.css';

type GuildName = Pick<APIGuild, 'id' | 'name' | 'icon'>;

export interface FollowDestination {
  guild: GuildName;

  /** Text and announcement channels they can manage webhooks in, with the categories. */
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
  const selectable = channels.filter(({ type }) => type !== ChannelType.GuildCategory);

  return (selectable.find(({ name }) => name === 'general') ?? selectable[0])?.id ?? null;
};

const toFollowError = (error: unknown) => {
  const hasTooManyWebhooks =
    error instanceof Object && 'code' in error && error.code === RESTJSONErrorCodes.MaximumNumberOfWebhooksReached;

  return new UserError(
    hasTooManyWebhooks
      ? 'The selected channel has too many webhooks. Please remove a webhook or select another channel.'
      : 'Failed to follow the channel, please try again.',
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
      await followChannel(channel.id, channelId);
    } catch (error) {
      throw toFollowError(error);
    }

    onFollowed?.();
  };

  const { submit, isPending, error } = useSubmit(follow, onClose);

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    event.stopPropagation();
    void submit();
  };

  const selectGuild = (nextId: unknown) => {
    const next = destinations.find((option) => option.guild.id === nextId);

    if (next && next !== destination) {
      setGuildId(next.guild.id);
      setChannelId(getDefaultChannelId(next));
    }
  };

  return (
    <ModalRoot transitionState={transitionState} aria-labelledby={LABEL_ID}>
      <form onSubmit={handleSubmit}>
        <LegacyModalHeader className={styles.header} separator={false}>
          <GuildIcon guild={guild} size={GuildIconSizes.LARGE} />

          <div className={styles.channel}>
            <ChannelIcon className={styles.channelIcon} channel={channel} size="refresh_sm" />

            <Text variant="body-md/medium" lineClamp={1}>
              {channel.name}
            </Text>
          </div>
        </LegacyModalHeader>

        <ModalContent className={styles.content}>
          <Stack className={styles.intro} gap={8}>
            <Heading id={LABEL_ID} variant="heading-lg/semibold">
              Add this channel's updates to your server!
            </Heading>

            <Text variant="body-sm/normal" color="text-muted">
              Select where you want these updates to go. You can remove this at any time in Server Settings &gt;
              Integrations &gt; Channels Followed.
            </Text>

            {channel.nsfw && (
              <Text variant="body-sm/normal" color="text-feedback-critical">
                Note: This is an age-restricted channel.
              </Text>
            )}
          </Stack>

          <Stack gap={16}>
            <SearchableSelect
              label="Send to"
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

            <ChannelPicker
              label="Select channel"
              disabled={!destination}
              channels={destination?.channels ?? []}
              value={channelId}
              onChange={setChannelId}
            />

            <Text
              className={styles.note}
              variant="body-sm/normal"
              color={error || !canFollow ? 'text-feedback-critical' : 'text-muted'}
              role={error ? 'alert' : undefined}
            >
              {error ??
                (canFollow
                  ? 'Only servers and channels you have webhook permissions in are shown.'
                  : "Uh oh, you don't have webhook permissions in any server you're in. Ask your server admin to give you the permission or ask them to come follow themselves!")}
            </Text>
          </Stack>
        </ModalContent>

        <LegacyModalFooter>
          <ButtonGroup direction="horizontal-reverse">
            <Button
              type="submit"
              variant="primary"
              text="Follow"
              loading={isPending}
              disabled={!destination || !channelId}
            />

            <Button type="button" variant="secondary" text="Cancel" onClick={onClose} />
          </ButtonGroup>
        </LegacyModalFooter>
      </form>
    </ModalRoot>
  );
};
