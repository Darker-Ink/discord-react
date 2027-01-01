import { intl, t } from '@discord/i18n';
import { useEffect, useEffectEvent, useState } from 'react';
import {
  BaseModal,
  IconButton,
  ModalHeader,
  ReactionType,
  XSmallIcon,
  type APIMessage,
  type APIUser,
  type ModalRenderProps,
} from 'discord-mana';
import { useMessageReactions } from '@/features/message-modals/hooks/useMessageReactions';
import { loadReactionPeople } from '@/features/message-modals/lib/people';
import { getReactionKey, type ReactionReference } from '@/features/message-modals/lib/reactions';
import { openFullProfile } from '@/features/user-profile';
import { useChannel, useCurrentUser } from '@/shared/hooks/useEntities';
import { client } from '@/shared/lib/client';
import { PagedPeopleList, type PersonInList } from './PagedPeopleList';
import { PersonRow } from './PersonRow';
import { ReactionTab } from './ReactionTab';
import styles from './ReactionsModal.module.css';
import { SplitBody } from './SplitBody';
import { SuperReactionHeader } from './SuperReactionHeader';

interface ReactionsModalProps extends ModalRenderProps {
  message: APIMessage;

  /** Opens on this one. The one with the most people when it's left out. */
  initialReaction?: ReactionReference;

  /** With Manage Messages they can remove everyone's reactions, otherwise only their own. */
  canManageMessages?: boolean;
}

export const ReactionsModal = ({
  message,
  initialReaction,
  canManageMessages = false,
  ...props
}: ReactionsModalProps) => {
  const [selectedKey, setSelectedKey] = useState(initialReaction && getReactionKey(initialReaction));
  const reactions = useMessageReactions(message);
  const currentUser = useCurrentUser();
  const guildId = useChannel(message.channel_id)?.guild_id;

  const selected = reactions.find((reaction) => getReactionKey(reaction) === selectedKey) ?? reactions.at(0);
  const isEmpty = !selected;

  const close = useEffectEvent(props.onClose);

  useEffect(() => {
    if (isEmpty) {
      close();
    }
  }, [isEmpty]);

  const renderPerson = (user: APIUser, reaction: ReactionReference, { remove, restore }: PersonInList) => {
    const canRemove = canManageMessages || user.id === currentUser?.id;

    const removeTheirs = () => {
      const isBurst = reaction.type === ReactionType.BURST;

      remove();
      client.messages.removeReaction(message, reaction.emoji, { userId: user.id, isBurst }).catch(restore);
    };

    return (
      <PersonRow
        key={user.id}
        user={user}
        guildId={guildId}
        onClick={() => openFullProfile(user, guildId)}
        action={
          canRemove && (
            <IconButton
              size="sm"
              variant="icon-only"
              icon={XSmallIcon}
              aria-label={intl.string(t.REMOVE_REACTION)}
              onClick={removeTheirs}
            />
          )
        }
      />
    );
  };

  return (
    <BaseModal {...props} size="md" aria-label={intl.string(t.REACTIONS)}>
      <ModalHeader title={intl.string(t.REACTIONS)} />

      <SplitBody
        className={styles.body}
        sidebar={reactions.map((reaction) => (
          <ReactionTab
            key={getReactionKey(reaction)}
            reaction={reaction}
            emojiColors={message.reactions?.find(({ emoji }) => emoji.name === reaction.emoji.name)?.burst_colors}
            isSelected={reaction === selected}
            onSelect={() => setSelectedKey(getReactionKey(reaction))}
          />
        ))}
      >
        {selected?.type === ReactionType.BURST && <SuperReactionHeader emoji={selected.emoji} />}

        {selected && (
          <PagedPeopleList
            key={getReactionKey(selected)}
            className={styles.people}
            load={(after) => loadReactionPeople(message, selected, after)}
            renderPerson={(user, inList) => renderPerson(user, selected, inList)}
          />
        )}
      </SplitBody>
    </BaseModal>
  );
};
