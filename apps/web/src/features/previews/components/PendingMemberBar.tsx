import { GuildFeature, hasGuildFeature, type Guild } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { GlobalBanner, GuildIcon } from 'discord-mana';
import { useStore } from 'zustand';
import { createStore } from 'zustand/vanilla';
import { useJoinSteps } from '@/features/previews/hooks/useJoinSteps';
import { useCurrentUser, useGuild, useMember } from '@/shared/hooks/useEntities';

/** By server and what the bar said, so that news show again. */
const dismissedStore = createStore<Record<string, true>>()(() => ({}));

const Bar = ({ guild }: { guild: Guild }) => {
  const { isStart, message, action, onAction } = useJoinSteps(guild);
  const key = `${guild.id}:${action}`;
  const isDismissed = useStore(dismissedStore, (dismissed) => key in dismissed);

  if (isDismissed) {
    return null;
  }

  return (
    <GlobalBanner
      variant="status"
      type="info"
      role="status"
      leadingAccessory={<GuildIcon guild={guild} size={GuildIcon.Sizes.MINI} />}
      message={isStart ? intl.string(t.MEMBER_VERIFICATION_NOTICE_TEXT) : message}
      primaryAction={{ text: action, onClick: onAction }}
      onDismiss={() => dismissedStore.setState({ [key]: true })}
    />
  );
};

/** Over a server that doesn't let the user talk yet. */
export const PendingMemberBar = ({ guildId }: { guildId: string | null }) => {
  const guild = useGuild(guildId);
  const member = useMember(guildId, useCurrentUser()?.id);
  const hasGate = guild && hasGuildFeature(guild, GuildFeature.MemberVerificationGateEnabled);

  return hasGate && member?.pending ? <Bar guild={guild} /> : null;
};
