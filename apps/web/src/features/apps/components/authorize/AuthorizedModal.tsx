import type { Application } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { BaseModal, Heading, ModalActionBar, ModalBody, ModalHeader, Text, type ModalRenderProps } from 'discord-mana';
import { useLocation } from 'wouter';
import picture from '@/features/apps/assets/authorized.svg';
import type { AuthorizeGuild } from '@/features/apps/lib/types';
import { getChannelPath } from '@/shared/lib/routes';
import styles from './AuthorizedModal.module.css';

interface AuthorizedModalProps extends ModalRenderProps {
  application: Application;

  /** Left out when the app was added for the user alone. */
  guild?: AuthorizeGuild;
}

const MAX_NAME_LENGTH = 30;

const getGuildText = ({ name }: AuthorizeGuild) => {
  return name.length > MAX_NAME_LENGTH
    ? intl.string(t.OAUTH2_GO_TO_SERVER_DEFAULT_CTA)
    : intl.format(t.OAUTH2_GO_TO_SERVER_NAME_CTA, { guildName: name });
};

export const AuthorizedModal = ({ application, guild, onClose, ...modalProps }: AuthorizedModalProps) => {
  const [, navigate] = useLocation();

  const goToGuild = (guildId: string) => {
    navigate(getChannelPath(guildId));
    onClose();
  };

  return (
    <BaseModal {...modalProps} aria-label={intl.string(t.AUTHORIZED_SUCCESS)} onClose={onClose}>
      <ModalHeader title="" />

      <ModalBody controls={<></>}>
        <div className={styles.content}>
          <img src={picture} width={288} height={162} alt="" />

          <Heading variant="heading-lg/semibold" className={styles.title}>
            {intl.string(t.AUTHORIZED_SUCCESS)}
          </Heading>

          <Text variant="body-md/normal" className={styles.text}>
            {guild
              ? intl.format(t.AUTHORIZED_APP_TO_SERVER, {
                  installedApplicationName: application.name,
                  guildName: guild.name,
                })
              : intl.format(t.AUTHORIZED_APP, { installedApplicationName: application.name })}
          </Text>
        </div>
      </ModalBody>

      <ModalActionBar
        actionsFullWidth
        actions={[
          { variant: 'secondary', text: intl.string(t.CLOSE), onClick: onClose },
          ...(guild
            ? [{ variant: 'primary' as const, text: getGuildText(guild), onClick: () => goToGuild(guild.id) }]
            : []),
        ]}
      />
    </BaseModal>
  );
};
