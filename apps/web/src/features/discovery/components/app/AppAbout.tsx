import type { DirectoryApplication } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { Heading, Text } from 'discord-mana';
import { listPermissions } from '@/features/apps/lib/permissions';
import styles from './AppAbout.module.css';
import { AppAccess } from './AppAccess';
import { AppFactList } from './AppFactList';
import { AppOverview } from './AppOverview';
import { AppPictures } from './AppPictures';
import { NeededPermissions } from './NeededPermissions';

interface AppAboutProps {
  app: DirectoryApplication;

  /** When they aren't next to this. */
  hasFacts: boolean;
}

export const AppAbout = ({ app, hasFacts }: AppAboutProps) => {
  const { popular_application_commands: commands, carousel_items: pictures } = app.directory_entry ?? {};
  const permissions = listPermissions(BigInt(app.install_params?.permissions ?? 0));

  return (
    <>
      <div className={styles.about}>
        {Boolean(pictures?.length) && <AppPictures key={app.id} name={app.name} items={pictures!} />}
        <AppOverview app={app} />

        {Boolean(commands?.length) && (
          <section className={styles.section}>
            <Heading variant="heading-lg/semibold" color="text-strong">
              {intl.string(t.APP_DIRECTORY_PROFILE_COMMANDS_HEADING)}
            </Heading>

            <div className={styles.commands}>
              {commands!.map(({ id, name, description }) => (
                <div key={id} className={styles.command}>
                  <Text className={styles.commandName} variant="mono-md/bold" color="text-strong">
                    /{name}
                  </Text>

                  <Text variant="body-md/normal" color="text-default">
                    {description}
                  </Text>
                </div>
              ))}
            </div>
          </section>
        )}

        {permissions.length > 0 && <NeededPermissions permissions={permissions} />}
        <AppAccess app={app} />
      </div>

      {hasFacts && (
        <div className={styles.facts}>
          <hr className={styles.line} />

          <Heading variant="heading-lg/semibold" color="text-strong">
            {intl.string(t.APP_DIRECTORY_PROFILE_INFORMATION_HEADING)}
          </Heading>

          <AppFactList app={app} isGrid />
        </div>
      )}
    </>
  );
};
