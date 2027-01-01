import { intl, t } from '@discord/i18n';
import clsx from 'clsx';
import { Markdown, Modal, Text, markupStyles, type ModalRenderProps } from 'discord-mana';
import styles from './PostGuidelinesModal.module.css';

interface PostGuidelinesModalProps extends ModalRenderProps {
  /** The forum's topic. */
  guidelines: string;
}

/** What a forum asks of posts. */
export const PostGuidelinesModal = ({ guidelines, onClose, ...props }: PostGuidelinesModalProps) => (
  <Modal
    {...props}
    onClose={onClose}
    title={intl.string(t.FORUM_POST_GUIDELINES_TITLE)}
    actions={[{ text: intl.string(t.GOT_IT), onClick: onClose }]}
  >
    <Text className={clsx(styles.guidelines, markupStyles.markup)} variant="body-sm/normal">
      <Markdown content={guidelines} preset="forumPostGuidelines" context={{ allowHeading: true, allowList: true }} />
    </Text>
  </Modal>
);
