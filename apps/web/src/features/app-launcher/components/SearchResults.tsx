import { intl, t } from '@discord/i18n';
import { useLauncherSearch } from '@/features/app-launcher/hooks/useLauncherSearch';
import { useLauncher } from '@/features/app-launcher/lib/launcherContext';
import { AppRow } from './AppRow';
import { FoundCommands } from './FoundCommands';
import { NothingFound } from './NothingFound';
import { RowPlaceholders } from './RowPlaceholders';
import styles from './SearchResults.module.css';
import { SectionHeader } from './SectionHeader';

interface SearchResultsProps {
  query: string;

  /** Loads more apps. */
  isNearEnd: boolean;
}

export const SearchResults = ({ query, isNearEnd }: SearchResultsProps) => {
  const { showApp } = useLauncher();
  const { commands, apps, isLoading, isLoadingApps } = useLauncherSearch(query, isNearEnd);

  if (isLoading) {
    return (
      <>
        <SectionHeader title={intl.string(t.COMMANDS)} />

        <div className={styles.results}>
          <RowPlaceholders count={6} />
        </div>

        <SectionHeader title={intl.string(t.APPS)} />

        <div className={styles.results}>
          <RowPlaceholders count={3} />
        </div>
      </>
    );
  }

  if (commands.length === 0 && apps.length === 0 && !isLoadingApps) {
    return <NothingFound text={intl.string(t.APP_LAUNCHER_SEARCH_EMPTY_STATE_BODY)} />;
  }

  return (
    <>
      {commands.length > 0 && <FoundCommands key={query[0]} commands={commands} />}

      {(apps.length > 0 || isLoadingApps) && (
        <div>
          <SectionHeader title={intl.string(t.APPS)} />

          <div className={styles.results}>
            {apps.map((app) => (
              <AppRow key={app.id} app={app} onClick={() => showApp(app)} />
            ))}

            {isLoadingApps && <RowPlaceholders count={3} />}
          </div>
        </div>
      )}
    </>
  );
};
