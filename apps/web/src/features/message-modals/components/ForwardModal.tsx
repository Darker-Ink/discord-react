import { useState } from 'react';
import {
  ChannelTextArea,
  Modal,
  SearchBar,
  SendMessageIcon,
  Text,
  type APIMessage,
  type ModalRenderProps,
} from 'discord-mana';
import { useDestinations } from '@/features/message-modals/hooks/useDestinations';
import { createDestinationList } from '@/features/message-modals/lib/createDestinationList';
import {
  getDestinationId,
  getDestinationName,
  getForwardProblem,
  hasSlowmode,
  type Destination,
} from '@/features/message-modals/lib/destinations';
import { forwardMessage, type ForwardSelection } from '@/features/message-modals/lib/forward';
import type { ChannelSummary } from '@/shared/lib/channels';
import { DestinationRow } from './DestinationRow';
import { ForwardPreview } from './ForwardPreview';
import styles from './ForwardModal.module.css';

const MAX_DESTINATIONS = 5;

export interface ForwardModalProps extends ModalRenderProps {
  message: APIMessage;

  /** Where the message is. */
  origin?: Pick<ChannelSummary, 'nsfw'>;

  /** In the order to show them, like the most recent first. */
  destinations: Destination[];

  initialSelected?: Destination[];

  /** Forwards only a part of the message. */
  selection?: ForwardSelection;

  maxCommentLength?: number;

  /** Called when it goes to a single place, to go there. */
  onNavigate?: (destination: Destination) => void;
}

export const ForwardModal = ({
  message,
  origin,
  destinations,
  initialSelected = [],
  selection,
  maxCommentLength = 2000,
  onNavigate,
  ...props
}: ForwardModalProps) => {
  const [comment, setComment] = useState('');

  const { searchProps, matches, selected, isSelected, isFull, toggle } = useDestinations({
    destinations,
    initial: initialSelected,
    limit: MAX_DESTINATIONS,
    canPick: (destination) => getForwardProblem(message, origin, destination) === undefined,
  });

  const slowmodeNames = selected.filter(hasSlowmode).map(getDestinationName);
  const canSend = selected.length > 0 && comment.length <= maxCommentLength;

  /** It goes on in the background. */
  const send = () => {
    void props.onClose();
    void forwardMessage({ message, destinations: selected, selection, comment });

    if (selected.length === 1) {
      onNavigate?.(selected[0]);
    }
  };

  const renderDestination = (destination: Destination) => {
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
  };

  return (
    <Modal
      {...props}
      title="Forward To"
      subtitle={isFull ? `Maximum ${MAX_DESTINATIONS} places at once.` : 'Select where you want to share this message.'}
      input={<SearchBar {...searchProps} />}
      listProps={createDestinationList({
        destinations: matches,
        emptyText: 'We searched far and wide. Unfortunately, no results were found.',
        label: 'Places to forward to',
        renderDestination,
      })}
      preview={
        <>
          <ForwardPreview message={message} selection={selection} />

          {slowmodeNames.length > 0 && comment && (
            <Text className={styles.slowmode} variant="body-sm/normal" color="text-feedback-warning">
              The message you added will not be sent to slowmode {slowmodeNames.length === 1 ? 'channel' : 'channels'}:{' '}
              {slowmodeNames.join(', ')}.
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
          maxCharacterCount={maxCommentLength}
          value={comment}
          onChange={setComment}
          onSubmit={() => {
            if (canSend) {
              send();
            }

            return { shouldClear: false };
          }}
        />
      }
      actions={[
        {
          text: selected.length > 1 ? `Send (${selected.length})` : 'Send',
          variant: 'primary',
          icon: SendMessageIcon,
          iconPosition: 'end',
          disabled: !canSend,
          onClick: send,
        },
      ]}
    />
  );
};
