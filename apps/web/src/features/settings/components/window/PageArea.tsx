import { memo } from 'react';
import type { PageNode } from '@/features/settings/lib/nodes/types';
import { PageView } from '@/features/settings/components/nodes/PageView';
import { PageHeader } from './PageHeader';
import styles from './PageArea.module.css';

interface PageAreaProps {
  page: PageNode | undefined;
  onClose: () => void;
}

export const PageArea = memo(({ page, onClose }: PageAreaProps) => (
  <div className={styles.area}>
    <PageHeader page={page} onClose={onClose} />
    <div className={styles.body}>{page && <PageView key={page.key} node={page} />}</div>
  </div>
));

PageArea.displayName = 'PageArea';
