import { getApplicantHistoryId, getJoinRequestId, type GuildJoinRequest } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { useEffect } from 'react';
import { openApplication } from '@/features/members/lib/applications';
import { useClientStore } from '@/shared/hooks/useClientStore';
import { client } from '@/shared/lib/client';
import { InfoItem, InfoList } from './InfoList';
import { StatusIcon } from './StatusIcon';

const getTime = ({ created_at: createdAt }: GuildJoinRequest) => Date.parse(createdAt ?? '');

/** The other times that someone applied, newest first. */
export const OtherApplications = ({ request }: { request: GuildJoinRequest }) => {
  const { guild_id: guildId, user_id: userId } = request;
  const ids = useClientStore('applicants', ({ byUser }) => byUser[getApplicantHistoryId(guildId, userId)]);
  const requests = useClientStore('applicants', (state) => state.requests);
  const isKnown = ids !== undefined;

  useEffect(() => {
    if (!isKnown) {
      void client.applicants.loadHistory(guildId, userId).catch(() => undefined);
    }
  }, [isKnown, guildId, userId]);

  const others = (ids ?? [])
    .filter((id) => id !== getJoinRequestId(request))
    .flatMap((id) => requests[id] ?? [])
    .sort((a, b) => getTime(b) - getTime(a));

  return (
    others.length > 0 && (
      <InfoList title={intl.string(t.MEMBER_SAFETY_OTHER_APPLICATIONS)}>
        {others.map((other) => (
          <InfoItem
            key={getJoinRequestId(other)}
            label={intl.data.formatDate(getTime(other), { dateStyle: 'long' })}
            onClick={() => openApplication(other)}
          >
            <StatusIcon status={other.application_status} size="sm" />
          </InfoItem>
        ))}
      </InfoList>
    )
  );
};
