import { intl, t } from '@discord-react/intl';
import { clsx } from 'clsx';
import { ArrowSmallLeftIcon, IconButton, Stack, ThemeProvider, XLargeIcon } from 'discord-mana';
import { useSidebarTheme } from '@/features/themes';
import { useDirectory } from '@/features/settings/lib/directoryContext';
import { navigate } from '@/features/settings/lib/navigation/navigate';
import { getPagePath } from '@/features/settings/lib/nodes/directory';
import type { PageNode } from '@/features/settings/lib/nodes/types';
import { Breadcrumbs } from './Breadcrumbs';
import styles from './PageHeader.module.css';

interface PageHeaderProps {
  page: PageNode | undefined;
  onClose: () => void;
}

/** The title of the page, with a way back from a nested one, and the button that closes the window. */
export const PageHeader = ({ page, onClose }: PageHeaderProps) => {
  const theme = useSidebarTheme();
  const entry = useDirectory().get(page?.key ?? '');
  const path = entry ? getPagePath(entry.place) : [];
  const previous = path.at(-2);

  return (
    <ThemeProvider theme={theme}>
      {(themeClassName) => (
        <div className={clsx(styles.header, themeClassName, previous && styles.nested)}>
          <Stack direction="horizontal" align="center" className={styles.title}>
            {previous && (
              <IconButton
                size="sm"
                variant="icon-only"
                icon={ArrowSmallLeftIcon}
                aria-label={intl.string(t.BACK)}
                onClick={() => navigate(previous.key)}
              />
            )}

            {page && <Breadcrumbs path={path} />}
          </Stack>

          <IconButton
            size="sm"
            variant="icon-only"
            icon={XLargeIcon}
            aria-label={intl.string(t.CLOSE)}
            onClick={onClose}
          />
        </div>
      )}
    </ThemeProvider>
  );
};
