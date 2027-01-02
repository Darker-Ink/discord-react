import { getJoinRequestId, type GuildJoinRequest, type User } from '@discord/core';
import { intl, t } from '@discord/i18n';
import clsx from 'clsx';
import { AdvancedScrollerThin, type APIProfileUser } from 'discord-mana';
import { closeApplication, useApplicationsView } from '@/features/members/lib/applications';
import { openFullProfile } from '@/features/user-profile';
import { PersonHeader } from '@/shared/components/PersonHeader';
import { useClientStore } from '@/shared/hooks/useClientStore';
import { AnswerActions } from './AnswerActions';
import { AnswerField } from './AnswerField';
import styles from './ApplicationPanel.module.css';
import { ApplicationState } from './ApplicationState';
import { DateList } from './DateList';
import { OtherApplications } from './OtherApplications';

const OpenApplication = ({ request, user }: { request: GuildJoinRequest; user: User }) => {
  const { guild_id: guildId, form_responses: fields, application_status: status } = request;

  return (
    <section className={styles.panel} aria-label={intl.string(t.GUILD_SETTINGS_MEMBER_VERIFICATION_REQUIREMENTS)}>
      <AdvancedScrollerThin>
        <div className={styles.content}>
          <div className={styles.card}>
            <PersonHeader
              user={user}
              guildId={guildId}
              onOpen={() => openFullProfile(user as APIProfileUser)}
              onClose={() => closeApplication(guildId)}
            />

            <ApplicationState request={request} />
            {status === 'SUBMITTED' && <AnswerActions request={request} />}
          </div>

          <div className={clsx(styles.card, styles.answers)}>
            <div>
              {fields?.map((field, index) => (
                <AnswerField key={index} field={field} />
              ))}
            </div>

            <DateList user={user} request={request} />
            <OtherApplications request={request} />
          </div>
        </div>
      </AdvancedScrollerThin>
    </section>
  );
};

/** What someone wrote to join the server, next to the list. */
export const ApplicationPanel = ({ guildId }: { guildId: string }) => {
  const { openId } = useApplicationsView(guildId);
  const request = useClientStore('applicants', ({ requests }) => requests[openId ?? '']);

  return (
    request?.user && <OpenApplication key={getJoinRequestId(request)} request={request} user={request.user as User} />
  );
};
