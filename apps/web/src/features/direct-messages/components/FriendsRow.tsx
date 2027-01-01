import { intl, t } from '@discord/i18n';
import { FriendsIcon } from 'discord-mana';
import { useFriendRequestCount } from '@/shared/hooks/useFriendRequestCount';
import { getChannelPath } from '@/shared/lib/routes';
import { PageRow } from './PageRow';

export const FriendsRow = (props: { isSelected: boolean; height: number }) => {
  const count = useFriendRequestCount();

  return (
    <PageRow {...props} href={getChannelPath(null)} icon={FriendsIcon} name={intl.string(t.FRIENDS)} count={count} />
  );
};
