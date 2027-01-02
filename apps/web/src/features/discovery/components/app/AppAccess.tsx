import type { DirectoryApplication } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { ChatIcon, GroupIcon, Heading, Text, UserCircleStatusIcon } from 'discord-mana';
import { ApplicationFlags } from 'discord-api-types/v10';
import styles from './AppAccess.module.css';

const HELP_URL = 'https://support.discord.com/hc/articles/7933951485975';

/** What apps have to ask Discord for. Small ones get it without being looked at. */
const KINDS = [
  {
    flags: ApplicationFlags.GatewayMessageContent | ApplicationFlags.GatewayMessageContentLimited,
    Icon: ChatIcon,
    title: t.APP_DIRECTORY_PROFILE_DATA_ACCESS_MESSAGE_CONTENT_HEADING,
    description: t.APP_DIRECTORY_PROFILE_DATA_ACCESS_MESSAGE_CONTENT_BODY,
  },
  {
    flags: ApplicationFlags.GatewayPresence | ApplicationFlags.GatewayPresenceLimited,
    Icon: UserCircleStatusIcon,
    title: t.APP_DIRECTORY_PROFILE_DATA_ACCESS_GUILD_PRESENCES_HEADING,
    description: t.APP_DIRECTORY_PROFILE_DATA_ACCESS_GUILD_PRESENCES_BODY,
  },
  {
    flags: ApplicationFlags.GatewayGuildMembers | ApplicationFlags.GatewayGuildMembersLimited,
    Icon: GroupIcon,
    title: t.APP_DIRECTORY_PROFILE_DATA_ACCESS_GUILD_MEMBERS_HEADING,
    description: t.APP_DIRECTORY_PROFILE_DATA_ACCESS_GUILD_MEMBERS_BODY,
  },
];

/** What the app can read in a server, and where it says what it does with that. */
export const AppAccess = ({ app }: { app: DirectoryApplication }) => {
  const kinds = KINDS.filter(({ flags }) => (app.flags ?? 0) & flags);
  const policyURL = app.privacy_policy_url;

  return (
    <section className={styles.section}>
      <Heading variant="heading-lg/semibold" color="text-strong">
        {intl.string(t.APP_DIRECTORY_PROFILE_DATA_ACCESS_HEADING)}
      </Heading>

      <div className={styles.box}>
        {kinds.length > 0 && (
          <ul className={styles.kinds}>
            <Heading variant="heading-sm/semibold" color="text-default">
              {intl.string(t.APP_DIRECTORY_PROFILE_DATA_ACCESS_INTENTS_LIST_HEADING)}
            </Heading>

            {kinds.map(({ flags, Icon, title, description }) => (
              <li key={flags} className={styles.kind}>
                <Icon color="currentColor" size="md" />

                <div className={styles.text}>
                  <Heading variant="heading-sm/semibold" color="text-default">
                    {intl.string(title)}
                  </Heading>

                  <Text variant="body-md/normal" color="text-default">
                    {intl.string(description)}
                  </Text>
                </div>
              </li>
            ))}
          </ul>
        )}

        <Text variant="body-md/normal" color="text-default">
          {intl.format(t.BOTS_DATA_ACCESS_BASELINE, { helpCenterUrl: HELP_URL })}
        </Text>

        {policyURL && (
          <Text className={styles.policy} variant="body-md/normal" color="text-default">
            {intl.format(t.APP_DIRECTORY_PROFILE_DATA_ACCESS_PRIVACY_POLICY_V2, {
              onClick: () => window.open(policyURL, '_blank', 'noreferrer'),
            })}
          </Text>
        )}
      </div>
    </section>
  );
};
