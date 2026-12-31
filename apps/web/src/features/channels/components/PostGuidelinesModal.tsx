import clsx from 'clsx';
import { Markdown, Modal, Text, markupStyles, type ModalRenderProps } from 'discord-mana';
import styles from './PostGuidelinesModal.module.css';

interface PostGuidelinesModalProps extends ModalRenderProps {
  /** The forum's topic. */
  guidelines: string;
}

/** What a forum asks of posts. */
export const PostGuidelinesModal = ({ guidelines, onClose, ...props }: PostGuidelinesModalProps) => (
  <Modal {...props} onClose={onClose} title="Post Guidelines" actions={[{ text: 'Got It', onClick: onClose }]}>
    <Text className={clsx(styles.guidelines, markupStyles.markup)} variant="body-sm/normal">
      <Markdown content={guidelines} preset="forumPostGuidelines" context={{ allowHeading: true, allowList: true }} />
    </Text>
  </Modal>
);
