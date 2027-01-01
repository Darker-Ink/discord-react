import { intl, t } from '@discord/i18n';
import {
  BaseModal,
  Heading,
  ModalBody,
  ModalHeader,
  isThemeLight,
  useThemeContext,
  type ModalRenderProps,
} from 'discord-mana';
import darkPicture from '@/features/apps/assets/failed-dark.svg';
import lightPicture from '@/features/apps/assets/failed-light.svg';
import styles from './AuthorizeFailedModal.module.css';

interface AuthorizeFailedModalProps extends ModalRenderProps {
  /** What the app or Discord says about it. */
  message: string | null;
}

export const AuthorizeFailedModal = ({ message, ...modalProps }: AuthorizeFailedModalProps) => {
  const { theme } = useThemeContext();
  const text = message ?? intl.string(t.OAUTH2_UNKNOWN_ERROR);

  return (
    <BaseModal {...modalProps} aria-label={text}>
      <ModalHeader title="" />

      <ModalBody controls={<></>}>
        <div className={styles.content}>
          <img src={isThemeLight(theme) ? lightPicture : darkPicture} width={92} height={92} alt="" />

          <Heading variant="heading-lg/semibold" className={styles.message}>
            {text}
          </Heading>
        </div>
      </ModalBody>
    </BaseModal>
  );
};
