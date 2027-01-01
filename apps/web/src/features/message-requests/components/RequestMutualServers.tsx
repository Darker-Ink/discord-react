import type { User } from '@discord-react/core';
import { intl, t } from '@discord-react/intl';
import { GuildIconSizes, StackedGuildIcons, Text, useUserProfileData } from 'discord-mana';
import { useProfileData } from '@/features/user-profile';
import styles from './RequestMutualServers.module.css';

export const RequestMutualServers = ({ user }: { user: User }) => {
  const { mutualGuilds } = useUserProfileData(user, null, useProfileData(user, null));

  if (!mutualGuilds?.length) {
    return (
      <Text variant="body-sm/normal" color="text-muted">
        {intl.string(t.USER_PROFILE_NO_MUTUAL_SERVERS)}
      </Text>
    );
  }

  return (
    <div className={styles.servers}>
      <StackedGuildIcons maxGuilds={3} guilds={mutualGuilds} size={GuildIconSizes.SMOL} hideOverflowCount />

      <Text variant="body-sm/normal" color="text-muted">
        {intl.format(t.USER_PROFILE_MUTUAL_GUILDS, { count: mutualGuilds.length })}
      </Text>
    </div>
  );
};
