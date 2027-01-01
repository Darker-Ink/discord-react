import { useState } from 'react';
import { ButtonColors, CopyInput, Field } from 'discord-mana';
import { client } from '@/shared/lib/client';

const INVITE_URL = 'https://discord.gg/';

/** In seconds. */
const INVITE_LIFETIME = 24 * 60 * 60;

const COPIED_DURATION = 1000;

/** Makes an invite link, then copies it. */
export const GroupInviteField = ({ channelId }: { channelId: string }) => {
  const [code, setCode] = useState<string>();
  const [isCopied, setIsCopied] = useState(false);

  const createInvite = async () => {
    const invite = await client.invites.create(channelId, { maxAge: INVITE_LIFETIME });

    setCode(invite?.code);
  };

  const copy = async (url: string) => {
    await navigator.clipboard.writeText(url);
    setIsCopied(true);
    setTimeout(() => setIsCopied(false), COPIED_DURATION);
  };

  return (
    <Field label="Or, send an invite link" helperText={code ? 'Your invite link expires in 24 hours.' : undefined}>
      <CopyInput
        value={code ? INVITE_URL + code : ''}
        placeholder={`${INVITE_URL}example`}
        text={code ? (isCopied ? 'Copied' : 'Copy') : 'Create'}
        mode={isCopied ? 'success' : 'default'}
        buttonColor={ButtonColors.BRAND}
        onCopy={(url) => void (code ? copy(url) : createInvite())}
      />
    </Field>
  );
};
