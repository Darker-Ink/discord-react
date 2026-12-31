import { GroupIcon, HeaderBar } from 'discord-mana';
import { toggleMemberList, useMemberListShown } from '@/features/member-list';

export const MembersButton = () => {
  const isShown = useMemberListShown();

  return (
    <HeaderBar.Icon
      icon={GroupIcon}
      selected={isShown}
      tooltip={isShown ? 'Hide Member List' : 'Show Member List'}
      onClick={toggleMemberList}
    />
  );
};
