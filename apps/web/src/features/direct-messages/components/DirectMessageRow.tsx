import { isBlocked, isBlockedOrIgnored, type Channel, type User } from '@discord/core';
import { intl, t } from '@discord/i18n';
import {
  ActivityStatus,
  BotTag,
  BotTagTypes,
  DenyIcon,
  DisplayNameEffectDisplayTypes,
  EyeSlashIcon,
  getNameplate,
  getPresenceStatus,
  useStatusName,
  Nameplate,
  NameplatePlacements,
  StatusTypes,
  Text,
  UserGuildTag,
  UserNameWithEffects,
  type APIPresence,
  type APIResolvedChannel,
} from 'discord-mana';
import { useRef, useState } from 'react';
import { getDirectMessageLabel } from '@/features/direct-messages/lib/rowLabels';
import { UserAvatar } from '@/shared/components/UserAvatar';
import { useChannelName } from '@/shared/hooks/useChannelName';
import { useClientStore } from '@/shared/hooks/useClientStore';
import { useIsTyping } from '@/shared/hooks/useIsTyping';
import { useVisibleUser } from '@/shared/hooks/useVisibleUser';
import { useVoicePresence } from '@/shared/hooks/useVoicePresence';
import styles from './DirectMessageRow.module.css';
import { PrivateChannelRow } from './PrivateChannelRow';

interface DirectMessageRowProps {
  channel: Channel;
  user: User;
  isSelected: boolean;
  height: number;
}

export const DirectMessageRow = ({ channel, user, isSelected, height }: DirectMessageRowProps) => {
  const contentRef = useRef<HTMLDivElement>(null);
  const [isHovered, setIsHovered] = useState(false);
  const name = useChannelName(channel);
  const getStatusName = useStatusName();
  const visibleUser = useVisibleUser(user);
  const isTyping = useIsTyping(channel.id);
  const isDimmed = useClientStore('relationships', (state) => isBlockedOrIgnored(state, user.id));

  const isUserBlocked = useClientStore('relationships', (state) => isBlocked(state, user.id));
  const DimmedIcon = isUserBlocked ? DenyIcon : EyeSlashIcon;

  const presence = useClientStore('presences', ({ presences }) => presences[user.id]) as APIPresence | undefined;
  const { status, isMobileOnline } = getPresenceStatus(presence);

  const { voiceChannel, applicationStream } = useVoicePresence(user.id);

  const isActive = isHovered || isSelected;
  const nameplate = isActive ? getNameplate(visibleUser) : null;

  const subText = user.system ? (
    <Text variant="body-xs/medium" color="none" lineClamp={1}>
      {intl.string(t.SYSTEM_DM_ACTIVITY_TEXT)}
    </Text>
  ) : (
    status !== StatusTypes.OFFLINE && (
      <ActivityStatus
        user={user}
        activities={presence?.activities}
        applicationStream={applicationStream}
        voiceChannel={voiceChannel as APIResolvedChannel | undefined}
        animateEmoji={isHovered}
      />
    )
  );

  return (
    <PrivateChannelRow
      channel={channel}
      isSelected={isSelected}
      height={height}
      getLabel={(state) =>
        getDirectMessageLabel(
          { name, statusName: getStatusName(status), isBlocked: isUserBlocked, isIgnored: isDimmed },
          state,
        )
      }
      isDimmed={isDimmed}
      icon={isDimmed && <DimmedIcon size="xs" color="currentColor" />}
      contentRef={contentRef}
      onHoverChange={setIsHovered}
      avatar={
        <UserAvatar
          user={visibleUser}
          status={user.system ? undefined : status}
          isMobile={isMobileOnline}
          isTyping={isTyping}
          isAnimated={isActive}
          hasStatusTooltip
        />
      }
      name={
        <>
          <UserNameWithEffects
            userName={name}
            displayNameStyles={user.display_name_styles}
            effectDisplayType={isActive ? DisplayNameEffectDisplayTypes.ANIMATED : DisplayNameEffectDisplayTypes.PLAIN}
            loop={isHovered}
            boldFontOpacity={0.9}
          />

          <UserGuildTag className={styles.tag} primaryGuild={visibleUser.primary_guild} disableGuildProfile inline />
        </>
      }
      badge={user.system && <BotTag type={BotTagTypes.SYSTEM_DM} verified />}
      subText={subText}
      background={
        <Nameplate
          nameplate={nameplate}
          hovered={isHovered}
          selected={isSelected}
          content={contentRef}
          placement={NameplatePlacements.CHANNEL}
        />
      }
    />
  );
};
