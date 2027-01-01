import { ChannelType, isCategory } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { Heading, Text } from 'discord-mana';
import { useOpenChannel } from '@/features/channel-settings/hooks/useOpenChannel';
import { AdvancedPermissions } from './components/AdvancedPermissions';
import { PrivateCard } from './components/PrivateCard';
import { StageCard } from './components/StageCard';
import { SyncNotice } from './components/SyncNotice';

/** Who sees the channel, and what they can do in it. */
export const PermissionsPage = () => {
  const { channel } = useOpenChannel();

  return (
    <>
      <Heading variant="heading-lg/semibold">
        {intl.string(isCategory(channel) ? t.CATEGORY_SETTINGS : t.CHANNEL_PERMISSIONS)}
      </Heading>

      <Text variant="body-sm/normal">
        {intl.string(isCategory(channel) ? t.CATEGORY_PERMISSIONS_SUBTITLE : t.CHANNEL_PERMISSIONS_SUBTITLE)}
      </Text>

      <SyncNotice />
      {channel.type === ChannelType.GuildStageVoice && <StageCard />}
      <PrivateCard />
      <AdvancedPermissions />
    </>
  );
};
