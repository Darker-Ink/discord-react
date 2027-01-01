import { intl, t } from '@discord-react/intl';
import { useRef, useState } from 'react';
import clsx from 'clsx';
import { InlineNotice, RadioGroup, Select, Stack, showToast, type ModalRenderProps } from 'discord-mana';
import { FormModalFrame, useSubmit } from '@/features/modals';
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
  const [isReasonMissing, setIsReasonMissing] = useState(false);
  const [deleteMessageSeconds, setDeleteMessageSeconds] = useState(DEFAULT_DELETE_MESSAGES);
  const otherReasonRef = useRef<HTMLTextAreaElement>(null);

  const isBulk = users.length > 1;
  const isOther = reason === OTHER;

  const changeReason = (next: string) => {
    setReason(next);
    setIsReasonMissing(false);

    if (next === OTHER) {
      // It can't get the focus while it's hidden.
      requestAnimationFrame(() => otherReasonRef.current?.focus());
    }
  };

  const ban = async () => {
    const options = { deleteMessageSeconds, reason: (isOther && otherReason.trim()) || reason };

    if (!isBulk) {
      return client.moderation.ban(guildId, users[0].id, options);
    }

    const userIds = users.map((user) => user.id);

    // It goes on in the background, so the modal closes without waiting.
    void client.moderation.banMany(guildId, userIds, options).catch(() => {
      showToast({ text: intl.string(t.BAN_MULTIPLE_FAILED_TOAST), variant: 'critical' });
    });
  };

  const form = useSubmit(ban, props.onClose);

  const submit = async () => {
    if (isBulk && !reason) {
      setIsReasonMissing(true);
    } else {
      await form.submit();
    }
  };

  return (
    <FormModalFrame
      {...props}
      form={{ ...form, submit }}
      title={isBulk ? `Ban ${pluralize(users.length, 'member')}?` : `Ban @${getDisplayName(users[0])}?`}
      focusesSubmit
      submitText="Ban"
      submitVariant="critical-primary"
    >
      <Stack gap={24}>
        <Stack gap={8}>
          {isReasonMissing && (
            <InlineNotice type="critical" role="alert" message={intl.string(t.BAN_REASON_REQUIRED_ERROR)} />
          )}

          <RadioGroup
            required
            label="Reason for Ban"
            options={REASONS.map((name) => ({ name, value: name }))}
            value={reason || undefined}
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
    </FormModalFrame>
  );
};
