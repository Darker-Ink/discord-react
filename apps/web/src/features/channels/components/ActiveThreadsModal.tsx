import { intl, t } from '@discord/i18n';
import { Modal, type ModalProps, type ModalRenderProps } from 'discord-mana';
import { ActiveThreadRow, type ActiveThread } from './ActiveThreadRow';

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
      title={intl.string(t.ALL_ACTIVE_THREADS)}
      actions={[{ text: intl.string(t.CLOSE), variant: 'primary', onClick: onClose }]}
      listProps={listProps}
    />
  );
};
