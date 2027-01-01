import { ChannelType, isBlocked, type User } from '@discord-react/core';
import { MenuItem } from 'discord-mana';
import { useNote, openFullProfile } from '@/features/user-profile';
import { openConversation } from '@/features/dms';
import { useClientStore } from '@/shared/hooks/useClientStore';
import { useCurrentUser } from '@/shared/hooks/useEntities';

const getNoteLabel = (note: string | undefined) => {
  if (note === undefined) {
    return 'Loading Note';
  }

  return note ? 'Edit Note' : 'Add Note';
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
    profile: <MenuItem id="user-profile" label="Profile" action={() => openFullProfile(user, guildId)} />,

    message: !isSelf && <MenuItem id="message-user" label="Message" action={() => void openConversation(user.id)} />,

    // Calls don't exist yet. Discord only offers them where there's a DM already.
    call: !isSelf && !user.bot && hasConversation && (
      <MenuItem id="call" label="Start a Call" disabled={isUserBlocked} />
    ),

    note: !isSelf && (
      <MenuItem
        id="note"
        label={getNoteLabel(note)}
        subtext="Only visible to you"
        action={() => openFullProfile(user, guildId, { focusesNote: true })}
      />
    ),
  };
};
