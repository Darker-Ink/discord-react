import { useCallback, useEffect, useRef, useState } from 'react';
import type { APIExtendedInvite } from 'discord-api-types/v10';
import { errorMessage } from '@/features/modals';
import { createInvite } from '@/features/invites/lib/actions';
import { DEFAULT_MAX_AGE, NEVER_EXPIRES, type InviteSettings } from '@/features/invites/lib/inviteSettings';
import type { InviteTarget } from '@/features/invites/lib/inviteText';

export type KnownInvite = Pick<APIExtendedInvite, 'code' | 'max_age' | 'max_uses' | 'temporary'>;

interface InviteLinkOptions {
  channelId?: string;
  target?: InviteTarget;

  /** The last one made for this channel. */
  invite?: KnownInvite;

  canCreate: boolean;

  /** School servers start with a link that never expires. */
  defaultsToForever: boolean;
}

/** Makes an invite when the modal opens, and a new one when its settings change. */
export const useInviteLink = ({ channelId, target, invite, canCreate, defaultsToForever }: InviteLinkOptions) => {
  const [code, setCode] = useState(invite?.code);
  const [error, setError] = useState<string>();

  const [settings, setSettings] = useState<InviteSettings>({
    maxAge: invite?.max_age ?? (defaultsToForever ? NEVER_EXPIRES : DEFAULT_MAX_AGE),
    maxUses: invite?.max_uses ?? 0,
    isTemporary: invite?.temporary ?? false,
    skipsApplication: false,
    roleIds: [],
  });

  const latestRequest = useRef(0);

  const create = useCallback(
    async (next: InviteSettings, currentCode?: string) => {
      if (!canCreate || !channelId) {
        return;
      }

      latestRequest.current += 1;
      const requestId = latestRequest.current;

      try {
        const created = await createInvite({ channelId, settings: next, target, code: currentCode });

        // An older answer would bring back settings that were changed since.
        if (created && requestId === latestRequest.current) {
          setCode(created.code);
        }
      } catch (caught) {
        if (requestId === latestRequest.current) {
          setError(errorMessage(caught));
        }
      }
    },
    [canCreate, channelId, target],
  );

  const hasStarted = useRef(false);

  useEffect(() => {
    if (!hasStarted.current) {
      hasStarted.current = true;
      void create(settings, code);
    }
  }, [create, settings, code]);

  const changeSettings = (next: InviteSettings) => {
    setSettings(next);
    setError(undefined);
    void create(next);
  };

  return { code, settings, error, changeSettings };
};
