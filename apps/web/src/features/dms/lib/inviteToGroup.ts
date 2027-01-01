import { intl, t } from '@discord-react/intl';
import { showToast } from 'discord-mana';
import { createGroupInvite } from '@/features/dms/lib/actions';
import { getInviteUrl } from '@/features/invites/lib/inviteText';
import { sendInviteToUser } from '@/features/invites/lib/actions';
import { getDisplayName, type Person } from '@/shared/lib/names';

const getNames = (people: Person[]) => {
  const [username1, username2 = ''] = people.map((person) => getDisplayName(person));

  return { inviteCount: people.length, username1, username2, remaining: people.length - 2 };
};

/** People who aren't friends can't be added right away. They get a link instead. */
export const inviteToGroup = async (channelId: string, people: Person[]) => {
  if (people.length === 0) {
    return;
  }

  try {
    const { code } = await createGroupInvite(channelId);
    const results = await Promise.allSettled(people.map(({ id }) => sendInviteToUser(id, getInviteUrl(code))));
    const failed = people.filter((_, index) => results[index].status === 'rejected');

    if (failed.length > 0) {
      showToast({
        text: intl.formatToPlainString(t.GROUP_DM_INVITE_SEND_ERROR_TO_USERS, getNames(failed)),
        variant: 'critical',
      });
    } else {
      showToast({ text: intl.formatToPlainString(t.INVITE_SENT_TO_USERS, getNames(people)), variant: 'success' });
    }
  } catch {
    showToast({ text: intl.string(t.GROUP_DM_INVITE_SEND_ERROR), variant: 'critical' });
  }
};
