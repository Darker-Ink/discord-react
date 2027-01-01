import { intl, t } from '@discord/i18n';
import { useState } from 'react';
import { Text, type ModalRenderProps } from 'discord-mana';
import { ModalForm, useSubmit } from '@/features/modals';
import { AudienceModal, type Audience, type MemberOrRole } from '@/shared/components/AudienceModal';
import type { ChannelIconComponent } from '@/shared/components/ChannelIcon';
import type { ChannelSummary } from '@/shared/lib/channels';
import styles from './AudienceForm.module.css';

interface AudienceFormProps extends ModalRenderProps {
  channel: ChannelSummary;
  icon: ChannelIconComponent;
  audience: Audience;
  description?: string;
  submitText: string;
  onSubmit: (selected: MemberOrRole[]) => Promise<unknown>;

  /** Looks up members that aren't loaded yet. */
  onSearchMembers?: (query: string) => void;
}

/** Picks who gets permissions in a channel that exists already. */
export const AudienceForm = ({
  channel,
  icon: Icon,
  audience,
  description,
  submitText,
  onSubmit,
  onSearchMembers,
  ...props
}: AudienceFormProps) => {
  const [selected, setSelected] = useState<MemberOrRole[]>([]);
  const { submit, isPending, error } = useSubmit(() => onSubmit(selected), props.onClose);

  return (
    <ModalForm onSubmit={submit}>
      <AudienceModal
        {...props}
        title={intl.string(t.CHANNEL_PERMISSIONS_ADD_MEMBERS_TITLE)}
        audience={audience}
        selected={selected}
        onChange={setSelected}
        onSearchMembers={onSearchMembers}
        placeholder={intl.string(t.PRIVATE_CHANNEL_ADD_MEMBERS_MODAL_PLACEHOLDER)}
        description={
          <>
            <Text className={styles.channel} variant="body-lg/normal">
              <Icon className={styles.icon} size="sm" color="currentColor" />
              {channel.name}
            </Text>

            {description && (
              <Text className={styles.description} variant="body-sm/normal">
                {description}
              </Text>
            )}
          </>
        }
        hint={
          <>
            <Text className={styles.hint} variant="body-xs/normal">
              {intl.string(t.PRIVATE_CHANNEL_ADD_MEMBERS_MODAL_SUBTITLE)}
            </Text>

            {error && (
              <Text className={styles.hint} variant="body-xs/normal" color="text-feedback-critical" role="alert">
                {error}
              </Text>
            )}
          </>
        }
        actions={[
          { text: intl.string(t.CANCEL), variant: 'secondary', type: 'button', onClick: props.onClose },
          { text: submitText, variant: 'primary', type: 'submit', autoFocus: false, loading: isPending },
        ]}
      />
    </ModalForm>
  );
};
