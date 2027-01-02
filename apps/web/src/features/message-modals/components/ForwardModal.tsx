import { useState } from 'react';
import { isPrivateChannel, Permissions, type Channel } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { Text, type APIMessage, type ModalRenderProps } from 'discord-mana';
import { useDraft } from '@/features/composer/hooks/useDraft';
import { getDestinationLabel, hasSlowmode, type Destination } from '@/features/message-modals/lib/destinations';
import { forwardMessage, type ForwardSelection } from '@/features/message-modals/lib/forward';
import { getForwardProblem } from '@/features/message-modals/lib/forwardProblem';
import { useChannel } from '@/shared/hooks/useEntities';
import { usePermissions } from '@/shared/hooks/usePermissions';
import styles from './ForwardModal.module.css';
import { ForwardPreview } from './ForwardPreview';
import { SendToModal } from './SendToModal';

interface PreviewProps {
  message: APIMessage;
  selection?: ForwardSelection;
  channel: Channel;

  /** The channels that the message that goes with it isn't sent to. */
  slowmodeNames: string[];
}

const Preview = ({ message, selection, channel, slowmodeNames }: PreviewProps) => {
  const { can } = usePermissions(channel.id);
  const canEmbed = isPrivateChannel(channel) || can(Permissions.EmbedLinks);

  return (
    <>
      <ForwardPreview message={message} selection={selection} canEmbed={canEmbed} />

      {slowmodeNames.length > 0 && (
        <Text className={styles.slowmode} variant="body-sm/normal" color="text-feedback-warning">
          {intl.format(t.MESSAGE_FORWARD_SLOWMODE_WARNING, {
            count: slowmodeNames.length,
            channelNames: slowmodeNames.join(', '),
          })}
        </Text>
      )}
    </>
  );
};

export interface ForwardModalProps extends ModalRenderProps {
  message: APIMessage;

  /** In the order to show them. Everywhere they can send a message when it's left out. */
  destinations?: Destination[];

  initialSelected?: Destination[];

  /** Forwards only a part of the message. */
  selection?: ForwardSelection;

  /** Called once it's on its way. */
  onSent?: () => void;

  /** Called when it goes to a single place, to go there. */
  onNavigate?: (channelId: string) => void;
}

export const ForwardModal = ({ message, destinations, selection, onSent, onNavigate, ...props }: ForwardModalProps) => {
  const origin = useChannel(message.channel_id);
  const [draft, saveDraft] = useDraft(message.channel_id, 'forward');
  const [comment, setComment] = useState(draft);

  const send = async (selected: Destination[]) => {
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
        onSent?.();

        if (channelIds.length === 1) {
          onNavigate?.(channelIds[0]);
        }
      },
    });
  };

  return (
    <SendToModal
      {...props}
      title={intl.string(t.MESSAGE_ACTION_FORWARD_TO)}
      destinations={destinations}
      originId={message.channel_id}
      getProblem={(destination) => getForwardProblem(message, origin, destination)}
      renderPreview={(channel, selected) => (
        <Preview
          message={message}
          selection={selection}
          channel={channel}
          slowmodeNames={comment ? selected.filter(hasSlowmode).map(getDestinationLabel) : []}
        />
      )}
      comment={comment}
      onCommentChange={(text) => {
        setComment(text);
        saveDraft(text);
      }}
      onSend={send}
    />
  );
};
