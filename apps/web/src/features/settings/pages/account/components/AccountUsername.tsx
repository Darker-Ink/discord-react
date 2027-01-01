import { Text } from 'discord-mana';
import { useAccount } from '@/features/settings/pages/account/hooks/useAccount';

const NO_DISCRIMINATOR = '0';

export const AccountUsername = () => {
  const username = useAccount((user) => {
    return user?.discriminator === NO_DISCRIMINATOR ? user.username : `${user?.username}#${user?.discriminator}`;
  });

  return <Text variant="body-md/medium">{username}</Text>;
};
