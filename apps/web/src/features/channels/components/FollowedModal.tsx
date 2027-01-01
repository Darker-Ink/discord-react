import { intl, t } from '@discord/i18n';
import { useState } from 'react';
import {
  Button,
  Heading,
  isThemeLight,
  ModalContent,
  ModalRoot,
  Text,
  useThemeContext,
  type ModalRenderProps,
} from 'discord-mana';
import { pickFollowed } from '@/features/channels/lib/followedPicks';
import styles from './FollowedModal.module.css';

const TITLE_ID = 'followed-channel-title';

/** Says that a channel's posts come to the user's server from now on. */
export const FollowedModal = ({ transitionState, onClose }: ModalRenderProps) => {
  const { theme } = useThemeContext();
  const [{ image, title }] = useState(pickFollowed);

  return (
    <ModalRoot className={styles.modal} transitionState={transitionState} aria-labelledby={TITLE_ID}>
      <img className={styles.image} src={isThemeLight(theme) ? image.light : image.dark} alt="" />

      <ModalContent className={styles.content}>
        <Heading id={TITLE_ID} className={styles.title} variant="heading-xl/semibold">
          {intl.string(title)}
        </Heading>

        <Text className={styles.text} variant="body-md/medium" color="text-muted">
          {intl.string(t.FOLLOW_SUCCESS_MODAL_BODY)}
        </Text>

        <Button variant="primary" text={intl.string(t.TUTORIAL_CLOSE)} onClick={onClose} />
      </ModalContent>
    </ModalRoot>
  );
};
