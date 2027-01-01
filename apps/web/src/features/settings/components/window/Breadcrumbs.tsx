import { intl, t } from '@discord-react/intl';
import { Clickable, Stack, Text } from 'discord-mana';
import { NodeTitle } from '@/features/settings/components/common/NodeTitle';
import { navigate } from '@/features/settings/lib/navigation/navigate';
import type { PageNode } from '@/features/settings/lib/nodes/types';
import styles from './Breadcrumbs.module.css';

interface BreadcrumbProps {
  page: PageNode;
  isLast: boolean;
}

const Breadcrumb = ({ page, isLast }: BreadcrumbProps) => {
  const content = (
    <Stack direction="horizontal" align="center" gap="xs" className={styles.content}>
      <Text
        variant={isLast ? 'body-md/medium' : 'body-md/normal'}
        color={isLast ? 'text-default' : undefined}
        className={styles.text}
      >
        <NodeTitle key={page.key} node={page} />
      </Text>

      {!isLast && (
        <Text variant="body-md/normal" color="interactive-text-default" aria-hidden>
          /
        </Text>
      )}
    </Stack>
  );

  return (
    <li className={styles.item} aria-current={isLast ? 'page' : undefined}>
      {isLast ? (
        content
      ) : (
        <Clickable className={styles.link} onClick={() => navigate(page.key)}>
          {content}
        </Clickable>
      )}
    </li>
  );
};

interface BreadcrumbsProps {
  path: PageNode[];
}

export const Breadcrumbs = ({ path }: BreadcrumbsProps) => (
  <nav className={styles.navigation} aria-label={intl.string(t.A11Y_BREADCRUMB_LABEL)}>
    <Stack direction="horizontal" role="list" className={styles.list}>
      {path.map((page, index) => (
        <Breadcrumb key={page.key} page={page} isLast={index === path.length - 1} />
      ))}
    </Stack>
  </nav>
);
