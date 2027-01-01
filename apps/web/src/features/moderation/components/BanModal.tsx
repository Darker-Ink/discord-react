import { useRef, useState } from 'react';
import clsx from 'clsx';
import { RadioGroup, Select, Stack, type ModalRenderProps } from 'discord-mana';
import { FormModal, UserError } from '@/features/modals';
import { DEFAULT_DELETE_MESSAGES, DELETE_MESSAGE_OPTIONS } from '@/features/moderation/lib/deleteMessageOptions';
import { ReasonField } from '@/shared/components/ReasonField';
import { pluralize } from '@/shared/lib/pluralize';
import { getDisplayName, type Person } from '@/shared/lib/names';
import { client } from '@/shared/lib/client';
import styles from './BanModal.module.css';

const OTHER = 'Other';

const REASONS = ['Suspicious or spam account', 'Compromised or hacked account', 'Breaking server rules', OTHER];

interface BanModalProps extends ModalRenderProps {
  guildId: string;
  users: Person[];
}

export const BanModal = ({ guildId, users, ...props }: BanModalProps) => {
  const [reason, setReason] = useState('');
  const [otherReason, setOtherReason] = useState('');
  const [deleteMessageSeconds, setDeleteMessageSeconds] = useState(DEFAULT_DELETE_MESSAGES);
  const otherReasonRef = useRef<HTMLTextAreaElement>(null);

  const isBulk = users.length > 1;
  const isOther = reason === OTHER;

  const changeReason = (next: string) => {
    setReason(next);

    if (next === OTHER) {
      // It can't get the focus while it's hidden.
      requestAnimationFrame(() => otherReasonRef.current?.focus());
    }
  };

  const ban = () => {
    if (isBulk && !reason) {
      throw new UserError('Ban reason must be provided');
    }

    const fullReason = (isOther && otherReason.trim()) || reason || '';
    const options = { deleteMessageSeconds, reason: fullReason };

    return isBulk
      ? client.moderation.banMany(
          guildId,
          users.map((user) => user.id),
          options,
        )
      : client.moderation.ban(guildId, users[0].id, options);
  };

  return (
    <FormModal
      {...props}
      title={isBulk ? `Ban ${pluralize(users.length, 'member')}?` : `Ban @${getDisplayName(users[0])}?`}
      submitText="Ban"
      submitVariant="critical-primary"
      onSubmit={ban}
    >
      <Stack gap={24}>
        <Stack gap={8}>
          <RadioGroup
            required
            label="Reason for Ban"
            options={REASONS.map((name) => ({ name, value: name }))}
            value={reason}
            onChange={changeReason}
          />

          <div className={clsx(styles.otherReason, { [styles.visible]: isOther })}>
            <ReasonField
              inputRef={otherReasonRef}
              label={undefined}
              aria-label="Reason for Ban"
              rows={5}
              value={otherReason}
              onChange={setOtherReason}
            />
          </div>
        </Stack>

        <Select
          fullWidth
          label="Delete Message History"
          selectionMode="single"
          options={DELETE_MESSAGE_OPTIONS}
          value={deleteMessageSeconds}
          onSelectionChange={(seconds) => setDeleteMessageSeconds(seconds as number)}
        />
      </Stack>
    </FormModal>
  );
};
