import { intl, t } from '@discord/i18n';
import { useRef, useState } from 'react';
import clsx from 'clsx';
import { InlineNotice, RadioGroup, Select, Stack, showToast, type ModalRenderProps } from 'discord-mana';
import { FormModalFrame, useSubmit } from '@/features/modals';
import { DEFAULT_DELETE_MESSAGES, DELETE_MESSAGE_OPTIONS } from '@/features/moderation/lib/deleteMessageOptions';
import { ReasonField } from '@/shared/components/ReasonField';
import { getDisplayName, type Person } from '@/shared/lib/names';
import { client } from '@/shared/lib/client';
import styles from './BanModal.module.css';

const OTHER = 'other';

/** What's picked is sent as its text, in the language of whoever bans. */
const REASONS = [
  t.BAN_REASON_OPTION_SPAM_ACCOUNT,
  t.BAN_REASON_OPTION_HACKED_ACCOUNT,
  t.BAN_REASON_OPTION_BREAKING_RULES,
];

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

  const reasons = REASONS.map((message) => intl.string(message));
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
      title={
        isBulk
          ? intl.formatToPlainString(t.BAN_MULTIPLE_CONFIRM_TITLE_V2, { count: users.length })
          : intl.formatToPlainString(t.BAN_CONFIRM_TITLE_V2, { username: `@${getDisplayName(users[0])}` })
      }
      focusesSubmit
      submitText={intl.string(t.BAN)}
      submitVariant="critical-primary"
    >
      <Stack gap={24}>
        <Stack gap={8}>
          {isReasonMissing && (
            <InlineNotice type="critical" role="alert" message={intl.string(t.BAN_REASON_REQUIRED_ERROR)} />
          )}

          <RadioGroup
            required
            label={intl.string(t.FORM_LABEL_REASON_BAN)}
            options={[...reasons.map((name) => ({ name, value: name })), { name: intl.string(t.OTHER), value: OTHER }]}
            value={reason || undefined}
            onChange={changeReason}
          />

          <div className={clsx(styles.otherReason, { [styles.visible]: isOther })}>
            <ReasonField
              inputRef={otherReasonRef}
              label={undefined}
              aria-label={intl.string(t.FORM_LABEL_REASON_BAN)}
              rows={5}
              value={otherReason}
              onChange={setOtherReason}
            />
          </div>
        </Stack>

        <Select
          fullWidth
          label={intl.string(t.FORM_LABEL_DELETE_MESSAGE_HISTORY)}
          selectionMode="single"
          options={DELETE_MESSAGE_OPTIONS.map((option) => ({ ...option, label: intl.string(option.label) }))}
          value={deleteMessageSeconds}
          onSelectionChange={(seconds) => setDeleteMessageSeconds(seconds as number)}
        />
      </Stack>
    </FormModalFrame>
  );
};
