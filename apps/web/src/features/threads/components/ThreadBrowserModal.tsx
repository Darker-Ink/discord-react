import type { Channel } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { ModalRoot, type ModalRenderProps } from 'discord-mana';
import { ThreadBrowser } from './ThreadBrowser';
import styles from './ThreadBrowserModal.module.css';

interface ThreadBrowserModalProps extends ModalRenderProps {
  channel: Channel;
}

export const ThreadBrowserModal = ({ channel, transitionState, onClose }: ThreadBrowserModalProps) => (
  <ModalRoot className={styles.modal} transitionState={transitionState} aria-label={intl.string(t.THREADS)}>
    <ThreadBrowser channel={channel} onClose={onClose} />
  </ModalRoot>
);
