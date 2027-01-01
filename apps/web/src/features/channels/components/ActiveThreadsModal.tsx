import { Modal, Text, type ModalProps, type ModalRenderProps } from 'discord-mana';
import { ActiveThreadRow, type ActiveThread } from './ActiveThreadRow';
import styles from './ActiveThreadsModal.module.css';

const ROW_HEIGHT = 80;

interface ActiveThreadsModalProps extends ModalRenderProps {
  /** From the most to the least recently active. */
  threads: ActiveThread[];

  onOpenThread: (threadId: string, options: { isSideBySide: boolean }) => void;
}

/** Every thread of a server that isn't archived. */
export const ActiveThreadsModal = ({ threads, onOpenThread, onClose, ...props }: ActiveThreadsModalProps) => {
  const listProps: ModalProps['listProps'] = {
    fade: true,
    innerRole: 'list',
    sections: [threads.length],
    sectionHeight: 0,
    rowHeight: ROW_HEIGHT,

    renderRow: ({ row }) => {
      const { thread } = threads[row];

      return (
        <ActiveThreadRow
          key={thread.id}
          {...threads[row]}
          onOpen={(options) => {
            onClose();
            onOpenThread(thread.id, options);
          }}
        />
      );
    },
  };

  return (
    <Modal
      {...props}
      onClose={onClose}
      title="All Active Threads"
      actions={[{ text: 'Close', variant: 'primary', onClick: onClose }]}
      listProps={threads.length > 0 ? listProps : undefined}
    >
      {threads.length === 0 && (
        <Text className={styles.empty} variant="body-md/normal" color="text-muted">
          There are no active threads.
        </Text>
      )}
    </Modal>
  );
};
