import { useEffect, useEffectEvent, useState } from 'react';
import type { ModalRenderProps } from 'discord-mana';
import { VerifyDeviceModal } from '@/features/users/components/VerifyDeviceModal';
import { hasKeyConflict } from '@/features/voice/lib/verification/keyConflict';
import { getMemberCode } from '@/features/voice/lib/verification/memberCode';
import { openMemberVerification } from '@/features/voice/lib/verification/openMemberVerification';
import {
  clearVerifiedKey,
  useVerifiedDeviceCount,
  useVerifiedKeys,
  verifyKey,
} from '@/features/voice/lib/verification/verifiedMembers';
import { useClientStore } from '@/shared/hooks/useClientStore';
import { useCurrentUser } from '@/shared/hooks/useEntities';
import { client } from '@/shared/lib/client';
import type { Person } from '@/shared/lib/names';

/** In another shared screen the keys can be a moment late. */
const CONFLICT_DELAY = 1000;

interface Verification {
  /** Of the other person. */
  key: string;

  code: string[] | null;
  isPersistent: boolean;
}

/** The code of someone in the call. It stays the same while it's open, even when they join again. */
export const VerifyMemberModal = ({ user, ...props }: ModalRenderProps & { user: Person }) => {
  const { onClose } = props;
  const userId = user.id;
  const ownId = useCurrentUser()?.id ?? '';
  const [verification, setVerification] = useState<Verification | null>(null);
  const keys = useClientStore('rtcConnections', ({ voice }) => voice?.encryption?.memberKeys);
  const hasConflict = useClientStore('rtcConnections', (state) => hasKeyConflict(state, userId));
  const hasKeys = Boolean(keys?.[userId] && keys[ownId]);
  const key = verification?.key ?? null;
  const isKeyVerified = useVerifiedKeys();
  const isVerified = key !== null && isKeyVerified(userId, key);
  const verifiedDeviceCount = useVerifiedDeviceCount(userId, key);

  const load = useEffectEvent(async () => {
    const [ownKey, theirKey] = [keys?.[ownId], keys?.[userId]];

    if (!ownKey || !theirKey) {
      return null;
    }

    const [code, isPersistent] = await Promise.all([
      getMemberCode({ userId: ownId, key: ownKey }, { userId, key: theirKey }),
      client.voice.isKeyPublished(userId, theirKey).catch(() => false),
    ]);

    return { key: theirKey, code, isPersistent };
  });

  useEffect(() => {
    let isCurrent = true;

    if (hasKeys) {
      void load().then((loaded) => isCurrent && setVerification(loaded));
    }

    return () => {
      isCurrent = false;
    };
  }, [hasKeys]);

  const reportConflict = useEffectEvent(() => {
    void onClose();
    openMemberVerification(user);
  });

  useEffect(() => {
    if (!hasConflict) {
      return;
    }

    const timer = setTimeout(reportConflict, CONFLICT_DELAY);

    return () => clearTimeout(timer);
  }, [hasConflict]);

  return (
    <VerifyDeviceModal
      {...props}
      user={user}
      code={verification?.code ?? null}
      isVerified={isVerified}
      verifiedDeviceCount={verifiedDeviceCount}
      isMyKeyPersistent={false}
      isTheirKeyPersistent={verification?.isPersistent ?? false}
      onVerify={() => verification && verifyKey(userId, verification.key, verification.isPersistent)}
      onClear={() => verification && clearVerifiedKey(userId, verification.key, verification.isPersistent)}
    />
  );
};
