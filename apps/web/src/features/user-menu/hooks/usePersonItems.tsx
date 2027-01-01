import { ChannelType, isBlocked, type User } from '@discord-react/core';
import { intl, t } from '@discord-react/intl';
import { MenuItem } from 'discord-mana';
import { useNote, openFullProfile } from '@/features/user-profile';
import { openConversation } from '@/features/dms';
import { useClientStore } from '@/shared/hooks/useClientStore';
import { useCurrentUser } from '@/shared/hooks/useEntities';

const getNoteLabel = (note: string | undefined) => {
  if (note === undefined) {
    return t.LOADING_NOTE;
  }

  return note ? t.EDIT_NOTE : t.ADD_NOTE;
};

/** What can be done with someone everywhere. Menus read their children, so these can't be components. */
export const usePersonItems = (user: User, guildId: string | null) => {
  const isSelf = useCurrentUser()?.id === user.id;
  const isUserBlocked = useClientStore('relationships', (state) => isBlocked(state, user.id));
  const note = useNote(user.id);

  const hasConversation = useClientStore('channels', ({ channels }) => {
    return Object.values(channels).some(
      ({ type, recipient_ids: ids }) => type === ChannelType.DM && ids?.[0] === user.id,
    );
  });

  return {
    profile: (
      <MenuItem id="user-profile" label={intl.string(t.PROFILE)} action={() => openFullProfile(user, guildId)} />
    ),

    message: !isSelf && (
      <MenuItem
        id="message-user"
        label={intl.string(t.USER_POPOUT_MESSAGE)}
        action={() => void openConversation(user.id)}
      />
    ),

    // Calls don't exist yet. Discord only offers them where there's a DM already.
    call: !isSelf && !user.bot && hasConversation && (
      <MenuItem id="call" label={intl.string(t.START_A_CALL)} disabled={isUserBlocked} />
    ),

    note: !isSelf && (
      <MenuItem
        id="note"
        label={intl.string(getNoteLabel(note))}
        subtext={intl.string(t.NOTE_PRIVATE_DISCLAIMER)}
        action={() => openFullProfile(user, guildId, { focusesNote: true })}
      />
    ),
  };
};
