import type { APIGuild } from 'discord-api-types/v10';
import {
  Avatar,
  Button,
  ButtonGroup,
  getGuildAcronym,
  getGuildIconURL,
  Heading,
  LegacyModalFooter,
  ModalContent,
  ModalRoot,
  Text,
  type ModalRenderProps,
} from 'discord-mana';
import type { Role } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { useSubmit } from '@/features/modals';
import { disableRiskyPermissions } from '@/features/server-settings/lib/communitySetup';
import { splitRiskyPermissions } from '@/features/server-settings/lib/riskyPermissions';
import { PermissionBox } from './PermissionBox';
import styles from './RiskyPermissionsModal.module.css';

interface RiskyPermissionsModalProps extends ModalRenderProps {
  guild: Pick<APIGuild, 'id' | 'name' | 'icon'>;
  everyoneRole: Role;
}

const PICTURE_SIZE = 120;

const GuildPicture = ({ guild }: Pick<RiskyPermissionsModalProps, 'guild'>) => (
  <div className={styles.picture}>
    {guild.icon ? (
      <Avatar
        src={getGuildIconURL({ id: guild.id, icon: guild.icon, size: PICTURE_SIZE })!}
        size="SIZE_120"
        aria-label={guild.name}
      />
    ) : (
      <div className={styles.initials}>{getGuildAcronym(guild.name)}</div>
    )}
  </div>
);

/** Takes the risky permissions away from @everyone. */
export const RiskyPermissionsModal = ({
  guild,
  everyoneRole,
  transitionState,
  onClose,
}: RiskyPermissionsModalProps) => {
  const { enabled, disabled } = splitRiskyPermissions(everyoneRole.permissions);
  const { submit, isPending, error } = useSubmit(() => disableRiskyPermissions(everyoneRole), onClose);

  return (
    <ModalRoot transitionState={transitionState} aria-label={intl.string(t.SAFETY_REMOVE_RISKY_PERMS_MODAL_TITLE)}>
      <header className={styles.header}>
        <GuildPicture guild={guild} />

        <Heading variant="heading-lg/semibold" color="text-strong">
          {intl.string(t.SAFETY_REMOVE_RISKY_PERMS_MODAL_TITLE)}
        </Heading>

        <Text variant="body-md/normal" color="text-strong">
          {intl.string(t.SAFETY_REMOVE_RISKY_PERMS_MODAL_SUBTITLE)}
        </Text>

        {error && (
          <Text variant="body-sm/normal" color="text-feedback-critical" role="alert">
            {error}
          </Text>
        )}
      </header>

      <ModalContent>
        <div className={styles.boxes}>
          {enabled.length > 0 && (
            <PermissionBox
              title={intl.string(t.DISABLE_UNSAFE_DEFAULT_PERMISSIONS_ENABLED_PERMISSIONS)}
              permissions={enabled}
              isFitted
              isWarning
            />
          )}

          {disabled.length > 0 && (
            <PermissionBox
              title={intl.string(t.DISABLE_UNSAFE_DEFAULT_PERMISSIONS_DISABLED_PERMISSIONS)}
              permissions={disabled}
              isFitted
            />
          )}
        </div>
      </ModalContent>

      <LegacyModalFooter className={styles.footer}>
        <ButtonGroup fullWidth>
          <Button
            variant="secondary"
            text={intl.string(t.DISABLE_UNSAFE_DEFAULT_PERMISSIONS_NOTICE_DISMISS)}
            onClick={onClose}
          />

          <Button
            text={intl.string(t.UPDATE_COMMUNICATION_NOTIFICATIONS_CONFIRMATION)}
            loading={isPending}
            onClick={() => void submit()}
          />
        </ButtonGroup>
      </LegacyModalFooter>
    </ModalRoot>
  );
};
