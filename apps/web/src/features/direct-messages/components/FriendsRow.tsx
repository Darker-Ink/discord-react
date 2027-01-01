import { intl, t } from '@discord-react/intl';
import { FriendsIcon } from 'discord-mana';
import { useClientStore } from '@/shared/hooks/useClientStore';
import { getChannelPath } from '@/shared/lib/routes';
import { PageRow } from './PageRow';

export const FriendsRow = (props: { isSelected: boolean; height: number }) => {
  const count = useClientStore('friends', ({ incoming }) => incoming.length);

  return (
    <PageRow {...props} href={getChannelPath(null)} icon={FriendsIcon} name={intl.string(t.FRIENDS)} count={count} />
  );
};
