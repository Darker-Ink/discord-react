import { intl, t } from '@discord/i18n';
import type { APIGuild } from 'discord-api-types/v10';
import { MessageActionsContext, Modal, Spinner, type MessageActions, type ModalRenderProps } from 'discord-mana';
import { ProfilePopout } from '@/features/user-profile';
import { useFriendsInServer } from '@/features/users/hooks/useFriendsInServer';
import { ResolversProvider } from '@/shared/components/ResolversProvider';
import { useResolvers } from '@/shared/hooks/useResolvers';
import { FriendInServerRow } from './FriendInServerRow';

const ACTIONS: MessageActions = {
  openLink: (url) => window.open(url, '_blank', 'noopener,noreferrer'),
  renderUserPopout: (target) => <ProfilePopout {...target} />,
};

interface FriendsInServerModalProps extends ModalRenderProps {
  guild: Pick<APIGuild, 'id' | 'name' | 'owner_id'>;
}

export const FriendsInServerModal = ({ guild, ...props }: FriendsInServerModalProps) => {
  const { friends, isLoading } = useFriendsInServer(guild.id);
  const resolvers = useResolvers(guild.id);

  return (
    <ResolversProvider resolvers={resolvers}>
      <MessageActionsContext.Provider value={ACTIONS}>
        <Modal
          {...props}
          title={intl.string(t.GUILD_FRIENDS)}
          subtitle={intl.formatToPlainString(
            isLoading ? t.GUILD_FRIENDS_MODAL_HEADER_LOADING : t.GUILD_FRIENDS_MODAL_HEADER,
            { guildName: guild.name, numFriends: friends.length },
          )}
        >
          {isLoading && <Spinner />}

          {friends.map((userId) => (
            <FriendInServerRow key={userId} userId={userId} guildId={guild.id} isOwner={userId === guild.owner_id} />
          ))}
        </Modal>
      </MessageActionsContext.Provider>
    </ResolversProvider>
  );
};
