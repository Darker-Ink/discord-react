import { getStageState, type Channel, type User, type VoiceParticipant } from '@discord/core';
import { intl, t } from '@discord/i18n';
import {
  AvatarSizes,
  Clickable,
  createResolver,
  getMessageAuthor,
  IconButton,
  MicrophoneArrowRightIcon,
  NameWithRole,
  Popout,
  Text,
  Tooltip,
  XSmallIcon,
} from 'discord-mana';
import { useEffect, useRef, useState } from 'react';
import { describeMember } from '@/features/stages/lib/describeMember';
import { run } from '@/features/stages/lib/stageActions';
import { UserMenu } from '@/features/user-menu';
import { ProfilePopout } from '@/features/user-profile';
import { UserAvatar } from '@/shared/components/UserAvatar';
import { useContextMenu } from '@/shared/hooks/useContextMenu';
import { useGuild } from '@/shared/hooks/useEntities';
import { usePresence } from '@/shared/hooks/usePresence';
import { useResolvers } from '@/shared/hooks/useResolvers';
import { useVisibleUser } from '@/shared/hooks/useVisibleUser';
import { client } from '@/shared/lib/client';
import styles from './RequestRow.module.css';

/** Someone new in the list moves the others down, so it can't be clicked right away. In milliseconds. */
const CLICK_DELAY = 1000;

interface RequestRowProps {
  person: VoiceParticipant;
  channel: Channel;
}

const Answers = ({ person, channel }: RequestRowProps) => {
  const [isNew, setNew] = useState(true);
  const isInvited = getStageState(person.state) === 'invited';
  const inviteLabel = intl.string(isInvited ? t.REQUEST_TO_SPEAK_INVITATION_SEND : t.REQUEST_TO_SPEAK_ACCEPT);

  useEffect(() => {
    const timer = setTimeout(() => setNew(false), CLICK_DELAY);

    return () => clearTimeout(timer);
  }, []);

  const answer = (isDismissed: boolean) => {
    run(client.stages.setSuppressed(channel.guild_id ?? '', channel.id, person.state.user_id, isDismissed));
  };

  return (
    <div className={styles.answers}>
      <Tooltip text={inviteLabel} asContainer>
        <IconButton
          variant="secondary"
          icon={MicrophoneArrowRightIcon}
          aria-label={inviteLabel}
          disabled={isInvited || isNew}
          onClick={() => answer(false)}
        />
      </Tooltip>

      <Tooltip text={intl.string(t.REQUEST_TO_SPEAK_DECLINE)} asContainer>
        <IconButton
          variant="secondary"
          icon={XSmallIcon}
          aria-label={intl.string(t.REQUEST_TO_SPEAK_DECLINE)}
          onClick={() => answer(true)}
        />
      </Tooltip>
    </div>
  );
};

const KnownRow = ({ person, channel, user }: RequestRowProps & { user: User }) => {
  const ref = useRef<HTMLElement>(null);
  const guild = useGuild(channel.guild_id);
  const visibleUser = useVisibleUser(user);
  const presence = usePresence(user.id, channel.guild_id);
  const resolver = createResolver(useResolvers(channel.guild_id), null);
  const { nick, colorString } = getMessageAuthor(user, resolver, person.member);
  const place = { guildId: channel.guild_id ?? null, channelId: channel.id };

  const { openContextMenu, contextMenu } = useContextMenu((props) => (
    <UserMenu {...props} {...place} userId={user.id} />
  ));

  return (
    <div className={styles.row}>
      <Popout
        targetElementRef={ref}
        position="left"
        spacing={16}
        renderPopout={({ closePopout }) => <ProfilePopout {...place} user={user} closePopout={closePopout} />}
      >
        {(popoutProps) => (
          <Clickable {...popoutProps} innerRef={ref} className={styles.person} onContextMenu={openContextMenu}>
            <UserAvatar
              className={styles.avatar}
              user={visibleUser}
              size={AvatarSizes.SIZE_40}
              status={presence?.status ?? 'offline'}
            />

            <div className={styles.text}>
              <Text className={styles.name} variant="body-md/medium" color="text-strong">
                <NameWithRole name={nick} colorString={colorString} />
              </Text>

              <Text variant="body-xs/normal" color="text-default">
                {describeMember(person, guild)}
              </Text>
            </div>
          </Clickable>
        )}
      </Popout>

      <Answers person={person} channel={channel} />
      {contextMenu}
    </div>
  );
};

/** Someone who'd like to speak, with the buttons to answer them. */
export const RequestRow = (props: RequestRowProps) => {
  const { user } = props.person;

  return user ? <KnownRow {...props} user={user} /> : null;
};
