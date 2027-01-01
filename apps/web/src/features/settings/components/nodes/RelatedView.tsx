import { intl, t } from '@discord-react/intl';
import { Heading, Stack } from 'discord-mana';
import type { RelatedNode, RenderNode } from '@/features/settings/lib/nodes/types';
import styles from './RelatedView.module.css';

interface RelatedViewProps {
  node: RelatedNode;
  renderNode: RenderNode;
}

export const RelatedView = ({ node, renderNode }: RelatedViewProps) => (
  <Stack gap={8} padding={{ top: 8 }}>
    <Heading variant="heading-sm/semibold" color="text-muted" className={styles.title}>
      {intl.string(t.RELATED_SETTINGS)}
    </Heading>

    {node.items.map(renderNode)}
  </Stack>
);
