import type { Channel } from '@discord-react/core';
import { markupStyles, Modal, openModal, Text, type ModalRenderProps } from 'discord-mana';
import { TopicMarkdown } from '@/features/chat/components/TopicMarkdown';
import { useChannel } from '@/shared/hooks/useEntities';

const ChannelTopicModal = ({ channelId, ...props }: ModalRenderProps & { channelId: string }) => {
  const channel = useChannel(channelId);

  return (
    <Modal {...props} title="Channel Topic" subtitle={channel?.name ? { text: channel.name } : undefined}>
      <Text selectable variant="body-md/normal" className={markupStyles.markup}>
        {channel?.topic && (
          <TopicMarkdown channel={channel} topic={channel.topic} onNavigate={() => void props.onClose()} />
        )}
      </Text>
    </Modal>
  );
};

export const openChannelTopic = ({ id }: Channel) => {
  openModal((props) => <ChannelTopicModal {...props} channelId={id} />);
};
