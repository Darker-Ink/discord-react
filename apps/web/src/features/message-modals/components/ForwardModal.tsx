import { useId, useState } from 'react';
import { getMessageLimit } from '@discord-react/core';
import {
  ChannelTextArea,
  HiddenVisually,
  ListNavigatorProvider,
  Modal,
  SearchBar,
  SendMessageIcon,
  Text,
  type APIMessage,
  type ModalRenderProps,
} from 'discord-mana';
import { useDraft } from '@/features/composer/hooks/useDraft';
import { useDestinationList } from '@/features/message-modals/hooks/useDestinationList';
import { useDestinations } from '@/features/message-modals/hooks/useDestinations';
import {
  getDestinationId,
  getDestinationLabel,
  getForwardProblem,
  hasSlowmode,
  type Destination,
} from '@/features/message-modals/lib/destinations';
import { forwardMessage, type ForwardSelection } from '@/features/message-modals/lib/forward';
import { useChannel, useCurrentUser } from '@/shared/hooks/useEntities';
import { DestinationRow } from './DestinationRow';
import { ForwardPreview } from './ForwardPreview';
import styles from './ForwardModal.module.css';

const MAX_DESTINATIONS = 5;

export interface ForwardModalProps extends ModalRenderProps {
  message: APIMessage;

  /** In the order to show them. Everywhere they can send a message when it's left out. */
  destinations?: Destination[];

  initialSelected?: Destination[];

  /** Forwards only a part of the message. */
  selection?: ForwardSelection;

  /** Called when it goes to a single place, to go there. */
  onNavigate?: (channelId: string) => void;
}

export const ForwardModal = ({
  message,
  destinations,
  initialSelected,
  selection,
  onNavigate,
  ...props
}: ForwardModalProps) => {
  const namesId = useId();
  const origin = useChannel(message.channel_id);
  const maxLength = getMessageLimit(useCurrentUser());
  const [comment, setComment] = useDraft(`forward:${message.channel_id}`);
  const [isSending, setIsSending] = useState(false);

  const { searchProps, matches, selected, isSelected, isFull, toggle } = useDestinations({
    destinations,
    initial: initialSelected,
    originId: message.channel_id,
    limit: MAX_DESTINATIONS,
  });

  const slowmodeNames = selected.filter(hasSlowmode).map(getDestinationLabel);
  const canSend = selected.length > 0 && comment.length <= maxLength;

  const send = async () => {
    setIsSending(true);
    setComment('');

    await forwardMessage({
      message,
      destinations: selected,
      selection,
      comment,

      // The rest goes on in the background.
      onReady: (channelIds) => {
        void props.onClose();

        if (channelIds.length === 1) {
          onNavigate?.(channelIds[0]);
        }
      },
    });
  };

  const { navigator, listProps } = useDestinationList({
    destinations: matches,
    emptyText: 'We searched far and wide. Unfortunately, no results were found.',

    renderDestination: (destination) => {
      const problem = getForwardProblem(message, origin, destination);

      return (
        <DestinationRow
          key={getDestinationId(destination)}
          destination={destination}
          problem={problem}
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
        title="Forward To"
        subtitle={
          isFull ? `Maximum ${MAX_DESTINATIONS} places at once.` : 'Select where you want to share this message.'
        }
        input={
          <>
            <SearchBar {...searchProps} />

            {selected.length > 0 && (
              <HiddenVisually id={namesId}>Send to {selected.map(getDestinationLabel).join(', ')}</HiddenVisually>
            )}
          </>
        }
        listProps={listProps}
        preview={
          <>
            <ForwardPreview message={message} selection={selection} />

            {slowmodeNames.length > 0 && comment && (
              <Text className={styles.slowmode} variant="body-sm/normal" color="text-feedback-warning">
                The message you added will not be sent to slowmode {slowmodeNames.length === 1 ? 'channel' : 'channels'}
                : {slowmodeNames.join(', ')}.
              </Text>
            )}
          </>
        }
        actionBarInputLayout="chat-input"
        actionBarInput={
          <ChannelTextArea
            disableThemedBackground
            type="FORWARD_MESSAGE_INPUT"
            innerClassName={styles.comment}
            placeholder="Add an optional message..."
            maxCharacterCount={maxLength}
            value={comment}
            onChange={setComment}
            onSubmit={() => {
              if (canSend && !isSending) {
                void send();
              }

              return { shouldClear: false, shouldRefocus: true };
            }}
          />
        }
        actions={[
          {
            text: selected.length > 1 ? `Send (${selected.length})` : 'Send',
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
