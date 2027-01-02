import { Permissions } from '@discord/core';
import { HeaderBar } from 'discord-mana';
import { useClientStore } from '@/shared/hooks/useClientStore';
import { useGuildPermissions } from '@/shared/hooks/useGuildPermissions';
import { InterviewActions } from './InterviewActions';

/** Answers the application that a group DM is about, over the chat. */
export const InterviewToolbar = ({ channelId }: { channelId: string }) => {
  const request = useClientStore('applicants', ({ requests }) => requests[channelId]);
  const { can } = useGuildPermissions(request?.guild_id);

  return request?.application_status === 'SUBMITTED' && can(Permissions.KickMembers) ? (
    <>
      <InterviewActions request={request} />
      <HeaderBar.Divider />
    </>
  ) : null;
};
