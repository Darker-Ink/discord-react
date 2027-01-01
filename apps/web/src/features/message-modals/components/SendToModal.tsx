import { useId, useState, type ReactNode } from 'react';
import { getMessageLimit, MaxCount, type Channel } from '@discord/core';
import { intl, t } from '@discord/i18n';
import {
  ChannelTextArea,
  HiddenVisually,
  ListNavigatorProvider,
  Modal,
  SearchBar,
  SendMessageIcon,
  type ModalAction,
  type ModalProps,
} from 'discord-mana';
import { useEditorResolvers } from '@/features/composer/hooks/useEditorResolvers';
import { useDestinationList } from '@/features/message-modals/hooks/useDestinationList';
import { useDestinations } from '@/features/message-modals/hooks/useDestinations';
import {
  getDestinationId,
  getDestinationLabel,
  NO_CHANNEL,
  type Destination,
} from '@/features/message-modals/lib/destinations';
import type { DestinationProblem } from '@/features/message-modals/lib/forwardProblem';
import { useEmojiPicker } from '@/shared/hooks/useEmojiPicker';
import { useChannel, useCurrentUser } from '@/shared/hooks/useEntities';
import { DestinationRow } from './DestinationRow';
import styles from './SendToModal.module.css';

const getChannelId = (destination: Destination) => {
  return destination.type === 'user' ? destination.channelId : destination.channel.id;
};

export interface SendToModalProps extends Omit<ModalProps, 'actions' | 'actionBarInput' | 'input' | 'listProps'> {
  /** In the order to show them. Everywhere they can send a message when it's left out. */
  destinations?: Destination[];

  initialSelected?: Destination[];

  /** Where it comes from. Isn't suggested. */
  originId?: string;

  /** Why it can't go there. */
  getProblem?: (destination: Destination) => DestinationProblem | undefined;

  /** What's sent. Gets the first place it goes to, and every place. */
  renderPreview: (channel: Channel, selected: Destination[]) => ReactNode;

  /** The message that goes with it. */
  comment: string;

  onCommentChange: (comment: string) => void;

  /** Next to the button that sends it. */
  additionalActions?: ModalAction[];

  onSend: (selected: Destination[]) => Promise<void>;
}

/** Picks the places that something goes to, with a message to go with it. */
export const SendToModal = ({
  destinations,
  initialSelected,
  originId,
  getProblem,
  renderPreview,
  comment,
  onCommentChange,
  additionalActions = [],
  onSend,
  ...props
}: SendToModalProps) => {
  const namesId = useId();
  const maxLength = getMessageLimit(useCurrentUser());
  const [isSending, setIsSending] = useState(false);

  const { searchProps, matches, selected, isSelected, isFull, toggle } = useDestinations({
    destinations,
    initial: initialSelected,
    originId,
    limit: MaxCount.ForwardDestinations,
  });

  const channel = useChannel(selected.map(getChannelId).find(Boolean)) ?? NO_CHANNEL;
  const emojiPicker = useEmojiPicker(channel);
  const resolvers = useEditorResolvers(channel, emojiPicker.guilds);
  const canSend = selected.length > 0 && comment.length <= maxLength;

  const send = async () => {
    setIsSending(true);

    try {
      await onSend(selected);
    } finally {
      setIsSending(false);
    }
  };

  const { navigator, listProps } = useDestinationList({
    destinations: matches,
    emptyText: intl.string(t.SEARCH_NO_RESULTS),

    renderDestination: (destination, position) => {
      const problem = getProblem?.(destination);

      return (
        <DestinationRow
          key={getDestinationId(destination)}
          destination={destination}
          problem={problem}
          position={position}
          isSelected={isSelected(destination)}
          isDisabled={problem !== undefined || (isFull && !isSelected(destination))}
          onToggle={() => toggle(destination)}
        />
      );
    },
  });

  return (
    <ListNavigatorProvider navigator={navigator}>
      <Modal
        {...props}
        subtitle={
          isFull
            ? intl.formatToPlainString(t.MESSAGES_FORWARD_MAX_DESTINATION_COUNT, {
                count: MaxCount.ForwardDestinations,
              })
            : intl.string(t.MESSAGE_FORWARD_SUBTITLE)
        }
        input={
          <>
            <SearchBar {...searchProps} />

            {selected.length > 0 && (
              <HiddenVisually id={namesId}>
                {intl.formatToPlainString(t.A11Y_FORWARD_SEND_BUTTON, {
                  names: selected.map(getDestinationLabel).join(', '),
                })}
              </HiddenVisually>
            )}
          </>
        }
        listProps={listProps}
        preview={renderPreview(channel, selected)}
        actionBarInputLayout="chat-input"
        actionBarInput={
          <ChannelTextArea
            disableThemedBackground
            type="FORWARD_MESSAGE_INPUT"
            innerClassName={styles.comment}
            placeholder={intl.string(t.MESSAGE_FORWARD_MESSAGE_PLACEHOLDER)}
            guildId={channel.guild_id}
            channelId={channel.id}
            resolvers={resolvers}
            emojiPickerProps={emojiPicker}
            maxCharacterCount={maxLength}
            value={comment}
            onChange={onCommentChange}
            onSubmit={() => {
              if (canSend && !isSending) {
                void send();
              }

              return { shouldClear: false, shouldRefocus: true };
            }}
          />
        }
        actions={[
          ...additionalActions,
          {
            text:
              selected.length > 1
                ? intl.formatToPlainString(t.MESSAGES_SEND_SEPARATELY, { count: selected.length })
                : intl.string(t.SEND),
            'aria-describedby': selected.length > 0 ? namesId : undefined,
            variant: 'primary',
            icon: SendMessageIcon,
            iconPosition: 'end',
            disabled: !canSend,
            loading: isSending,
            onClick: send,
          },
        ]}
      />
    </ListNavigatorProvider>
  );
};
