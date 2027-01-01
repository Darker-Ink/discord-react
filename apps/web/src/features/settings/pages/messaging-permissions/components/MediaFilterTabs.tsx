import { intl, t } from '@discord/i18n';
import { clsx } from 'clsx';
import { Clickable, Heading, Text } from 'discord-mana';
import { useId, useState } from 'react';
import type { MediaKind } from '@/features/settings/pages/messaging-permissions/hooks/useMediaFilters';
import { VerticalTabs } from '@/shared/components/VerticalTabs';
import { helpArticle } from '@/shared/lib/helpArticle';
import { MediaFilterList } from './MediaFilterList';
import styles from './MediaFilterTabs.module.css';

const SENSITIVE_MEDIA_ARTICLE = '18210995019671';

const TABS = [
  {
    kind: 'sexual',
    title: t.USER_SETTINGS_SENSITIVE_MEDIA_TITLE_V3,
    description: t.USER_SETTINGS_SEXUALLY_EXPLICIT_MEDIA_FILTER_DESCRIPTION,
  },
  {
    kind: 'graphic',
    title: t.USER_SETTINGS_GORE_MEDIA_TITLE,
    description: t.USER_SETTINGS_GORE_MEDIA_FILTER_DESCRIPTION,
  },
] as const;

/** What to do with pictures that may be sexual or graphic. */
export const MediaFilterTabs = () => {
  const id = useId();
  const [selectedKind, setSelectedKind] = useState<MediaKind>('sexual');
  const selected = TABS.find(({ kind }) => kind === selectedKind)!;

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <Heading variant="body-md/medium" color="text-strong">
          {intl.string(t.USER_SETTINGS_SENSITIVE_CONTENT_FILTERS_TITLE)}
        </Heading>

        <Text variant="body-sm/normal" color="text-default">
          {intl.format(t.USER_SETTINGS_SENSITIVE_CONTENT_FILTERS_DESCRIPTION, {
            learnMoreLink: helpArticle(SENSITIVE_MEDIA_ARTICLE),
          })}
        </Text>
      </div>

      <div className={styles.tabs}>
        <VerticalTabs label={intl.string(t.USER_SETTINGS_SENSITIVE_CONTENT_FILTERS_TITLE)}>
          {TABS.map(({ kind, title }) => (
            <Clickable
              key={kind}
              id={`${id}-${kind}`}
              role="tab"
              aria-selected={kind === selectedKind}
              aria-controls={id}
              tabIndex={kind === selectedKind ? 0 : -1}
              className={clsx(styles.tab, kind === selectedKind && styles.selected)}
              onClick={() => setSelectedKind(kind)}
            >
              {intl.string(title)}
            </Clickable>
          ))}
        </VerticalTabs>

        <div id={id} role="tabpanel" aria-labelledby={`${id}-${selectedKind}`} className={styles.panel}>
          <MediaFilterList key={selectedKind} kind={selectedKind} description={intl.string(selected.description)} />
        </div>
      </div>
    </div>
  );
};
