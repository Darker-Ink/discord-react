import { openInviteLink } from '@/features/invites';
import { getInviteUrl } from '@/features/invites/lib/inviteText';
import { client } from '@/shared/lib/client';
import { ErrorCode, ProgramError } from '@/features/programs/lib/ProgramError';
import type { Command } from '@/features/programs/lib/types';

/** Asks the user if they want to join a server. */
export const openInvite: Command = async (_program, { args }) => {
  const code = typeof args?.code === 'string' ? args.code : '';
  const invite = code ? await client.invites.lookUp(code) : null;

  if (!invite) {
    throw new ProgramError(ErrorCode.InvalidInvite, `Invalid invite id: ${code}`);
  }

  void openInviteLink(getInviteUrl(code));
  window.desktop?.window.focus();

  return { invite, code };
};
