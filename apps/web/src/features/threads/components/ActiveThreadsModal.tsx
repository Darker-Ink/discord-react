import { intl, t } from '@discord/i18n';
import { Modal, type ModalProps, type ModalRenderProps } from 'discord-mana';
import { useActiveThreads } from '@/features/threads/hooks/useActiveThreads';
import { openThread } from '@/features/threads/lib/openThread';
import { ThreadCard } from './ThreadCard';

const ROW_HEIGHT = 80;

interface ActiveThreadsModalProps extends ModalRenderProps {
  guildId: string;
}

/** Every thread of a server that isn't archived, the latest first. */
export const ActiveThreadsModal = ({ guildId, onClose, ...props }: ActiveThreadsModalProps) => {
  const { all: threads } = useActiveThreads({ guildId });

  const listProps: ModalProps['listProps'] = {
    fade: true,
    sections: [threads.length],
    sectionHeight: 0,
    rowHeight: ROW_HEIGHT,

    renderRow: ({ row }) => (
      <ThreadCard
        key={threads[row].id}
        threadId={threads[row].id}
        showsChannel
        onOpen={(thread, isInPanel) => {
          onClose();
          openThread(thread, { isFullView: !isInPanel });
        }}
      />
    ),
  };

  return (
    <Modal
      {...props}
      onClose={onClose}
      title={intl.string(t.ALL_ACTIVE_THREADS)}
      actions={[{ text: intl.string(t.CLOSE), variant: 'primary', onClick: onClose }]}
      listProps={listProps}
    />
  );
};
