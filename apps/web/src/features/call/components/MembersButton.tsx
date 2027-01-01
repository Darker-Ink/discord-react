import { ME, type Channel } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { GroupIcon, Popout, Text } from 'discord-mana';
import { useRef } from 'react';
import { VoiceUser } from '@/features/channel-list';
import { useClientStore } from '@/shared/hooks/useClientStore';
import { CallButton } from './CallButton';
import styles from './MembersButton.module.css';
import { HeaderPeople } from './HeaderPeople';

/** Everyone in the channel, while only people with a camera are shown. */
export const MembersButton = ({ channel }: { channel: Channel }) => {
  const buttonRef = useRef<HTMLElement>(null);
  const guildId = channel.guild_id ?? ME;
  const people = useClientStore('voiceParticipants', ({ participants }) => participants[guildId]?.[channel.id]) ?? [];

  return (
    <Popout
      targetElementRef={buttonRef}
      position="bottom"
      renderPopout={() => (
        <HeaderPeople title={intl.formatToPlainString(t.CHANNEL_CALL_MEMBERS_POPOUT_HEADER, { count: people.length })}>
          {people.map(({ state }) => (
            <VoiceUser key={state.user_id} channel={channel} guildId={guildId} state={state} />
          ))}
        </HeaderPeople>
      )}
    >
      {({ onClick }, { isShown }) => (
        <CallButton
          ref={buttonRef}
          label={intl.string(t.CHANNEL_CALL_PARTICIPANTS)}
          tooltipPosition="bottom"
          isActive={isShown}
          onClick={onClick}
        >
          <GroupIcon size="md" color="currentColor" />

          <Text className={styles.count} variant="body-md/normal" color="none" tag="span">
            {people.length}
          </Text>
        </CallButton>
      )}
    </Popout>
  );
};
