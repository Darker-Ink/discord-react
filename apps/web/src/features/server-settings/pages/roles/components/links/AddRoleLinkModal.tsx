import type { Integration, RoleRequirement } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { Clickable, Heading, Modal, Text, type ModalRenderProps } from 'discord-mana';
import { ConnectButton } from '@/features/settings/pages/connected-apps/components/ConnectButton';
import { ConnectGrid } from '@/features/settings/pages/connected-apps/components/ConnectGrid';
import { useShownPlatform } from '@/features/settings/pages/connected-apps/hooks/useShownPlatform';
import { getAddablePlatforms } from '@/features/settings/pages/connected-apps/lib/platforms';
import { UserAvatar } from '@/shared/components/UserAvatar';
import styles from './AddRoleLinkModal.module.css';

const ServiceButton = ({ type, onClick }: { type: string; onClick: () => void }) => {
  const { name, icon } = useShownPlatform(type);

  return <ConnectButton name={name} icon={icon} isPlain onClick={onClick} />;
};

const AppButton = ({ app, onClick }: { app: NonNullable<Integration['application']>; onClick: () => void }) => (
  <Clickable className={styles.app} onClick={onClick}>
    {app.bot && <UserAvatar user={app.bot} className={styles.appIcon} />}

    <div className={styles.appText}>
      <Heading variant="heading-xs/semibold" className={styles.line}>
        {app.name}
      </Heading>

      {app.description && (
        <Text variant="body-xs/normal" color="text-default" className={styles.line}>
          {app.description}
        </Text>
      )}
    </div>
  </Clickable>
);

interface AddRoleLinkModalProps extends ModalRenderProps {
  /** These are needed already. */
  usedServices: ReadonlySet<string>;

  /** The ones of the server. Only apps that link accounts show. */
  integrations: Integration[];

  onAdd: (link: RoleRequirement) => void;
}

export const AddRoleLinkModal = ({ usedServices, integrations, onAdd, ...props }: AddRoleLinkModalProps) => {
  const services = getAddablePlatforms(new Set()).filter(({ type }) => !usedServices.has(type));

  const apps = integrations.flatMap(({ application }) => {
    return application?.role_connections_verification_url ? [application] : [];
  });

  const add = (link: RoleRequirement) => {
    onAdd(link);
    props.onClose();
  };

  return (
    <Modal {...props} title={intl.string(t.CONNECTIONS_ADD_CONNECTIONS)} actions={[]}>
      <ConnectGrid>
        {services.map(({ type }) => (
          <ServiceButton key={type} type={type} onClick={() => add({ connection_type: type })} />
        ))}
      </ConnectGrid>

      {apps.length > 0 && (
        <>
          <Text variant="body-sm/medium" color="interactive-text-default" className={styles.title}>
            {intl.string(t.APPS)}
          </Text>

          <div className={styles.apps}>
            {apps.map((app) => (
              <AppButton
                key={app.id}
                app={app}
                onClick={() => add({ connection_type: 'application', application_id: app.id })}
              />
            ))}
          </div>
        </>
      )}
    </Modal>
  );
};
