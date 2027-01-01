import type { AppAuthorization } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { Button, CircleInformationIcon, Heading, HeadingLevel, Markdown, Text, markupStyles } from 'discord-mana';
import { accountModals } from '@/features/account';
import { deauthorize } from '@/features/settings/pages/connected-apps/lib/authorizations';
import { getAppNote } from '@/features/settings/pages/connected-apps/lib/getAppNote';
import { getApplicationIconURL } from '@/shared/lib/applications';
import { AppLinks } from './AppLinks';
import { AppMenu } from './AppMenu';
import { AppPermissions } from './AppPermissions';
import { AppSection } from './AppSection';
import styles from './AuthorizedApp.module.css';

interface AuthorizedAppProps {
  authorization: AppAuthorization;
}

const DISCORD_EPOCH = 1420070400000n;

/** The date is in the id. */
const getDate = (id: string) => new Date(Number((BigInt(id) >> 22n) + DISCORD_EPOCH));

export const AuthorizedApp = ({ authorization }: AuthorizedAppProps) => {
  const { id, application, scopes } = authorization;
  const { name, description, terms_of_service_url: terms, privacy_policy_url: privacy } = application;
  const note = getAppNote(application);

  return (
    <div className={styles.app}>
      <div className={styles.header}>
        <img className={styles.icon} src={getApplicationIconURL(application)} alt="" draggable={false} />

        <div className={styles.names}>
          <Heading variant="heading-sm/semibold" className={styles.name}>
            {name}
          </Heading>

          <Text variant="body-sm/normal" color="text-default">
            {intl.format(t.AUTHORIZED_APPS_AUTHORIZED_ON, { date: intl.data.formatDate(getDate(id)) })}
          </Text>
        </div>

        <AppMenu application={application} />
      </div>

      <HeadingLevel>
        <div className={styles.details}>
          {(description || terms || privacy) && (
            <AppSection title={intl.string(t.ABOUT_AND_POLICIES)}>
              {description && (
                <div className={markupStyles.markup}>
                  <Markdown content={description} preset="profileBio" />
                </div>
              )}

              <AppLinks terms={terms} privacy={privacy} />
            </AppSection>
          )}

          <AppPermissions authorization={authorization} />

          <div className={styles.footer}>
            {note && (
              <div className={styles.note}>
                <CircleInformationIcon size="md" color="currentColor" className={styles.noteIcon} />

                <Text variant="body-sm/medium" color="text-default">
                  {note}
                </Text>
              </div>
            )}

            <div className={styles.button}>
              <Button
                variant="critical-secondary"
                size="sm"
                text={intl.string(t.DEAUTHORIZE)}
                onClick={() =>
                  void accountModals.deauthorizeApp.open({ application, scopes, onConfirm: () => deauthorize(id) })
                }
              />
            </div>
          </div>
        </div>
      </HeadingLevel>
    </div>
  );
};
