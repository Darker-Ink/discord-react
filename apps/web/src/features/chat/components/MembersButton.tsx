import { intl, t } from '@discord-react/intl';
import { GroupIcon, HeaderBar } from 'discord-mana';
import { toggleMemberList, useMemberListShown } from '@/features/member-list';

export const MembersButton = () => {
  const isShown = useMemberListShown();

  return (
    <HeaderBar.Icon
      icon={GroupIcon}
      selected={isShown}
      tooltip={intl.string(isShown ? t.MEMBER_LIST_SHOWN : t.MEMBER_LIST_HIDDEN)}
      onClick={toggleMemberList}
    />
  );
};
