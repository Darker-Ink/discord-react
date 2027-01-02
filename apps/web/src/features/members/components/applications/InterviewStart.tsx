import type { Channel, GuildJoinRequest, VerificationField } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { ChannelWelcomeContainer, GuildIcon, Heading, Spinner, Text } from 'discord-mana';
import { Fragment } from 'react';
import { useInterview } from '@/features/members/hooks/useInterview';
import { useUser } from '@/shared/hooks/useEntities';
import { getDisplayName } from '@/shared/lib/names';
import { InterviewActions } from './InterviewActions';
import styles from './InterviewStart.module.css';

const getAnswer = ({ field_type: type, response, choices }: VerificationField) => {
  return type === 'MULTIPLE_CHOICE' && typeof response === 'number' ? choices?.[response] : response;
};

interface SummaryProps {
  request: GuildJoinRequest;
  guild?: { id: string; name: string; icon?: string | null };
}

const Summary = ({ request, guild }: SummaryProps) => {
  const user = useUser(request.user_id);
  const answers = request.form_responses?.filter(({ field_type: type }) => type !== 'TERMS') ?? [];

  return (
    <div className={styles.summary}>
      <div className={styles.header}>
        {guild && (
          <div className={styles.guild}>
            <GuildIcon className={styles.icon} guild={guild} size={GuildIcon.Sizes.SMOL} active />

            <Heading variant="heading-xs/semibold" color="text-strong">
              {guild.name}
            </Heading>
          </div>
        )}

        {user && (
          <Heading variant="heading-xl/semibold" color="text-strong">
            {intl.format(t.MEMBER_VERIFICATION_USERS_APPLICATION, { username: getDisplayName(user) })}
          </Heading>
        )}
      </div>

      {answers.map((field, index) => (
        <Fragment key={index}>
          <hr className={styles.line} />

          <div className={styles.answer}>
            <Text variant="body-xs/semibold" color="text-muted">
              {field.label}
            </Text>

            <Text variant="body-md/medium" color="text-strong">
              {getAnswer(field)}
            </Text>
          </div>
        </Fragment>
      ))}
    </div>
  );
};

/** Above the first message of the group DM about an application: what the person wrote. */
export const InterviewStart = ({ channel }: { channel: Channel }) => {
  const { request, guild, isLoading } = useInterview(channel.id);

  return (
    <ChannelWelcomeContainer channelId={channel.id} className={styles.start}>
      {request?.form_responses ? (
        <div className={styles.application}>
          <Summary request={request} guild={guild} />
          <InterviewActions request={request} hasProfile />
        </div>
      ) : (
        isLoading && <Spinner />
      )}
    </ChannelWelcomeContainer>
  );
};
