import { useId, useState } from 'react';
import { MaxCount, ChannelType, getMessageLimit, isPrivateChannel, Permissions, type Channel } from '@discord/core';
import { intl, t } from '@discord/i18n';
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
import { useEditorResolvers } from '@/features/composer/hooks/useEditorResolvers';
import { useDraft } from '@/features/composer/hooks/useDraft';
import { useDestinationList } from '@/features/message-modals/hooks/useDestinationList';
import { useDestinations } from '@/features/message-modals/hooks/useDestinations';
import {
  getDestinationId,
  getDestinationLabel,
  hasSlowmode,
  type Destination,
} from '@/features/message-modals/lib/destinations';
import { forwardMessage, type ForwardSelection } from '@/features/message-modals/lib/forward';
import { getForwardProblem } from '@/features/message-modals/lib/forwardProblem';
import { useEmojiPicker } from '@/shared/hooks/useEmojiPicker';
import { useChannel, useCurrentUser } from '@/shared/hooks/useEntities';
import { usePermissions } from '@/shared/hooks/usePermissions';
import { DestinationRow } from './DestinationRow';
import { ForwardPreview } from './ForwardPreview';
import styles from './ForwardModal.module.css';

/** What the input works with until a place with a channel is picked. */
const NO_CHANNEL: Channel = { id: '1', type: ChannelType.DM };

const getChannelId = (destination: Destination) => {
  return destination.type === 'user' ? destination.channelId : destination.channel.id;
};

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
  const [draft, saveDraft] = useDraft(message.channel_id, 'forward');
  const [comment, setComment] = useState(draft);
  const [isSending, setIsSending] = useState(false);

  const { searchProps, matches, selected, isSelected, isFull, toggle } = useDestinations({
    destinations,
    initial: initialSelected,
    originId: message.channel_id,
    limit: MaxCount.ForwardDestinations,
  });

  const channel = useChannel(selected.map(getChannelId).find(Boolean)) ?? NO_CHANNEL;
  const emojiPicker = useEmojiPicker(channel);
  const resolvers = useEditorResolvers(channel, emojiPicker.guilds);
  const { can } = usePermissions(channel.id);
  const canEmbed = isPrivateChannel(channel) || can(Permissions.EmbedLinks);

  const slowmodeNames = selected.filter(hasSlowmode).map(getDestinationLabel);
  const canSend = selected.length > 0 && comment.length <= maxLength;

  const send = async () => {
    setIsSending(true);
    saveDraft('');

    await forwardMessage({
      message,
      selected,
      destinations,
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
    emptyText: intl.string(t.SEARCH_NO_RESULTS),

    renderDestination: (destination, position) => {
      const problem = getForwardProblem(message, origin, destination);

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
        title={intl.string(t.MESSAGE_ACTION_FORWARD_TO)}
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
        preview={
          <>
            <ForwardPreview message={message} selection={selection} canEmbed={canEmbed} />

            {slowmodeNames.length > 0 && comment && (
              <Text className={styles.slowmode} variant="body-sm/normal" color="text-feedback-warning">
                {intl.format(t.MESSAGE_FORWARD_SLOWMODE_WARNING, {
                  count: slowmodeNames.length,
                  channelNames: slowmodeNames.join(', '),
                })}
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
            placeholder={intl.string(t.MESSAGE_FORWARD_MESSAGE_PLACEHOLDER)}
            guildId={channel.guild_id}
            channelId={channel.id}
            resolvers={resolvers}
            emojiPickerProps={emojiPicker}
            maxCharacterCount={maxLength}
            value={comment}
            onChange={(text) => {
              setComment(text);
              saveDraft(text);
            }}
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
