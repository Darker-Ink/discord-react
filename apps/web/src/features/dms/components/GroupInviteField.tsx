import { intl, t } from '@discord/i18n';
import { useEffect, useRef, useState } from 'react';
import { ButtonColors, CopyInput, Field, showToast } from 'discord-mana';
import { INVITE_HOURS, createGroupInvite } from '@/features/dms/lib/actions';
import { getInviteUrl } from '@/features/invites/lib/inviteText';

const COPIED_DURATION = 1000;

/** An invite link that's made right away. The button makes one when that failed. */
export const GroupInviteField = ({ channelId }: { channelId: string }) => {
  const [code, setCode] = useState<string>();
  const [isCopied, setIsCopied] = useState(false);

  const hasStarted = useRef(false);

  useEffect(() => {
    if (!hasStarted.current) {
      hasStarted.current = true;

      createGroupInvite(channelId).then(
        (invite) => setCode(invite?.code),
        () => {},
      );
    }
  }, [channelId]);

  const retry = async () => {
    try {
      const invite = await createGroupInvite(channelId);

      setCode(invite?.code);
    } catch {
      showToast({ text: intl.string(t.ERROR_OCCURRED_TRY_AGAIN), variant: 'critical' });
    }
  };

  const copy = async (url: string) => {
    await navigator.clipboard.writeText(url);
    setIsCopied(true);
    setTimeout(() => setIsCopied(false), COPIED_DURATION);
  };

  return (
    <Field
      label={intl.string(t.GROUP_DM_INVITE_LINK)}
      helperText={code ? intl.formatToPlainString(t.INVITE_EXPIRES_HOURS, { numHours: INVITE_HOURS }) : undefined}
    >
      <CopyInput
        value={code ? getInviteUrl(code) : ''}
        placeholder={getInviteUrl(intl.string(t.GROUP_DM_INVITE_LINK_EXAMPLE))}
        text={
          code
            ? isCopied
              ? intl.string(t.INVITE_COPIED)
              : intl.string(t.COPY)
            : intl.string(t.GROUP_DM_INVITE_LINK_CREATE)
        }
        mode={isCopied ? 'success' : 'default'}
        buttonColor={ButtonColors.BRAND}
        onCopy={(url) => void (code ? copy(url) : retry())}
      />
    </Field>
  );
};
