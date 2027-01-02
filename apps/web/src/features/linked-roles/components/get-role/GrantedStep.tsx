import type { CheckedRequirement, Guild, Role } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { Heading, Modal, ScrollerThin, Text, type ModalRenderProps } from 'discord-mana';
import { LinkedRoleMark } from '@/features/linked-roles/components/LinkedRoleMark';
import { useRoleChannels } from '@/features/linked-roles/hooks/useRoleChannels';
import { needsService } from '@/features/linked-roles/lib/requirementGroups';
import { ChannelIcon } from '@/shared/components/ChannelIcon';
import { getChannelName } from '@/shared/lib/channelNames';
import { ManageConnectionsButton } from './ManageConnectionsButton';
import styles from './GrantedStep.module.css';

interface GrantedStepProps extends ModalRenderProps {
  guild: Guild;
  role: Role;
  requirements: CheckedRequirement[][] | undefined;
}

/** The user has the role now, and these channels with it. */
export const GrantedStep = ({ guild, role, requirements, ...props }: GrantedStepProps) => (
  <Modal
    {...props}
    title={intl.string(t.CONNECTIONS_CONNECT_ACCOUNTS_MODAL_ROLE_GRANTED)}
    actions={[{ variant: 'primary', text: intl.string(t.CLOSE), onClick: props.onClose }]}
    actionBarInput={needsService(requirements) ? <ManageConnectionsButton onClose={props.onClose} /> : undefined}
  >
    <div className={styles.role}>
      <LinkedRoleMark guild={guild} role={role} size={24} />

      <Text variant="body-lg/semibold" color="text-strong" className={styles.roleName}>
        {role.name}
      </Text>
    </div>

    <ScrollerThin className={styles.channels}>
      {useRoleChannels(guild.id, role.id).map((channel) => (
        <div key={channel.id} className={styles.channel}>
          <ChannelIcon size="md" channel={channel} rulesChannelId={guild.rules_channel_id} className={styles.icon} />

          <Heading variant="heading-lg/semibold" color="text-default" className={styles.channelName}>
            {getChannelName(channel)}
          </Heading>
        </div>
      ))}
    </ScrollerThin>
  </Modal>
);
