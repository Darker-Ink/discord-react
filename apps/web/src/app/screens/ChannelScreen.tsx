import { ChannelType, NewMemberActionType, Permissions } from '@discord/core';
import { useEffect } from 'react';
import { Redirect } from 'wouter';
import { BOOSTS_PAGE, BoostsScreen } from '@/features/boosts';
import { CallScreen } from '@/features/call';
import { BROWSER_PAGE, ChannelsAndRolesScreen, CUSTOMIZE_PAGE, isCommunity } from '@/features/channel-browser';
import { ChatView } from '@/features/chat';
import { StageScreen } from '@/features/stages';
import { showThreadPanel } from '@/features/threads';
import { completeTask, GuideScreen, SERVER_GUIDE_PAGE } from '@/features/server-guide';
import { FriendsScreen } from '@/features/friends';
import { MEMBERS_PAGE, MEMBERS_PERMISSIONS, MembersScreen } from '@/features/members';
import {
  ONBOARDING_PAGE,
  OnboardingBlockedScreen,
  OnboardingScreen,
  useIsBlocked,
  useResumeOnboarding,
} from '@/features/onboarding';
import { useChannelGroups } from '@/shared/hooks/useChannelGroups';
import { useCurrentRoute } from '@/shared/hooks/useCurrentRoute';
import { useDefaultChannel } from '@/shared/hooks/useDefaultChannel';
import { useChannel, useGuild } from '@/shared/hooks/useEntities';
import { useGuildPermissions } from '@/shared/hooks/useGuildPermissions';
import { usePermissions } from '@/shared/hooks/usePermissions';
import { client } from '@/shared/lib/client';
import { getLastChannel, setLastChannel } from '@/shared/lib/lastChannels';
import { loadChannel } from '@/shared/lib/loadChannel';
import { addRecentChannel } from '@/shared/lib/recentChannels';
import { FAVORITES, getChannelPath } from '@/shared/lib/routes';
import { NoFavoriteScreen } from './NoFavoriteScreen';
import { NoChannelsScreen } from './NoChannelsScreen';
import { useLoadedChannel } from './useLoadedChannel';
import { useLeaveRemovedGuild } from './useLeaveRemovedGuild';

/** The channel to open when the address only has the server. */
const useFirstChannel = (guildId: string | null) => {
  const channels = useChannelGroups(guildId).flatMap((group) => group.channels);
  const defaultChannel = useDefaultChannel(guildId);
  const lastId = getLastChannel(guildId);

  return channels.find(({ id }) => id === lastId) ?? defaultChannel;
};

/** What's next to the channel list. */
export const ChannelScreen = () => {
  const { guildId, channelId, threadId, messageId, isFavorites } = useCurrentRoute();
  const channel = useChannel(channelId);
  const guild = useGuild(guildId);
  const first = useFirstChannel(guildId);
  const canView = usePermissions(channelId).can(Permissions.ViewChannel);
  const isOpen = channel !== undefined && (channel.guild_id ?? null) === guildId && canView;

  const canSeeMembers = useGuildPermissions(guildId ?? '').canAny(...MEMBERS_PERMISSIONS);

  const isBlocked = useIsBlocked(guildId);
  const isLoading = useLoadedChannel(channelId, channel !== undefined);

  useLeaveRemovedGuild(guildId);
  useResumeOnboarding(guildId, channelId);

  useEffect(() => {
    if (isOpen && channelId) {
      setLastChannel(isFavorites ? FAVORITES : guildId, channelId);
      addRecentChannel(channelId);
    }

    if (guildId && channelId === SERVER_GUIDE_PAGE) {
      setLastChannel(guildId, channelId);
    }

    client.subscriptions.openGuild(guildId, isOpen ? channelId : null);
    client.calls.openChannel(isOpen && !guildId ? channelId : null);
  }, [isOpen, isFavorites, guildId, channelId]);

  useEffect(() => {
    if (guildId && channelId) {
      void completeTask(guildId, channelId, NewMemberActionType.View);
    }
  }, [guildId, channelId]);

  useEffect(() => {
    if (channelId && threadId) {
      showThreadPanel(channelId, { type: 'thread', threadId });
      void loadChannel(threadId);
    }
  }, [channelId, threadId]);

  useEffect(() => {
    if (guildId) {
      client.settings.recordUse('place', guildId);
    }
  }, [guildId]);

  useEffect(() => {
    if (isOpen && channelId) {
      client.settings.recordUse('place', channelId);
    }
  }, [isOpen, channelId]);

  if (isOpen && guild && isBlocked) {
    return <OnboardingBlockedScreen guild={guild} channelId={channel.id} />;
  }

  if (isOpen && channel.type === ChannelType.GuildVoice) {
    return <CallScreen key={channel.id} channel={channel} messageId={messageId} />;
  }

  if (isOpen && channel.type === ChannelType.GuildStageVoice) {
    return <StageScreen key={channel.id} channel={channel} messageId={messageId} />;
  }

  if (isOpen) {
    return <ChatView key={channel.id} channelId={channel.id} messageId={threadId ? null : messageId} />;
  }

  if (isLoading) {
    return null;
  }

  if (isFavorites) {
    return <NoFavoriteScreen />;
  }

  if (!guildId) {
    return <FriendsScreen />;
  }

  if (channelId === BOOSTS_PAGE) {
    return <BoostsScreen key={guildId} guildId={guildId} />;
  }

  if (channelId === MEMBERS_PAGE && canSeeMembers) {
    return <MembersScreen key={guildId} guildId={guildId} />;
  }

  if (channelId === ONBOARDING_PAGE && guild) {
    return <OnboardingScreen key={guildId} guild={guild} />;
  }

  if (channelId === SERVER_GUIDE_PAGE) {
    return <GuideScreen key={guildId} guildId={guildId} />;
  }

  if ((channelId === BROWSER_PAGE || channelId === CUSTOMIZE_PAGE) && guild && isCommunity(guild)) {
    return <ChannelsAndRolesScreen key={guildId} guild={guild} page={channelId} />;
  }

  return first ? <Redirect to={getChannelPath(guildId, first.id)} replace /> : guild && <NoChannelsScreen />;
};
